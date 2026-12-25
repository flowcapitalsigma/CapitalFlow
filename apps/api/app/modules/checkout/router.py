from fastapi import APIRouter, Depends, Header, HTTPException, status
from typing import Optional
from supabase import AsyncClient
from app.core.database import get_db_service
from app.schemas.schemas_all import CheckoutQuoteRequest, CheckoutQuoteResponse, CheckoutCompleteRequest, OrderResponse
from app.modules.checkout.service import CheckoutService
from app.modules.cart.service import CartService

router = APIRouter(prefix="/checkout", tags=["Checkout & Orders"])

@router.post("/quote", response_model=CheckoutQuoteResponse)
async def get_checkout_quote(
    quote_in: CheckoutQuoteRequest,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
    db: AsyncClient = Depends(get_db_service)
):
    # Intentar obtener el carrito activo para el session_id
    if not x_session_id:
        raise HTTPException(status_code=400, detail="Se requiere el header X-Session-ID")
        
    cart = await CartService.get_cart(db, session_id=x_session_id)
    if not cart.get("items"):
        raise HTTPException(status_code=400, detail="El carrito está vacío")
        
    try:
        return await CheckoutService.calculate_quote(db, cart, quote_in)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/complete", response_model=OrderResponse)
async def complete_checkout(
    complete_in: CheckoutCompleteRequest,
    x_session_id: Optional[str] = Header(None, alias="X-Session-ID"),
    db: AsyncClient = Depends(get_db_service)
):
    # Si viene el header session_id, se usa para invitados
    if not complete_in.session_id and x_session_id:
        complete_in.session_id = x_session_id
        
    if not complete_in.session_id:
        raise HTTPException(
            status_code=400,
            detail="Se requiere session_id o X-Session-ID para completar la compra"
        )
        
    try:
        order = await CheckoutService.complete_checkout(db, user_id=None, complete_in=complete_in)
        return order
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))