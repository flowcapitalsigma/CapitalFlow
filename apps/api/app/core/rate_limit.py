"""
app/core/rate_limit.py

Limitador de tasa a nivel de aplicación. Mitiga bots, scraping agresivo,
fuerza bruta y ráfagas de peticiones concurrentes contra endpoints
sensibles (carrito, checkout, pagos).

Cumple con:
- ISO 27001 A.13.1 (Gestión de seguridad de redes)
- ISO 27001 A.12.2 (Protección contra código malicioso / abuso automatizado)

Requiere: pip install slowapi redis
"""
from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import settings


def _rate_limit_key(request: Request) -> str:
    """
    Combina IP + X-Session-ID cuando existe. Limitar solo por IP es
    insuficiente detrás de NAT/proxies corporativos (muchos usuarios
    legítimos comparten IP) y un bot simple puede rotar el header de
    sesión para evadir un límite basado solo en IP; combinar ambas
    señales sube el costo de evasión sin penalizar tráfico legítimo.
    """
    ip = get_remote_address(request)
    session_id = request.headers.get("X-Session-ID", "")
    return f"{ip}:{session_id}" if session_id else ip


# storage_uri debe apuntar a Redis en producción (no memoria local) para
# que el límite sea consistente entre réplicas/instancias del servicio.
limiter = Limiter(
    key_func=_rate_limit_key,
    storage_uri=settings.REDIS_URL,
    default_limits=["200/minute"],  # límite global de resguardo
)