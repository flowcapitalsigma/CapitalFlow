import uuid
import secrets
from typing import List, Optional, Dict, Any
from supabase import AsyncClient
import httpx
from cryptography.fernet import Fernet
from app.schemas.schemas_all import UserCreate, AddressCreate, ArcoRectify, ArcoOptOut
from app.core.security import get_password_hash, verify_password
from app.core.config import settings

# ─────────────────────────────────────────────────────────────
# Encriptación simétrica de campos PII (LFPDPPP / ISO 27001)
# Campos afectados: full_name, phone, address_line, reference,
# latitude, longitude (direcciones).
# ─────────────────────────────────────────────────────────────
_fernet = Fernet(settings.ENCRYPTION_KEY.encode() if isinstance(settings.ENCRYPTION_KEY, str) else settings.ENCRYPTION_KEY)


def encrypt_field(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    return _fernet.encrypt(str(value).encode()).decode()


def decrypt_field(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    try:
        return _fernet.decrypt(value.encode()).decode()
    except Exception:
        # Si el valor no está encriptado (datos legados) lo devolvemos tal cual
        return value


class UserService:
    """
    Servicio de usuarios y direcciones. Usa siempre `supabase_service`
    (service_role) porque registra usuarios, gestiona direcciones y
    procesa derechos ARCO — operaciones administrativas de escritura.
    """

    @staticmethod
    async def get_user_by_email(db: AsyncClient, email: str) -> Optional[Dict[str, Any]]:
        result = await db.table("users").select("*").eq("email", email).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None

    @staticmethod
    async def get_user_by_id(db: AsyncClient, user_id: str) -> Optional[Dict[str, Any]]:
        result = await db.table("users").select("*").eq("id", user_id).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None

    @staticmethod
    async def create_user(db: AsyncClient, obj_in: UserCreate) -> Dict[str, Any]:
        referral_code = secrets.token_hex(4).upper()
        password_hash = get_password_hash(obj_in.password)

        referred_by_id = None
        if obj_in.referred_by_code:
            ref_result = await (
                db.table("users").select("id").eq("referral_code", obj_in.referred_by_code).limit(1).execute()
            )
            ref_rows = ref_result.data or []
            if ref_rows:
                referred_by_id = ref_rows[0]["id"]

        new_user = {
            "id": str(uuid.uuid4()),
            "email": obj_in.email,
            "phone": encrypt_field(obj_in.phone),
            "password_hash": password_hash,
            "full_name": encrypt_field(obj_in.full_name),
            "whatsapp_opt_in": obj_in.whatsapp_opt_in,
            "email_opt_in": obj_in.email_opt_in,
            "referral_code": referral_code,
            "referred_by_id": referred_by_id,
        }
        result = await db.table("users").insert(new_user).execute()
        return result.data[0]

    @staticmethod
    async def geocode_address(address_str: str) -> tuple[float, float, bool]:
        """Llama a Google Maps Geocoding API o usa fallback si no hay clave."""
        latitude = settings.ORIGIN_LATITUDE
        longitude = settings.ORIGIN_LONGITUDE
        is_cdmx = "cdmx" in address_str.lower() or "ciudad de mexico" in address_str.lower() or "distrito federal" in address_str.lower()

        if settings.GOOGLE_MAPS_API_KEY:
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.get(
                        "https://maps.googleapis.com/maps/api/geocode/json",
                        params={"address": address_str, "key": settings.GOOGLE_MAPS_API_KEY},
                        timeout=5.0
                    )
                    data = response.json()
                    if data.get("status") == "OK" and len(data.get("results", [])) > 0:
                        location = data["results"][0]["geometry"]["location"]
                        latitude = location["lat"]
                        longitude = location["lng"]
                        for component in data["results"][0]["address_components"]:
                            if "Ciudad de México" in component["long_name"] or "CDMX" in component["short_name"]:
                                is_cdmx = True
            except Exception:
                pass

        return latitude, longitude, is_cdmx

    @classmethod
    async def create_address(cls, db: AsyncClient, user_id: Optional[str], obj_in: AddressCreate) -> Dict[str, Any]:
        address_str = f"{obj_in.address_line}, {obj_in.zone}, {obj_in.city}, {obj_in.state}, {obj_in.country}"
        lat, lng, is_cdmx = await cls.geocode_address(address_str)

        # Si se marca como default, desmarcar las otras direcciones de este usuario
        if obj_in.is_default and user_id:
            await (
                db.table("addresses")
                .update({"is_default": False})
                .eq("user_id", user_id)
                .execute()
            )

        new_address = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "full_name": encrypt_field(obj_in.full_name),
            "phone": encrypt_field(obj_in.phone),
            "country": obj_in.country,
            "state": obj_in.state,
            "city": obj_in.city,
            "zone": obj_in.zone,
            "address_line": encrypt_field(obj_in.address_line),
            "reference": encrypt_field(obj_in.reference),
            "latitude": encrypt_field(str(lat)),
            "longitude": encrypt_field(str(lng)),
            "is_cdmx": is_cdmx,
            "is_default": obj_in.is_default,
        }
        result = await db.table("addresses").insert(new_address).execute()
        return result.data[0]

    @staticmethod
    async def get_user_addresses(db: AsyncClient, user_id: str) -> List[Dict[str, Any]]:
        result = await db.table("addresses").select("*").eq("user_id", user_id).execute()
        return result.data or []

    @staticmethod
    async def get_address_by_id(db: AsyncClient, address_id: str) -> Optional[Dict[str, Any]]:
        result = await db.table("addresses").select("*").eq("id", address_id).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None

    # --- DERECHOS ARCO (LFPDPPP) ---
    @staticmethod
    async def get_arco_data(db: AsyncClient, user_id: str) -> Optional[dict]:
        """Acceso: Exportar toda la información personal en cumplimiento con LFPDPPP."""
        user = await UserService.get_user_by_id(db, user_id)
        if not user:
            return None
        addresses = await UserService.get_user_addresses(db, user_id)

        # Desencriptar PII para el titular de los datos
        user_decrypted = dict(user)
        user_decrypted["full_name"] = decrypt_field(user.get("full_name"))
        user_decrypted["phone"] = decrypt_field(user.get("phone"))

        addresses_decrypted = []
        for addr in addresses:
            a = dict(addr)
            a["full_name"] = decrypt_field(addr.get("full_name"))
            a["phone"] = decrypt_field(addr.get("phone"))
            a["address_line"] = decrypt_field(addr.get("address_line"))
            a["reference"] = decrypt_field(addr.get("reference"))
            addresses_decrypted.append(a)

        orders_result = await db.table("orders").select("id", count="exact").eq("user_id", user_id).execute()
        orders_count = orders_result.count or 0

        return {
            "user": user_decrypted,
            "addresses": addresses_decrypted,
            "orders_count": orders_count,
            "marketing_consent": {
                "whatsapp_marketing_opt_in": user.get("whatsapp_opt_in"),
                "email_marketing_opt_in": user.get("email_opt_in"),
            },
        }

    @staticmethod
    async def rectify_arco_data(db: AsyncClient, user_id: str, obj_in: ArcoRectify) -> Optional[Dict[str, Any]]:
        """Rectificación: Corregir datos personales inexactos o incompletos."""
        user = await UserService.get_user_by_id(db, user_id)
        if not user:
            return None

        updates: Dict[str, Any] = {}
        if obj_in.full_name is not None:
            updates["full_name"] = encrypt_field(obj_in.full_name)
        if obj_in.phone is not None:
            updates["phone"] = encrypt_field(obj_in.phone)

        if not updates:
            return user

        result = await db.table("users").update(updates).eq("id", user_id).execute()
        return result.data[0]

    @staticmethod
    async def opt_out_arco_marketing(db: AsyncClient, user_id: str, obj_in: ArcoOptOut) -> Optional[Dict[str, Any]]:
        """Oposición: Revocar consentimiento de uso de datos para fines publicitarios."""
        user = await UserService.get_user_by_id(db, user_id)
        if not user:
            return None

        result = await (
            db.table("users")
            .update({
                "whatsapp_opt_in": obj_in.whatsapp_opt_in,
                "email_opt_in": obj_in.email_opt_in,
            })
            .eq("id", user_id)
            .execute()
        )
        return result.data[0]

    @staticmethod
    async def cancel_arco_account(db: AsyncClient, user_id: str) -> bool:
        """Cancelación: Eliminar lógicamente y anonimizar los datos personales del usuario."""
        user = await UserService.get_user_by_id(db, user_id)
        if not user:
            return False

        # 1. Anonimizar datos de usuario
        await (
            db.table("users")
            .update({
                "email": None,
                "full_name": "ANONYMOUS_USER",
                "phone": None,
                "password_hash": None,
                "whatsapp_opt_in": False,
                "email_opt_in": False,
                "referral_code": None,
            })
            .eq("id", user_id)
            .execute()
        )

        # 2. Anonimizar direcciones
        await (
            db.table("addresses")
            .update({
                "full_name": "ANONYMOUS_USER",
                "phone": "0000000000",
                "address_line": "ANONYMOUS",
                "reference": "ANONYMOUS",
                "latitude": None,
                "longitude": None,
            })
            .eq("user_id", user_id)
            .execute()
        )

        return True