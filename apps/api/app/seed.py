import asyncio
import uuid
from decimal import Decimal
from supabase import acreate_client
from app.core.config import settings
from app.core.security import get_password_hash


async def seed_data():
    print("Iniciando carga de datos de semilla (seed) en Supabase...")

    # Usamos el cliente con service_role para omitir RLS durante el seed
    db = await acreate_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

    # 1. Crear Administrador por defecto
    admin_email = "admin@capital.com"
    existing = await db.table("users").select("id").eq("email", admin_email).limit(1).execute()
    if not existing.data:
        await db.table("users").insert({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "phone": "5512345678",
            "password_hash": get_password_hash("AdminCapital2026!"),
            "full_name": "Administrador Capital",
            "role": "admin",
            "whatsapp_opt_in": True,
            "email_opt_in": True,
            "referral_code": "CAPITALADMIN",
        }).execute()
        print("- Administrador creado (User: admin@capital.com / Pass: AdminCapital2026!)")

    # 2. Crear categorías
    cat_playera = {"id": str(uuid.uuid4()), "name": "Playeras", "slug": "playeras"}
    cat_jeans = {"id": str(uuid.uuid4()), "name": "Jeans", "slug": "jeans"}
    cat_camisas = {"id": str(uuid.uuid4()), "name": "Camisas", "slug": "camisas"}
    await db.table("categories").insert([cat_playera, cat_jeans, cat_camisas]).execute()
    print("- Categorías de ropa sembradas")

    # 3. Crear Ubicación de Origen del Negocio (CDMX Metrobús Misterios)
    pickup_loc = {
        "id": str(uuid.uuid4()),
        "name": "Bodega Misterios",
        "address": "Av. Río Consulado 1200, Misterios, CDMX",
        "latitude": "19.462310",
        "longitude": "-99.130540",
        "is_default": True,
        "active": True,
    }
    await db.table("pickup_locations").insert(pickup_loc).execute()
    print("- Ubicación de bodega Misterios CDMX sembrada")

    # 4. Crear tarifas de entrega local CDMX por distancia (km)
    rates = [
        {"id": str(uuid.uuid4()), "pickup_location_id": pickup_loc["id"], "min_km": "0.00", "max_km": "3.00", "price": "40.00", "active": True},
        {"id": str(uuid.uuid4()), "pickup_location_id": pickup_loc["id"], "min_km": "3.01", "max_km": "6.00", "price": "60.00", "active": True},
        {"id": str(uuid.uuid4()), "pickup_location_id": pickup_loc["id"], "min_km": "6.01", "max_km": "10.00", "price": "90.00", "active": True},
        {"id": str(uuid.uuid4()), "pickup_location_id": pickup_loc["id"], "min_km": "10.01", "max_km": "999.00", "price": "130.00", "active": True},
    ]
    await db.table("local_delivery_rates").insert(rates).execute()
    print("- Tarifas por rangos de km locales sembradas")

    # 5. Crear Cupones
    coupons = [
        {
            "id": str(uuid.uuid4()), "code": "BIENVENIDA", "type": "percentage",
            "value": "10.00", "min_order_amount": "200.00", "usage_limit": 1000,
        },
        {
            "id": str(uuid.uuid4()), "code": "ENVIOREPARTO", "type": "free_shipping",
            "value": "0.00", "min_order_amount": "499.00", "usage_limit": 500,
        },
        {
            "id": str(uuid.uuid4()), "code": "COMPRAPRISA", "type": "fixed",
            "value": "50.00", "min_order_amount": "300.00", "usage_limit": 200,
        },
    ]
    await db.table("coupons").insert(coupons).execute()
    print("- Cupones promocionales (BIENVENIDA, ENVIOREPARTO, COMPRAPRISA) sembrados")

    # 6. Crear Productos con Variantes
    # Producto 1: Playera Oversized Capital
    prod1_id = str(uuid.uuid4())
    prod1 = {
        "id": prod1_id,
        "name": "Playera Oversized Minimalist",
        "slug": "playera-oversized-minimalist",
        "description": "Playera de corte oversized, 100% algodón peinado premium. Textura ultrasuave y horma perfecta.",
        "base_price": "299.00",
        "compare_at_price": "399.00",  # Anclaje de precios (neuromarketing)
        "status": "active",
        "featured": True,
    }
    await db.table("products").insert(prod1).execute()
    # Relación producto-categoría (tabla de unión)
    await db.table("product_categories").insert({
        "product_id": prod1_id, "category_id": cat_playera["id"],
    }).execute()

    # Variantes de Playera
    variants_playera = [
        {
            "id": str(uuid.uuid4()), "product_id": prod1_id, "sku": "PLAY-OVS-MIN-BLK-M",
            "size": "CH/M", "color": "Negro", "stock_quantity": 15, "low_stock_threshold": 5,
            "image_url": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518",
        },
        {
            "id": str(uuid.uuid4()), "product_id": prod1_id, "sku": "PLAY-OVS-MIN-BLK-G",
            "size": "G/XG", "color": "Negro", "stock_quantity": 3,  # Dispara badge de escasez
            "low_stock_threshold": 5,
            "image_url": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518",
        },
    ]
    await db.table("product_variants").insert(variants_playera).execute()

    # Producto 2: Jeans Slim Comfort
    prod2_id = str(uuid.uuid4())
    prod2 = {
        "id": prod2_id,
        "name": "Jeans Slim Fit Comfort",
        "slug": "jeans-slim-fit-comfort",
        "description": "Jeans de mezclilla con elastano para máxima comodidad. Lavado medio vintage.",
        "base_price": "699.00",
        "compare_at_price": "899.00",
        "status": "active",
        "featured": True,
    }
    await db.table("products").insert(prod2).execute()
    await db.table("product_categories").insert({
        "product_id": prod2_id, "category_id": cat_jeans["id"],
    }).execute()

    # Variantes de Jeans
    variants_jeans = [
        {
            "id": str(uuid.uuid4()), "product_id": prod2_id, "sku": "JEAN-SLM-CMF-BLU-30",
            "size": "30", "color": "Azul Lavado", "stock_quantity": 20, "low_stock_threshold": 4,
        },
        {
            "id": str(uuid.uuid4()), "product_id": prod2_id, "sku": "JEAN-SLM-CMF-BLU-32",
            "size": "32", "color": "Azul Lavado", "stock_quantity": 2,  # Escasez
            "low_stock_threshold": 4,
        },
    ]
    await db.table("product_variants").insert(variants_jeans).execute()

    print("¡Datos de semilla cargados con éxito en Supabase!")


if __name__ == "__main__":
    asyncio.run(seed_data())