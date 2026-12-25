from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from supabase import AsyncClient

# Usamos las funciones de conexión correctas de tu core de Supabase
from app.core.database import get_db_service
from app.schemas.schemas_all import OrderResponse
from app.modules.admin.service import AdminService
from app.modules.users.router import get_current_admin
from app.schemas.schemas_all import User  # Importamos User desde schemas (Pydantic)

router = APIRouter(prefix="/admin", tags=["Admin Area"])

@router.get("/orders", response_model=List[OrderResponse])
async def list_orders(
    limit: int = 50,
    offset: int = 0,
    current_admin: User = Depends(get_current_admin),
    client: AsyncClient = Depends(get_db_service)
):
    """Obtiene el listado completo de pedidos registrados (Admin)."""
    return await AdminService.get_all_orders(client, limit, offset)

@router.post("/orders/{order_id}/confirm-cod-payment")
async def confirm_cod_payment(
    order_id: str,
    current_admin: User = Depends(get_current_admin),
    client: AsyncClient = Depends(get_db_service)
):
    """Concilia manualmente el cobro contraentrega (COD) local en CDMX (Admin/Repartidor)."""
    try:
        success = await AdminService.reconcile_cod_order(client, order_id, current_admin.id)
        if not success:
            raise HTTPException(status_code=400, detail="No se pudo conciliar el pago")
        return {"status": "success", "message": "Pago y envío COD conciliados y finalizados exitosamente."}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))