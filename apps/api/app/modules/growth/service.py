import logging
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.models.models_all import Product, AttributionEvent
import uuid

logger = logging.getLogger("capital_growth")

class GrowthService:
    @staticmethod
    async def auto_publish_product_to_social(
        db: AsyncSession,
        product_id: str,
        platforms: list[str] = ["facebook", "instagram", "tiktok"]
    ) -> bool:
        """
        Auto-publica un producto nuevo o promoción en Facebook, Instagram y TikTok vía Zernio.
        """
        # 1. Obtener producto
        res = await db.execute(select(Product).where(Product.id == product_id))
        product = res.scalars().first()
        if not product:
            logger.error(f"Producto no encontrado para auto-publicación: {product_id}")
            return False

        post_text = f"🛍️ ¡Nuevo lanzamiento en Capital! {product.name}\n\n{product.description or ''}\n\nConsíguelo aquí: https://capital.com/products/{product.slug}"

        if not settings.ZERNIO_API_KEY or "placeholder" in settings.ZERNIO_API_KEY:
            logger.warning(
                f"[SIMULATION] Social auto-post NOT sent to Zernio. Platforms: {platforms}, "
                f"Text: '{post_text}'"
            )
            return True

        url = "https://api.zernio.com/v1/posts"
        headers = {
            "Authorization": f"Bearer {settings.ZERNIO_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "profileId": settings.ZERNIO_PROFILE_ID,
            "platforms": platforms,
            "text": post_text,
            "mediaUrls": [variant.image_url for variant in product.variants if variant.image_url][:2]
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, json=payload, headers=headers, timeout=10.0)
                if response.status_code in [200, 201]:
                    logger.info(f"Social auto-post succeeded for Product {product.name}")
                    return True
                else:
                    logger.error(f"Failed to post via Zernio: {response.status_code} - {response.text}")
                    return False
        except Exception as e:
            logger.error(f"Error publishing to Zernio: {str(e)}")
            return False

    @staticmethod
    async def handle_comment_to_dm_webhook(
        db: AsyncSession,
        payload: dict
    ) -> bool:
        """
        Procesa el webhook de Zernio para comment-to-DM y responde con el link de compra.
        """
        platform = payload.get("platform")      # instagram, facebook
        comment_text = payload.get("comment_text", "").lower()
        sender_id = payload.get("sender_id")    # ID del usuario en la red social
        post_id = payload.get("post_id")
        product_slug = payload.get("product_slug") # Zernio nos indica a qué producto refiere el post

        # Validar palabras clave de intención de compra
        intent_keywords = ["precio", "lo quiero", "info", "cuanto", "cuánto", "precio?", "me interesa"]
        has_intent = any(keyword in comment_text for keyword in intent_keywords)

        if not has_intent:
            return False

        # Generar URL de compra con UTMs para atribución (Growth Hacking)
        checkout_url = f"https://capital.com/products/{product_slug}?utm_source=zernio_automation&utm_medium={platform}_comment&utm_campaign=comment_to_dm"

        # Registrar el intento en AttributionEvent
        import json
        event = AttributionEvent(
            id=str(uuid.uuid4()),
            session_id=f"social_dm_{sender_id}",
            event_name="comment_to_dm_click",
            utm_source="zernio_automation",
            utm_medium=f"{platform}_comment",
            utm_campaign="comment_to_dm",
            metadata_json=json.dumps({"post_id": post_id, "platform": platform, "comment": comment_text})
        )
        db.add(event)
        await db.commit()

        # Enviar DM de respuesta vía Zernio
        response_text = f"¡Hola! Te hemos enviado la información por mensaje privado. Puedes comprarlo directamente aquí: {checkout_url}"

        if not settings.ZERNIO_API_KEY or "placeholder" in settings.ZERNIO_API_KEY:
            logger.warning(
                f"[SIMULATION] Comment-to-DM Response NOT sent. Platform: {platform}, "
                f"SenderID: {sender_id}, Text: '{response_text}'"
            )
            return True

        # Endpoint de envío de mensajes en Zernio
        url = f"https://api.zernio.com/v1/messages"
        headers = {
            "Authorization": f"Bearer {settings.ZERNIO_API_KEY}",
            "Content-Type": "application/json"
        }
        message_payload = {
            "profileId": settings.ZERNIO_PROFILE_ID,
            "recipientId": sender_id,
            "platform": platform,
            "text": response_text
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, json=message_payload, headers=headers, timeout=10.0)
                return response.status_code in [200, 201]
        except Exception as e:
            logger.error(f"Error calling Zernio message API: {str(e)}")
            return False
