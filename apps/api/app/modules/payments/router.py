from fastapi import APIRouter, Depends, HTTPException, Request, status
from typing import Optional
from supabase import AsyncClient
from app.core.database import get_db_service
from app.core.config import settings
from app.modules.payments.service import PaymentService
import stripe
import logging
import json

router = APIRouter(prefix="/payments", tags=["Payments"])

logger = logging.getLogger("capital_payments_router")

@router.post("/stripe/create-intent/{order_id}")
async def create_stripe_intent(order_id: str, db: AsyncClient = Depends(get_db_service)):
    try:
        return await PaymentService.create_stripe_intent(db, order_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/webhooks/stripe")
async def stripe_webhook(request: Request, db: AsyncClient = Depends(get_db_service)):
    """Webhook receptor de eventos de pago de Stripe."""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    # 1. Si no hay firma o son credenciales simuladas
    if not sig_header or not settings.STRIPE_WEBHOOK_SECRET or "placeholder" in settings.STRIPE_WEBHOOK_SECRET:
        # Modo de pruebas locales sin firmas reales
        logger.warning("Recibido webhook de Stripe sin firma válida o con secrets de pruebas.")
        try:
            event = json_decode(payload)
            event_type = event.get("type")
            data_object = event.get("data", {}).get("object", {})
            
            if event_type == "payment_intent.succeeded":
                intent_id = data_object.get("id")
                await PaymentService.confirm_order_payment(db, intent_id, json_encode(event))
            return {"status": "success", "note": "simulated"}
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error en datos de webhook simulado: {str(e)}")

    # 2. Firma real de Stripe
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Payload inválido")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Firma de webhook inválida")

    # 3. Procesar el evento
    try:
        event_type = event.get("type")
        if event_type == "payment_intent.succeeded":
            intent = event.get("data", {}).get("object", {})
            intent_id = intent.get("id")
            await PaymentService.confirm_order_payment(db, intent_id, json_encode(event))
        elif event_type == "payment_intent.payment_failed":
            intent = event.get("data", {}).get("object", {})
            logger.warning(f"Payment failed for intent: {intent.get('id')}")

        return {"status": "success"}
    except Exception as e:
        logger.error(f"Error procesando evento de webhook: {str(e)}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

def json_decode(payload: bytes) -> dict:
    return json.loads(payload.decode("utf-8"))

def json_encode(data: dict) -> str:
    return json.dumps(data)