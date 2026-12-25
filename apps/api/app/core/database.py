from typing import Optional, AsyncGenerator
from supabase import acreate_client, AsyncClient
from app.core.config import settings

_supabase_anon: Optional[AsyncClient] = None
_supabase_service: Optional[AsyncClient] = None


async def get_supabase_anon() -> AsyncClient:
    """Cliente público (con RLS activo) — ideal para endpoints públicos o de solo lectura."""
    global _supabase_anon
    if _supabase_anon is None:
        _supabase_anon = await acreate_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    return _supabase_anon


async def get_supabase_service() -> AsyncClient:
    """Cliente privilegiado (salta RLS) — usar solo en el servidor para tareas administrativas."""
    global _supabase_service
    if _supabase_service is None:
        _supabase_service = await acreate_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
    return _supabase_service


# Dependencias para inyectar en tus rutas de FastAPI (Depends)
async def get_db_anon() -> AsyncGenerator[AsyncClient, None]:
    client = await get_supabase_anon()
    yield client


async def get_db_service() -> AsyncGenerator[AsyncClient, None]:
    client = await get_supabase_service()
    yield client