from datetime import datetime
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.models_all import Coupon, Referral, User

class PromotionService:
    @staticmethod
    async def get_coupon_by_code(db: AsyncSession, code: str) -> Optional[Coupon]:
        result = await db.execute(select(Coupon).where(Coupon.code == code.upper()))
        return result.scalars().first()

    @staticmethod
    async def validate_coupon(db: AsyncSession, code: str, order_subtotal: float) -> Coupon:
        coupon = await PromotionService.get_coupon_by_code(db, code)
        if not coupon:
            raise ValueError("El cupón no existe o no es válido")

        now = datetime.utcnow()
        if coupon.starts_at and coupon.starts_at > now:
            raise ValueError("El cupón aún no está activo")
        
        if coupon.expires_at and coupon.expires_at < now:
            raise ValueError("El cupón ha expirado (Urgencia Neuromarketing)")

        if coupon.usage_limit is not None and coupon.usage_count >= coupon.usage_limit:
            raise ValueError("El cupón ha alcanzado su límite de usos")

        if coupon.min_order_amount is not None and order_subtotal < coupon.min_order_amount:
            raise ValueError(f"El monto mínimo de compra para este cupón es de ${coupon.min_order_amount:.2f}")

        return coupon

    @staticmethod
    async def process_referral_on_checkout(
        db: AsyncSession,
        referred_user_id: str,
        referrer_code: str
    ) -> Optional[User]:
        """Busca al dueño del código de referido y registra el referido si no existe."""
        if not referrer_code:
            return None

        # Buscar usuario propietario del código
        res = await db.execute(select(User).where(User.referral_code == referrer_code.upper()))
        referrer = res.scalars().first()
        if not referrer:
            return None

        if referrer.id == referred_user_id:
            # No se puede referir a sí mismo
            return None

        # Validar si ya está registrado como referido
        ref_check = await db.execute(
            select(Referral).where(Referral.referred_user_id == referred_user_id)
        )
        existing_ref = ref_check.scalars().first()
        if not existing_ref:
            import uuid
            referral = Referral(
                id=str(uuid.uuid4()),
                referrer_user_id=referrer.id,
                referred_user_id=referred_user_id,
                reward_status="pending"
            )
            db.add(referral)
            await db.commit()
            
        return referrer
