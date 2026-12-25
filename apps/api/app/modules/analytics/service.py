from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from app.models.models_all import AttributionEvent, Order, User, Referral, Payment
from typing import Dict, Any, Optional
import json
import uuid

class AnalyticsService:
    @staticmethod
    async def log_event(
        db: AsyncSession,
        session_id: str,
        event_name: str,
        utm_source: Optional[str] = None,
        utm_medium: Optional[str] = None,
        utm_campaign: Optional[str] = None,
        utm_content: Optional[str] = None,
        product_id: Optional[str] = None,
        order_id: Optional[str] = None,
        metadata_dict: Optional[dict] = None
    ) -> AttributionEvent:
        event = AttributionEvent(
            id=str(uuid.uuid4()),
            session_id=session_id,
            event_name=event_name,
            utm_source=utm_source,
            utm_medium=utm_medium,
            utm_campaign=utm_campaign,
            utm_content=utm_content,
            product_id=product_id,
            order_id=order_id,
            metadata_json=json.dumps(metadata_dict) if metadata_dict else None
        )
        db.add(event)
        await db.commit()
        await db.refresh(event)
        return event

    @staticmethod
    async def get_aarrr_metrics(db: AsyncSession) -> Dict[str, Any]:
        """Calcula las Pirate Metrics (AARRR) para el dashboard Lean Startup."""
        
        # --- 1. ACQUISITION (Adquisición) ---
        # Tráfico total único por canal (utm_source)
        acq_query = (
            select(AttributionEvent.utm_source, func.count(func.distinct(AttributionEvent.session_id)))
            .where(AttributionEvent.utm_source != None)
            .group_by(AttributionEvent.utm_source)
        )
        acq_res = await db.execute(acq_query)
        traffic_by_channel = {row[0]: row[1] for row in acq_res.all()}
        
        # Total visitas
        total_visits_res = await db.execute(select(func.count(func.distinct(AttributionEvent.session_id))))
        total_visits = total_visits_res.scalar() or 0

        # --- 2. ACTIVATION (Activación) ---
        # % de usuarios que agregaron al menos un item al carrito (add_to_cart)
        active_visits_res = await db.execute(
            select(func.count(func.distinct(AttributionEvent.session_id)))
            .where(AttributionEvent.event_name == "add_to_cart")
        )
        active_visits = active_visits_res.scalar() or 0
        activation_rate = (active_visits / total_visits * 100.0) if total_visits > 0 else 0.0

        # --- 3. REVENUE (Monetización) ---
        # Ingreso total, AOV y distribución de métodos de pago
        orders_query = select(Order)
        orders_res = await db.execute(orders_query)
        orders = orders_res.scalars().all()
        
        total_revenue = sum(o.total for o in orders)
        total_orders = len(orders)
        aov = (total_revenue / total_orders) if total_orders > 0 else 0.0

        # Distribución de pago: Stripe vs COD
        stripe_res = await db.execute(
            select(func.count(Order.id)).where(Order.payment_method == "stripe")
        )
        cod_res = await db.execute(
            select(func.count(Order.id)).where(Order.payment_method == "cod")
        )
        payment_distribution = {
            "stripe": stripe_res.scalar() or 0,
            "cod": cod_res.scalar() or 0
        }

        # --- 4. RETENTION (Retención) ---
        # % de usuarios que compran más de una vez (recompra)
        rep_query = (
            select(Order.user_id)
            .where(Order.user_id != None)
            .group_by(Order.user_id)
            .having(func.count(Order.id) > 1)
        )
        rep_res = await db.execute(rep_query)
        repeat_buyers = len(rep_res.scalars().all())

        buyers_query = select(func.count(func.distinct(Order.user_id))).where(Order.user_id != None)
        buyers_res = await db.execute(buyers_query)
        total_buyers = buyers_res.scalar() or 0
        
        retention_rate = (repeat_buyers / total_buyers * 100.0) if total_buyers > 0 else 0.0

        # --- 5. REFERRAL (Referidos) ---
        # Loops virales e invitaciones
        referred_buyers_res = await db.execute(
            select(func.count(Referral.id)).where(Referral.reward_status == "earned")
        )
        successful_referrals = referred_buyers_res.scalar() or 0
        
        # Coeficiente viral K-Factor simple
        # K = (Invitaciones enviadas * Tasa de conversión de invitados)
        # Aquí lo simplificamos a compradores referidos sobre compradores totales
        k_factor = (successful_referrals / total_buyers) if total_buyers > 0 else 0.0

        return {
            "acquisition": {
                "total_unique_visitors": total_visits,
                "visitors_by_channel": traffic_by_channel
            },
            "activation": {
                "visitors_adding_to_cart": active_visits,
                "activation_rate_percentage": round(activation_rate, 2)
            },
            "revenue": {
                "total_sales_mxn": float(total_revenue),
                "average_order_value_mxn": float(aov),
                "total_orders": total_orders,
                "payment_distribution": payment_distribution
            },
            "retention": {
                "repeat_buyers": repeat_buyers,
                "retention_rate_percentage": round(retention_rate, 2)
            },
            "referral": {
                "successful_referrals": successful_referrals,
                "k_factor": round(k_factor, 4)
            }
        }
