from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import  get_db_anon # Ajusta según tu importación de sesión de BD
from app.schemas.schemas_all import NaturalSearchRequest, NaturalSearchResponse, ParsedFiltersResponse
from app.modules.search.service import NaturalLanguageSearchService

router = APIRouter(prefix="/catalog/nlp-search", tags=["Natural Language Search"])

@router.post("/", response_model=NaturalSearchResponse)
async def nlp_search_products(
    payload: NaturalSearchRequest,
    db: AsyncSession = Depends(get_db_anon)
):
    parsed_filters, products = await NaturalLanguageSearchService.search_products(db, payload.query)
    
    return NaturalSearchResponse(
        filters_applied=ParsedFiltersResponse(**parsed_filters),
        products=products
    )