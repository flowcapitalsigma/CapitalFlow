from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.core.config import settings

# Importar routers
from app.modules.users.router import router as users_router
from app.modules.catalog.router import router as catalog_router
from app.modules.cart.router import router as cart_router
from app.modules.promotions.router import router as promotions_router
from app.modules.checkout.router import router as checkout_router
from app.modules.payments.router import router as payments_router
from app.modules.shipping.router import router as shipping_router
from app.modules.growth.router import router as growth_router
from app.modules.analytics.router import router as analytics_router
from app.modules.admin.router import router as admin_router
from app.modules.search.router import router as nlp_search_router
from app.core.rate_limit import limiter



app = FastAPI(
    title="Capital E-commerce API",
    description="Backend robusto, seguro y optimizado para la tienda online Capital.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request, exc):
    return JSONResponse(
        status_code=429,
        content={"detail": "Demasiadas peticiones. Intenta de nuevo en unos segundos."},
    )

@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
    return response

# Configuración de CORS seguro (ISO 27001)
origins = [
    "http://localhost:3000",   # Next.js local development
    "http://localhost:4000",   # Backend local docs/dev
    "https://capital.com",      # Producción
    "https://admin.capital.com" # Dashboard de administración
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Manejo global de excepciones para prevenir fugas de información interna (ISO 27001)
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Loguear el error completo internamente en producción
    import logging
    logging.getLogger("capital_global").error(f"Excepción no controlada: {str(exc)}", exc_info=True)

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Ha ocurrido un error interno en el servidor. El evento ha sido reportado."}
    )

# Registrar Routers
app.include_router(users_router)
app.include_router(catalog_router)
app.include_router(cart_router)
app.include_router(promotions_router)
app.include_router(checkout_router)
app.include_router(payments_router)
app.include_router(shipping_router)
app.include_router(growth_router)
app.include_router(analytics_router)
app.include_router(admin_router)
app.include_router(nlp_search_router)


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "service": "Capital E-commerce API",
        "documentation": "/docs"
    }