import uuid
from typing import Optional, Dict, Any
from supabase import AsyncClient
from app.schemas.schemas_all import CartItemCreate, CartItemUpdate
from app.modules.catalog.service import CatalogService

# Nombres exactos de las tablas en Supabase, sin alias
CART_SELECT = "*, cart_items(*, product_variants(*, products(*)))"
ITEM_SELECT = "*, product_variants(*, products(*))"

# Límite defensivo de cantidad por línea de carrito. Ademas de la
# validación que ya hace Pydantic en el schema, se revalida aquí como
# segunda capa (defensa en profundidad ISO 27001 A.14.2.5) para que un
# bot que golpee el servicio directamente (o un futuro caller interno)
# no pueda forzar cantidades absurdas y agotar/alterar inventario.
MAX_ITEM_QUANTITY = 100


class CartService:
    """
    Servicio de carrito alineado 1:1 con la estructura nativa de Supabase y RLS.
    """

    @staticmethod
    async def get_cart(
        db: AsyncClient,
        user_id: Optional[str] = None,
        session_id: Optional[str] = None
    ) -> Dict[str, Any]:
        if not user_id and not session_id:
            raise ValueError("Se requiere user_id o session_id para recuperar el carrito")

        query = db.table("carts").select(CART_SELECT).eq("status", "active")
        if user_id:
            query = query.eq("user_id", user_id)
        else:
            query = query.eq("session_id", session_id)

        result = await query.limit(1).execute()
        rows = result.data or []
        cart = rows[0] if rows else None

        if not cart:
            new_cart = {
                "id": str(uuid.uuid4()),
                "user_id": user_id,
                "session_id": session_id,
                "status": "active",
            }
            insert_result = await db.table("carts").insert(new_cart).execute()
            cart = insert_result.data[0]
            # PERF: un carrito recién creado no tiene items por definición,
            # así que se evita el round-trip extra de "reload con joins"
            # que hacía la versión anterior (select CART_SELECT otra vez).
            cart["cart_items"] = []

        return cart

    @staticmethod
    async def add_item_to_cart(
        db: AsyncClient,
        cart: Dict[str, Any],
        item_in: CartItemCreate,
        variant: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        if item_in.quantity <= 0 or item_in.quantity > MAX_ITEM_QUANTITY:
            raise ValueError(f"Cantidad inválida. Debe ser mayor a 0 y menor o igual a {MAX_ITEM_QUANTITY}")

        # `variant` puede venir precargado por el router (fetch en paralelo
        # con el carrito). Si no viene, se busca aquí para no romper a
        # ningún otro caller existente del método.
        if variant is None:
            variant = await CatalogService.get_variant_by_id(db, item_in.product_variant_id)
        if not variant:
            raise ValueError("Variante de producto no encontrada")

        if variant["stock_quantity"] < item_in.quantity:
            raise ValueError(f"Inventario insuficiente. Stock disponible: {variant['stock_quantity']}")

        cart_items = cart.get("cart_items") or []
        existing_item = next(
            (i for i in cart_items if i["product_variant_id"] == item_in.product_variant_id),
            None
        )

        if existing_item:
            new_quantity = existing_item["quantity"] + item_in.quantity
            if new_quantity > MAX_ITEM_QUANTITY:
                raise ValueError(f"Cantidad inválida. El máximo por producto es {MAX_ITEM_QUANTITY}")
            if variant["stock_quantity"] < new_quantity:
                raise ValueError(f"No se puede agregar más. Stock disponible: {variant['stock_quantity']}")

            item_id = existing_item["id"]
            await (
                db.table("cart_items")
                .update({"quantity": new_quantity})
                .eq("id", item_id)
                .execute()
            )

            # PERF: se construye la respuesta en memoria con los datos que
            # ya tenemos (item existente + variante recién validada) en vez
            # de volver a consultar cart_items con join, ahorrando otro
            # round-trip a la base de datos.
            item_data = dict(existing_item)
            item_data["quantity"] = new_quantity
            item_data["product_variants"] = variant
            return item_data
        else:
            unit_price = (
                variant.get("price_override")
                if variant.get("price_override") is not None
                else variant["products"]["base_price"]
            )

            item_id = str(uuid.uuid4())
            new_item = {
                "id": item_id,
                "cart_id": cart["id"],
                "product_variant_id": item_in.product_variant_id,
                "quantity": item_in.quantity,
                "unit_price": unit_price,
            }
            await db.table("cart_items").insert(new_item).execute()

            # PERF: mismo principio — se evita el SELECT final con joins,
            # devolviendo el item recién insertado + la variante ya en mano.
            item_data = dict(new_item)
            item_data["product_variants"] = variant
            return item_data

    @staticmethod
    async def update_cart_item(
        db: AsyncClient,
        item_id: str,
        item_in: CartItemUpdate
    ) -> Dict[str, Any]:
        if item_in.quantity <= 0 or item_in.quantity > MAX_ITEM_QUANTITY:
            raise ValueError(f"Cantidad inválida. Debe ser mayor a 0 y menor o igual a {MAX_ITEM_QUANTITY}")

        result = await (
            db.table("cart_items")
            .select(ITEM_SELECT)
            .eq("id", item_id)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        if not rows:
            raise ValueError("Item de carrito no encontrado")

        item = rows[0]
        variant = item.get("product_variants")
        if variant and variant.get("stock_quantity", 0) < item_in.quantity:
            raise ValueError(f"Inventario insuficiente. Stock disponible: {variant['stock_quantity']}")

        await (
            db.table("cart_items")
            .update({"quantity": item_in.quantity})
            .eq("id", item_id)
            .execute()
        )

        # PERF: se reutiliza el registro ya leído en vez de re-consultarlo
        # con joins tras el UPDATE, ahorrando el segundo round-trip.
        item["quantity"] = item_in.quantity
        return item

    @staticmethod
    async def remove_item_from_cart(db: AsyncClient, item_id: str) -> bool:
        result = await db.table("cart_items").delete().eq("id", item_id).execute()
        return bool(result.data)