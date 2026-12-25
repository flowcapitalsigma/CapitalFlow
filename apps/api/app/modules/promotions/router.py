from fastapi import APIRouter, Depends, HTTPException, status
from supabase import AsyncClient
from app.core.database import get_db_service
from app.modules.users.router import get_current_user  # Usamos tu auth existente
from app.schemas.schemas_all import User

router = APIRouter(prefix="/promotions", tags=["Promotions & Coupons"])

@router.get("/referral-stats")
async def get_referral_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncClient = Depends(get_db_service)
):
    try:
        # 1. Usar el código real del usuario, o generar uno temporal si viene nulo
        code = current_user.referral_code or f"KINETIKA-{current_user.id[:6].upper()}"
        
        # 2. CORREGIDO: Usar 'referrer_user_id' tal como está en tu esquema SQL
        response = await db.table("referrals").select("*").eq("referrer_user_id", current_user.id).execute()
        referrals = response.data or []
        
        # 3. Contar los referidos completados usando 'reward_status' de tu tabla
        completed_referrals = [r for r in referrals if r.get("reward_status") == "completed"]
        
        credits_earned = len(completed_referrals) * 50.0

        return {
            "referral_code": code,
            "friends_referred": len(completed_referrals),
            "credits_earned": credits_earned,
            "pending_discount": "15%"
        }
    except Exception as e:
        # Esto imprimirá el error real en tu terminal de FastAPI si vuelve a fallar
        print(f"ERROR EN REFERRAL-STATS: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error interno al procesar referidos: {str(e)}"
        )