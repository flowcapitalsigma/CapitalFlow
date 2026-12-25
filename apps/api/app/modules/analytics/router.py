from fastapi import APIRouter, Depends, HTTPException, Header, status
from typing import Optional
from supabase import AsyncClient
from app.core.database import get_db_anon, get_db_service
from app.schemas.schemas_all import AARRRMetricsResponse
from app.modules.analytics.service import AnalyticsService
# Asegúrate de que get_current_admin esté adaptado a tu autenticación con Supabase si aplica
from app.modules.users.router import get_current_admin

router = APIRouter(prefix="/analytics", tags=["Analytics & Lean Startup"])

@router.post("/event")
async def log_event(
    event_name: str,
    utm_source: Optional[str] = None,
    utm_medium: Optional[str] = None,
    utm_campaign: Optional[str] = None,
    utm_content: Optional[str] = None,
    product_id: Optional[str] = None,
    order_id: Optional[str] = None,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
    db: AsyncClient = Depends(get_db_service)
):
    """Registra eventos de funnel del lado del servidor (Meta CAPI / GA4 Server-Side alignment)."""
    session_id = x_session_id or "anonymous_session"
    try:
        await AnalyticsService.log_event(
            db, session_id, event_name, utm_source, utm_medium, utm_campaign, utm_content, product_id, order_id
        )
        return {"status": "event_logged"}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/dashboard/aarrr", response_model=AARRRMetricsResponse)
async def get_aarrr_dashboard(
    current_admin=Depends(get_current_admin),
    db: AsyncClient = Depends(get_db_anon)
):
    """Dashboard principal AARRR para Lean Startup (sólo administradores)."""
    try:
        return await AnalyticsService.get_aarrr_metrics(db)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))