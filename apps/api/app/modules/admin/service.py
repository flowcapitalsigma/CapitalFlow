from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
from app.models.models_all import Order, Payment, Shipment, OrderStatusHistory
from app.modules.notifications.service import NotificationService
import datetime
import uuid

class AdminService:
    @staticmethod
    async def get_all_orders(db: AsyncSession, limit: int = 50, offset: int = 0) -> List[Order]:
        result = await db.execute(
            select(Order)
            .options(
                selectinload(Order.items),
                selectinload(Order.payment),
                selectinload(Order.shipment)
            )
            .order_by(Order.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(result.scalars().all())

    @staticmethod
    async def reconcile_cod_order(db: AsyncSession, order_id: str, admin_user_id: str) -> bool:
        """Concilia manualmente el pago a contraentrega (COD) recolectado por el repartidor local."""
        # 1. Obtener la orden con relaciones de pago y envío
        res = await db.execute(
            select(Order)
            .where(Order.id == order_id)
            .options(
                selectinload(Order.payment),
                selectinload(Order.shipment),
                selectinload(Order.shipping_address)
            )
        )
        order = res.scalars().first()
        if not order:
            raise ValueError("Orden no encontrada")

        if order.payment_method != "cod":
            raise ValueError("Esta orden no fue solicitada con pago contraentrega (COD)")

        payment = order.payment
        shipment = order.shipment

        # 2. Actualizar estados
        now = datetime.datetime.utcnow()
        if payment:
            payment.status = "paid"
            payment.paid_at = now
            db.add(payment)

        if shipment:
            shipment.status = "delivered"
            shipment.cod_collected = True
            db.add(shipment)

        order.status = "delivered"
        db.add(order)

        # 3. Registrar historia
        history_payment = OrderStatusHistory(
            id=str(uuid.uuid4()),
            order_id=order.id,
            status="paid",
            changed_by=f"admin:{admin_user_id}"
        )
        history_delivery = OrderStatusHistory(
            id=str(uuid.uuid4()),
            order_id=order.id,
            status="delivered",
            changed_by=f"admin:{admin_user_id}"
        )
        db.add(history_payment)
        db.add(history_delivery)

        await db.commit()
        await db.refresh(order)

        # 4. Enviar notificaciones de entrega finalizada
        phone_number = order.shipping_address.phone if order.shipping_address else None
        client_name = order.shipping_address.full_name if order.shipping_address else "Cliente"
        
        if phone_number:
            # WhatsApp update de entrega finalizada
            # Params: [nombre_cliente, orden_numero]
            await NotificationService.send_whatsapp_notification(
                phone=phone_number,
                template_name="shipping_update",
                parameters=[client_name, order.order_number, "entregado"]
            )

        return True
