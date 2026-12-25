import math
from typing import List, Optional
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.models_all import LocalDeliveryRate, PickupLocation
from app.schemas.schemas_all import LocalDeliveryRateCreate
import httpx
from app.core.config import settings

class ShippingService:
    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calcula la distancia en línea recta en km usando la fórmula de Haversine."""
        R = 6371.0 # Radio de la Tierra en km
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (math.sin(dlat / 2) ** 2 +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    @classmethod
    async def get_route_distance(
        cls,
        lat_orig: float,
        lon_orig: float,
        lat_dest: float,
        lon_dest: float
    ) -> float:
        """Calcula la distancia por carretera en km usando Google Distance Matrix o fallback Haversine."""
        if not settings.GOOGLE_MAPS_API_KEY:
            # Fallback Haversine con factor de corrección de ruta (1.3)
            return cls.haversine_distance(lat_orig, lon_orig, lat_dest, lon_dest) * 1.3

        url = "https://maps.googleapis.com/maps/api/distancematrix/json"
        params = {
            "origins": f"{lat_orig},{lon_orig}",
            "destinations": f"{lat_dest},{lon_dest}",
            "key": settings.GOOGLE_MAPS_API_KEY
        }
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=5.0)
                data = response.json()
                if data.get("status") == "OK" and len(data.get("rows", [])) > 0:
                    elements = data["rows"][0].get("elements", [])
                    if len(elements) > 0 and elements[0].get("status") == "OK":
                        distance_meters = elements[0]["distance"]["value"]
                        return distance_meters / 1000.0
        except Exception:
            pass

        # Fallback Haversine
        return cls.haversine_distance(lat_orig, lon_orig, lat_dest, lon_dest) * 1.3

    @staticmethod
    async def get_active_rates(db: AsyncSession) -> List[LocalDeliveryRate]:
        result = await db.execute(
            select(LocalDeliveryRate).where(LocalDeliveryRate.active == True)
        )
        return list(result.scalars().all())

    @staticmethod
    async def calculate_delivery_cost(db: AsyncSession, distance_km: float) -> Decimal:
        """Encuentra la tarifa aplicable según la distancia en km en la BD."""
        rates = await ShippingService.get_active_rates(db)
        
        # Ordenar por min_km para aplicar el rango correcto
        rates.sort(key=lambda r: r.min_km)
        
        for rate in rates:
            if rate.min_km <= distance_km <= rate.max_km:
                return Decimal(rate.price)
                
        # Tarifa plana de fallback si no coincide ningún rango configurado
        return Decimal("90.00")

    @staticmethod
    async def create_rate(db: AsyncSession, obj_in: LocalDeliveryRateCreate) -> LocalDeliveryRate:
        import uuid
        new_rate = LocalDeliveryRate(
            id=str(uuid.uuid4()),
            pickup_location_id=obj_in.pickup_location_id,
            min_km=obj_in.min_km,
            max_km=obj_in.max_km,
            price=obj_in.price,
            active=True
        )
        db.add(new_rate)
        await db.commit()
        await db.refresh(new_rate)
        return new_rate

    @staticmethod
    async def update_rate(db: AsyncSession, rate_id: str, active: bool) -> Optional[LocalDeliveryRate]:
        result = await db.execute(select(LocalDeliveryRate).where(LocalDeliveryRate.id == rate_id))
        rate = result.scalars().first()
        if rate:
            rate.active = active
            await db.commit()
            await db.refresh(rate)
        return rate
