from fastapi import APIRouter, Depends, HTTPException, Request, status
from supabase import AsyncClient
from app.core.database import get_db_service
from app.modules.growth.service import GrowthService
from app.modules.users.router import get_current_admin

router = APIRouter(prefix="/growth/zernio", tags=["Growth Hacking (Zernio)"])

@router.post("/comment-webhook")
async def comment_webhook(request: Request, db: AsyncClient = Depends(get_db_service)):
    """Webhook receptor de Zernio para comentarios orgánicos en redes sociales."""
    try:
        payload = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Payload JSON inválido")
        
    try:
        processed = await GrowthService.handle_comment_to_dm_webhook(db, payload)
        return {"status": "processed", "triggered_reply": processed}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/auto-publish/{product_id}")
async def trigger_auto_publish(
    product_id: str,
    current_admin=Depends(get_current_admin),
    db: AsyncClient = Depends(get_db_service)
):
    """Dispara manualmente la auto-publicación de un producto en FB, IG y TikTok."""
    try:
        success = await GrowthService.auto_publish_product_to_social(db, product_id)
        if not success:
            raise HTTPException(status_code=500, detail="Error al publicar en redes sociales a través de Zernio")
        return {"message": "Producto publicado exitosamente en Facebook, Instagram y TikTok."}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))