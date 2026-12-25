import uuid
import datetime
import secrets
from decimal import Decimal
from typing import Optional, Dict, Any
from supabase import AsyncClient
from app.schemas.schemas_all import CheckoutQuoteRequest, CheckoutQuoteResponse, CheckoutCompleteRequest, ShippingOption
from app.modules.shipping.service import ShippingService
from app.modules.promotions.service import PromotionService
from app.modules.cart.service import CartService
from app.modules.users.service import UserService
from app.core.config import settings

ORDER_SELECT = "*, order_items(*, product_variants(*, products(*)))"


class CheckoutService:
    """
    Servicio de checkout. Usa siempre `supabase_service` (service_role)
    para orquestar de forma consistente la creación de órdenes, el
    descuento de inventario y el registro de pagos/envíos.

    Nota: PostgREST no expone transacciones multi-tabla desde el cliente.
    Para garantizar atomicidad real en producción se recomienda mover
    los pasos 6-11 de `complete_checkout` a una función RPC de Postgres
    (supabase.rpc(...)) envuelta en una sola transacción del lado de la BD.
    """

    @staticmethod
    async def get_default_pickup_location(db: AsyncClient) -> tuple[float, float, Optional[str]]:
        """Busca el punto de origen predeterminado del negocio en CDMX o usa el fallback de settings."""
        result = await (
            db.table("pickup_locations")
            .select("*")
            .eq("is_default", True)
            .eq("active", True)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        if rows:
            loc = rows[0]
            return float(loc["latitude"]), float(loc["longitude"]), loc["id"]
        return float(settings.ORIGIN_LATITUDE), float(settings.ORIGIN_LONGITUDE), None

    @classmethod
    async def calculate_quote(
        cls,
        db: AsyncClient,
        cart: Dict[str, Any],
        quote_in: CheckoutQuoteRequest
    ) -> CheckoutQuoteResponse:
        # 1. Calcular subtotal de items del carrito
        subtotal = Decimal("0.00")
        for item in cart.get("cart_items", []):
            subtotal += Decimal(str(item["unit_price"])) * item["quantity"]

        if subtotal == Decimal("0.00"):
            raise ValueError("El carrito está vacío")

        # 2. Validar que la dirección de entrega sea CDMX (Regla solicitada)
        address_str = f"{quote_in.address.address_line}, {quote_in.address.zone}, {quote_in.address.city}, {quote_in.address.state}, {quote_in.address.country}"
        lat, lng, is_cdmx = await UserService.geocode_address(address_str)

        if not is_cdmx:
            raise ValueError("De momento solo realizamos entregas locales dentro de la Ciudad de México (CDMX)")

        # 3. Calcular distancia y costo de envío local
        orig_lat, orig_lng, _ = await cls.get_default_pickup_location(db)
        distance = await ShippingService.get_route_distance(orig_lat, orig_lng, lat, lng)
        shipping_cost = await ShippingService.calculate_delivery_cost(db, distance)

        # 4. Procesar cupón si existe
        discount_total = Decimal("0.00")
        if quote_in.coupon_code:
            try:
                coupon = await PromotionService.validate_coupon(db, quote_in.coupon_code, float(subtotal))
                if coupon["type"] == "percentage":
                    discount_total = subtotal * (Decimal(str(coupon["value"])) / Decimal("100.00"))
                elif coupon["type"] == "fixed":
                    discount_total = Decimal(str(coupon["value"]))
                elif coupon["type"] == "free_shipping":
                    shipping_cost = Decimal("0.00")

                if discount_total > subtotal:
                    discount_total = subtotal
            except ValueError:
                # Si el cupón es inválido, ignoramos el descuento
                pass

        total = subtotal - discount_total + shipping_cost

        shipping_option = ShippingOption(
            provider="self",
            carrier_name="Reparto CDMX (Capital)",
            price=shipping_cost,
            distance_km=Decimal(f"{distance:.2f}")
        )

        return CheckoutQuoteResponse(
            subtotal=subtotal,
            discount_total=discount_total,
            shipping_options=[shipping_option],
            total=total
        )

    @classmethod
    async def complete_checkout(
        cls,
        db: AsyncClient,
        user_id: Optional[str],
        complete_in: CheckoutCompleteRequest
    ) -> Dict[str, Any]:
        # 1. Recuperar carrito
        cart = await CartService.get_cart(db, user_id=user_id, session_id=complete_in.session_id)
        cart_items = cart.get("cart_items", [])
        if not cart_items:
            raise ValueError("El carrito está vacío")

        # 2. Recuperar dirección
        address = await UserService.get_address_by_id(db, complete_in.shipping_address_id)
        if not address:
            raise ValueError("Dirección de envío no encontrada")

        if not address.get("is_cdmx"):
            raise ValueError("De momento solo realizamos entregas en la Ciudad de México (CDMX)")

        # 3. Calcular subtotal de items
        subtotal = Decimal("0.00")
        for item in cart_items:
            subtotal += Decimal(str(item["unit_price"])) * item["quantity"]

        # 4. Calcular costo de envío CDMX
        orig_lat, orig_lng, pickup_loc_id = await cls.get_default_pickup_location(db)
        distance = await ShippingService.get_route_distance(
            orig_lat, orig_lng, float(address["latitude"]), float(address["longitude"])
        )
        shipping_cost = await ShippingService.calculate_delivery_cost(db, distance)

        # 5. Aplicar cupón de descuento
        discount_total = Decimal("0.00")
        coupon = None
        if complete_in.coupon_code:
            try:
                coupon = await PromotionService.validate_coupon(db, complete_in.coupon_code, float(subtotal))
                if coupon["type"] == "percentage":
                    discount_total = subtotal * (Decimal(str(coupon["value"])) / Decimal("100.00"))
                elif coupon["type"] == "fixed":
                    discount_total = Decimal(str(coupon["value"]))
                elif coupon["type"] == "free_shipping":
                    shipping_cost = Decimal("0.00")

                if discount_total > subtotal:
                    discount_total = subtotal
            except ValueError as e:
                raise ValueError(f"Cupón inválido: {str(e)}")

        total = subtotal - discount_total + shipping_cost

        # 6. Descontar stock e inventario de variantes
        for item in cart_items:
            variant = item["product_variants"]
            if variant["stock_quantity"] < item["quantity"]:
                raise ValueError(
                    f"Inventario insuficiente para el producto {variant['products']['name']} "
                    f"(Talla: {variant['size']}, Color: {variant['color']})."
                )
            await (
                db.table("product_variants")
                .update({"stock_quantity": variant["stock_quantity"] - item["quantity"]})
                .eq("id", variant["id"])
                .execute()
            )

        # 7. Crear el registro de la orden
        order_num = f"ORD-{datetime.datetime.now().strftime('%Y%m%d')}-{_secrets_token_numeric()}"

        new_order = {
            "id": str(uuid.uuid4()),
            "order_number": order_num,
            "user_id": user_id,
            "status": "pending",
            "payment_method": complete_in.payment_method,
            "subtotal": str(subtotal),
            "discount_total": str(discount_total),
            "shipping_cost": str(shipping_cost),
            "total": str(total),
            "currency": "MXN",
            "shipping_address_id": complete_in.shipping_address_id,
            "billing_address_id": complete_in.billing_address_id or complete_in.shipping_address_id,
            "utm_source": complete_in.utm_source,
            "utm_medium": complete_in.utm_medium,
            "utm_campaign": complete_in.utm_campaign,
            "utm_content": complete_in.utm_content,
            "referral_code_used": complete_in.referral_code,
        }
        order_result = await db.table("orders").insert(new_order).execute()
        order_id = order_result.data[0]["id"]

        # Asociar cupón a la orden (tabla de unión order_coupons)
        if coupon:
            await (
                db.table("coupons")
                .update({"usage_count": coupon["usage_count"] + 1})
                .eq("id", coupon["id"])
                .execute()
            )
            await db.table("order_coupons").insert({
                "order_id": order_id,
                "coupon_id": coupon["id"],
            }).execute()

        # Registrar referido (Growth Loop)
        if user_id and complete_in.referral_code:
            await PromotionService.process_referral_on_checkout(
                db, user_id, complete_in.referral_code
            )

        # 8. Crear los items de la orden (snapshot de precios)
        order_items_payload = []
        for item in cart_items:
            order_items_payload.append({
                "id": str(uuid.uuid4()),
                "order_id": order_id,
                "product_variant_id": item["product_variant_id"],
                "product_name_snapshot": item["product_variants"]["products"]["name"],
                "quantity": item["quantity"],
                "unit_price": str(item["unit_price"]),
                "total_price": str(Decimal(str(item["unit_price"])) * item["quantity"]),
            })
        if order_items_payload:
            await db.table("order_items").insert(order_items_payload).execute()

        # 9. Inicializar el Shipment (Envío local CDMX)
        await db.table("shipments").insert({
            "id": str(uuid.uuid4()),
            "order_id": order_id,
            "delivery_type": "local_cdmx",
            "provider": "self",
            "pickup_location_id": pickup_loc_id,
            "distance_km": f"{distance:.2f}",
            "status": "created",
            "cod_amount_to_collect": str(total) if complete_in.payment_method == "cod" else "0.00",
            "cod_collected": False,
        }).execute()

        # 10. Inicializar el Payment
        await db.table("payments").insert({
            "id": str(uuid.uuid4()),
            "order_id": order_id,
            "provider": "stripe" if complete_in.payment_method == "stripe" else "cod",
            "status": "pending",
            "amount": str(total),
        }).execute()

        # 11. Registrar Historial de Estado
        await db.table("order_status_history").insert({
            "id": str(uuid.uuid4()),
            "order_id": order_id,
            "status": "pending",
            "changed_by": "system",
        }).execute()

        # 12. Marcar carrito como convertido
        await db.table("carts").update({"status": "converted"}).eq("id", cart["id"]).execute()

        # Recargar la orden con sus relaciones
        result = await (
            db.table("orders").select(ORDER_SELECT).eq("id", order_id).limit(1).execute()
        )
        return result.data[0]


def _secrets_token_numeric() -> str:
    return "".join(secrets.choice("0123456789") for _ in range(5))