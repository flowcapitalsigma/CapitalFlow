from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List, Optional
from supabase import AsyncClient
from app.core.database import get_db_anon
from app.schemas.schemas_all import ProductResponse, ProductDetailResponse, CategoryResponse
from app.modules.catalog.service import CatalogService

router = APIRouter(prefix="/catalog", tags=["Catalog"])


@router.get("/categories", response_model=List[CategoryResponse])
async def get_categories(db: AsyncClient = Depends(get_db_anon)):
    try:
        return await CatalogService.get_categories(db)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/categories/{slug}", response_model=CategoryResponse)
async def get_category_by_slug(slug: str, db: AsyncClient = Depends(get_db_anon)):
    try:
        category = await CatalogService.get_category_by_slug(db, slug)
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Categoría no encontrada"
            )
        return category
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/products", response_model=List[ProductResponse])
async def get_products(
    category_slug: Optional[str] = None,
    featured: Optional[bool] = Query(None),
    limit: int = 20,
    offset: int = 0,
    db: AsyncClient = Depends(get_db_anon)
):
    try:
        return await CatalogService.get_products(
            db, category_slug=category_slug, featured=featured, limit=limit, offset=offset
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))




@router.get("/products/{slug}", response_model=ProductDetailResponse)
async def get_product_detail(slug: str, db: AsyncClient = Depends(get_db_anon)):
    try:
        product = await CatalogService.get_product_by_slug(db, slug)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Producto no encontrado"
            )
        return product
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))