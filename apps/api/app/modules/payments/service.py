import uuid
import datetime
import stripe
import logging
from typing import Dict, Any
from supabase import AsyncClient
from app.core.config import settings
from app.modules.notifications.service import NotificationService

logger = logging.getLogger("capital_payments")

if settings.STRIPE_SECRET_KEY and "placeholder" not in settings.STRIPE_SECRET_KEY:
    stripe.api_key = settings.STRIPE_SECRET_KEY


class PaymentService:
    """
    Servicio de pagos. Usa siempre `supabase_service` (service_role) porque
    confirma pagos y actualiza órdenes desde webhooks del servidor.
    """

    @staticmethod
    async def create_stripe_intent(db: AsyncClient, order_id: str) -> dict:
        """Crea un PaymentIntent de Stripe para una orden."""
        # 1. Obtener la orden y su pago asociado
        result = await (
            db.table("orders")
            .select("*, payments(*)")
            .eq("id", order_id)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        if not rows:
            raise ValueError("Orden no encontrada")
        order = rows[0]

        if order["payment_method"] != "stripe":
            raise ValueError("El método de pago de esta orden no es Stripe")

        payments = order.get("payments") or []
        payment = payments[0] if payments else None
        if not payment:
            raise ValueError("Pago no inicializado para la orden")

        amount_cents = int(float(payment["amount"]) * 100)  # Stripe recibe en centavos

        if not settings.STRIPE_SECRET_KEY or "placeholder" in settings.STRIPE_SECRET_KEY:
            # Simulación para sandbox sin credenciales reales
            mock_payment_id = f"pi_mock_{uuid.uuid4()}"
            await (
                db.table("payments")
                .update({"provider_payment_id": mock_payment_id, "status": "authorized"})
                .eq("id", payment["id"])
                .execute()
            )

            logger.warning(f"[SIMULATION] Stripe PaymentIntent created for Order {order['order_number']}. Amount: {payment['amount']}")
            return {
                "client_secret": f"{mock_payment_id}_secret_mock",
                "payment_intent_id": mock_payment_id
            }

        try:
            intent = stripe.PaymentIntent.create(
                amount=amount_cents,
                currency="mxn",
                metadata={"order_id": order["id"], "order_number": order["order_number"]},
                automatic_payment_methods={"enabled": True}
            )

            await (
                db.table("payments")
                .update({"provider_payment_id": intent.id})
                .eq("id", payment["id"])
                .execute()
            )

            return {
                "client_secret": intent.client_secret,
                "payment_intent_id": intent.id
            }
        except Exception as e:
            logger.error(f"Error al crear PaymentIntent en Stripe: {str(e)}")
            raise ValueError(f"Error de Stripe: {str(e)}")

    @classmethod
    async def confirm_order_payment(cls, db: AsyncClient, provider_payment_id: str, raw_event_dump: str) -> bool:
        """Marca una orden como pagada tras recibir la confirmación de pago exitoso (Stripe o COD)."""
        # Buscar el pago junto con la orden y el usuario/dirección de envío
        result = await (
            db.table("payments")
            .select("*, orders(*, users(*), addresses(*))")
            .eq("provider_payment_id", provider_payment_id)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        if not rows:
            logger.error(f"Pago no encontrado para el ID: {provider_payment_id}")
            return False
        payment = rows[0]

        if payment["status"] == "paid":
            # Ya procesado (Idempotencia)
            return True

        order = payment["orders"]

        # Actualizar pago
        await (
            db.table("payments")
            .update({
                "status": "paid",
                "paid_at": datetime.datetime.utcnow().isoformat(),
                "raw_response": raw_event_dump,
            })
            .eq("id", payment["id"])
            .execute()
        )

        # Actualizar orden
        await db.table("orders").update({"status": "paid"}).eq("id", order["id"]).execute()

        # Agregar historia
        await db.table("order_status_history").insert({
            "id": str(uuid.uuid4()),
            "order_id": order["id"],
            "status": "paid",
            "changed_by": f"webhook:{payment['provider']}",
        }).execute()

        # --- DISPARAR NOTIFICACIONES TRANSACCIONALES ---
        shipping_address = order.get("addresses")
        user = order.get("users")

        phone_number = shipping_address["phone"] if shipping_address else (user["phone"] if user else None)
        client_name = shipping_address["full_name"] if shipping_address else (user["full_name"] if user else "Cliente")

        if phone_number:
            await NotificationService.send_whatsapp_notification(
                phone=phone_number,
                template_name="order_confirmation",
                parameters=[client_name, order["order_number"], f"${float(order['total']):.2f}"]
            )

        client_email = user["email"] if user else "ventas@capital.com"
        if client_email:
            subject = f"¡Confirmación de tu compra {order['order_number']}! - Capital"
            html_content = f"""
            <h2>¡Gracias por tu compra, {client_name}!</h2>
            <p>Hemos recibido el pago de tu pedido <strong>{order['order_number']}</strong>.</p>
            <p>Detalle del pedido:</p>
            <ul>
                <li>Total: ${float(order['total']):.2f} MXN</li>
                <li>Método de pago: Tarjeta de crédito/débito (Stripe)</li>
                <li>Entrega: Reparto CDMX local</li>
            </ul>
            <p>Te mantendremos al tanto del envío por WhatsApp y correo electrónico.</p>
            """
            await NotificationService.send_email_notification(
                email=client_email,
                subject=subject,
                html_content=html_content
            )

        return True