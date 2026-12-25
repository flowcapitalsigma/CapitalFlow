import logging
import httpx
from typing import Optional, List, Dict, Any
from app.core.config import settings

logger = logging.getLogger("capital_notifications")

class NotificationService:
    @staticmethod
    async def send_whatsapp_notification(
        phone: str,
        template_name: str,
        parameters: List[str]
    ) -> bool:
        """
        Envía un mensaje de plantilla por WhatsApp utilizando la API de Zernio.
        """
        if not settings.ZERNIO_API_KEY or "placeholder" in settings.ZERNIO_API_KEY:
            logger.warning(
                f"[SIMULATION] WhatsApp message NOT sent. Phone: {phone}, "
                f"Template: {template_name}, Params: {parameters}"
            )
            return True

        url = "https://api.zernio.com/v1/broadcasts" # Endpoint base de la WABA de Zernio
        headers = {
            "Authorization": f"Bearer {settings.ZERNIO_API_KEY}",
            "Content-Type": "application/json"
        }
        
        # Estructurar payload para la API de Zernio
        payload = {
            "profileId": settings.ZERNIO_PROFILE_ID,
            "accountId": settings.ZERNIO_WHATSAPP_ACCOUNT_ID,
            "to": phone,
            "template": template_name,
            "parameters": parameters
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, json=payload, headers=headers, timeout=10.0)
                if response.status_code in [200, 201]:
                    logger.info(f"WhatsApp notification sent successfully via Zernio to {phone}")
                    return True
                else:
                    logger.error(
                        f"Failed to send WhatsApp via Zernio: {response.status_code} - {response.text}"
                    )
                    return False
        except Exception as e:
            logger.error(f"Error calling Zernio API: {str(e)}")
            return False

    @staticmethod
    async def send_email_notification(
        email: str,
        subject: str,
        html_content: str
    ) -> bool:
        """
        Envía un correo electrónico transaccional utilizando la API de Resend.
        """
        if not settings.RESEND_API_KEY or "placeholder" in settings.RESEND_API_KEY:
            logger.warning(
                f"[SIMULATION] Email NOT sent. To: {email}, "
                f"Subject: {subject}"
            )
            return True

        url = "https://api.resend.com/emails"
        headers = {
            "Authorization": f"Bearer {settings.RESEND_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "from": settings.EMAIL_FROM,
            "to": [email],
            "subject": subject,
            "html": html_content
        }

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, json=payload, headers=headers, timeout=10.0)
                if response.status_code in [200, 201]:
                    logger.info(f"Email sent successfully via Resend to {email}")
                    return True
                else:
                    logger.error(
                        f"Failed to send email via Resend: {response.status_code} - {response.text}"
                    )
                    return False
        except Exception as e:
            logger.error(f"Error calling Resend API: {str(e)}")
            return False
