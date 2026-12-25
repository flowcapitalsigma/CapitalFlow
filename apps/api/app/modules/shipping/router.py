from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from supabase import AsyncClient

# Importamos las dependencias de Supabase de tu core
from app.core.database import get_db_anon, get_db_service
from app.schemas.schemas_all import LocalDeliveryRateResponse, LocalDeliveryRateCreate
from app.modules.shipping.service import ShippingService
from app.modules.users.router import get_current_admin

router = APIRouter(prefix="/shipping/rates", tags=["Admin: Shipping Rates"])

@router.get("", response_model=List[LocalDeliveryRateResponse])
async def list_active_rates(client: AsyncClient = Depends(get_db_anon)):
    """Endpoint público o general para listar tarifas activas."""
    return await ShippingService.get_active_rates(client)

@router.post("", response_model=LocalDeliveryRateResponse)
async def create_rate(
    obj_in: LocalDeliveryRateCreate,
    current_admin=Depends(get_current_admin),
    client: AsyncClient = Depends(get_db_service)
):
    """Crear tarifa: Requiere admin y usa get_db_service para omitir restricciones RLS."""
    return await ShippingService.create_rate(client, obj_in)

@router.put("/{rate_id}", response_model=LocalDeliveryRateResponse)
async def update_rate(
    rate_id: str,
    active: bool,
    current_admin=Depends(get_current_admin),
    client: AsyncClient = Depends(get_db_service)
):
    """Actualizar tarifa: Requiere admin y usa get_db_service."""
    rate = await ShippingService.update_rate(client, rate_id, active)
    if not rate:
        raise HTTPException(status_code=404, detail="Tarifa no encontrada")
    return rate