import logging
import uuid as uuid_lib

from fastapi import APIRouter, Depends, HTTPException, Request, status, Header
from typing import Optional
from supabase import AsyncClient

from app.core.database import get_db_anon
from app.core.rate_limit import limiter
from app.schemas.schemas_all import CartResponse, CartItemCreate, CartItemUpdate, CartItemResponse
from app.modules.cart.service import CartService
from app.modules.catalog.service import CatalogService

router = APIRouter(prefix="/cart", tags=["Cart"])

logger = logging.getLogger("capital_cart_router")


def _validate_session_id(x_session_id: Optional[str]) -> str:
    """
    Valida que X-Session-ID exista y tenga formato UUID.
    """
    if not x_session_id:
        raise HTTPException(
            status_code=400,
            detail="Se requiere el header X-Session-ID para identificar el carrito de invitado"
        )
    try:
        uuid_lib.UUID(x_session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="X-Session-ID inválido")
    return x_session_id


@router.get("", response_model=CartResponse)
@limiter.limit("60/minute")
async def get_my_cart(
    request: Request,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
    db: AsyncClient = Depends(get_db_anon)
):
    x_session_id = _validate_session_id(x_session_id)
    try:
        return await CartService.get_cart(db, session_id=x_session_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Error inesperado en get_my_cart: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error interno del servidor")


@router.post("/items", response_model=CartItemResponse)
@limiter.limit("20/minute")
async def add_item(
    request: Request,
    item_in: CartItemCreate,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
    db: AsyncClient = Depends(get_db_anon)
):
    x_session_id = _validate_session_id(x_session_id)

    try:
        import asyncio
        cart, variant = await asyncio.gather(
            CartService.get_cart(db, session_id=x_session_id),
            CatalogService.get_variant_by_id(db, item_in.product_variant_id),
        )

        cart_item = await CartService.add_item_to_cart(db, cart, item_in, variant=variant)

        if hasattr(cart_item, "dict"):
            item_data = cart_item.dict()
        elif hasattr(cart_item, "__dict__"):
            item_data = dict(cart_item.__dict__)
        else:
            item_data = dict(cart_item)

        # NOTA: Se eliminó el código que renombraba 'product_variants' a 'variant'.
        # Ahora el objeto item_data conserva "product_variants", lo cual empata
        # perfectamente con tu nuevo CartItemResponse.
        
        return item_data

    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Error inesperado en add_item: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error interno del servidor")


@router.put("/items/{item_id}", response_model=CartItemResponse)
@limiter.limit("30/minute")
async def update_item(
    request: Request,
    item_id: str,
    item_in: CartItemUpdate,
    db: AsyncClient = Depends(get_db_anon)
):
    try:
        uuid_lib.UUID(item_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="item_id inválido")

    try:
        return await CartService.update_cart_item(db, item_id, item_in)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Error inesperado en update_item: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error interno del servidor")


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
@limiter.limit("30/minute")
async def remove_item(
    request: Request,
    item_id: str,
    db: AsyncClient = Depends(get_db_anon)
):
    try:
        uuid_lib.UUID(item_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="item_id inválido")

    try:
        success = await CartService.remove_item_from_cart(db, item_id)
        if not success:
            raise HTTPException(status_code=404, detail="Item no encontrado")
        return None
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Error inesperado en remove_item: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error interno del servidor")