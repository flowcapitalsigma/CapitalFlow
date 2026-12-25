from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import List, Optional, Dict, Any, Union
from datetime import datetime, date
from enum import Enum

# --- AUTH / USER ---
class UserRole(str, Enum):
    customer = "customer"
    admin = "admin"
    support = "support"

class User(BaseModel):
    id: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None      
    password_hash: Optional[str] = None
    full_name: Optional[str] = None  
    role: UserRole = UserRole.customer
    whatsapp_opt_in: bool = False
    email_opt_in: bool = False
    referral_code: Optional[str] = None
    referred_by_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class UserBase(BaseModel):
    email: EmailStr




class UserCreate(UserBase):
    password: str
    full_name: str
    phone: str
    whatsapp_opt_in: bool = False
    email_opt_in: bool = False
    referred_by_code: Optional[str] = None

class UserLogin(BaseModel):
    username: str # Usado por OAuth2PasswordRequestForm
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    phone: Optional[str] = None
    role: str
    whatsapp_opt_in: bool
    email_opt_in: bool
    referral_code: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[str] = None

# --- ADDRESS ---
class AddressBase(BaseModel):
    full_name: str
    phone: str
    country: str = "Mexico"
    state: str
    city: str
    zone: str
    address_line: str
    reference: Optional[str] = None
    is_default: bool = False

class AddressCreate(AddressBase):
    pass

class AddressResponse(AddressBase):
    id: str
    user_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_cdmx: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- ARCO RIGHTS (LFPDPPP) ---
class ArcoRectify(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address_line: Optional[str] = None
    reference: Optional[str] = None

class ArcoOptOut(BaseModel):
    whatsapp_opt_in: bool
    email_opt_in: bool

class ArcoDataResponse(BaseModel):
    user: UserResponse
    addresses: List[AddressResponse]
    orders_count: int
    marketing_consent: dict

# --- CATALOG / PRODUCT ---
class CategoryResponse(BaseModel):
    id: str
    name: str
    slug: str
    parent_id: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class ProductVariantResponse(BaseModel):
    id: str
    sku: str
    size: Optional[str] = None
    color: Optional[str] = None
    price_override: Optional[float] = None
    stock_quantity: int
    low_stock_threshold: int
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class ProductResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: Optional[str] = None
    base_price: float
    compare_at_price: Optional[float] = None # Para anclaje de precios (neuromarketing)
    status: str
    featured: bool
    created_at: Union[datetime, str]

    model_config = ConfigDict(from_attributes=True)

class ProductDetailResponse(ProductResponse):
    categories: List[CategoryResponse]
    variants: List[ProductVariantResponse] = Field(..., validation_alias="product_variants")

    model_config = ConfigDict(from_attributes=True)

# --- CART ---
class CartItemCreate(BaseModel):
    product_variant_id: str
    quantity: int = Field(gt=0, default=1)

class CartItemUpdate(BaseModel):
    quantity: int = Field(gt=0)

class CartItemResponse(BaseModel):
    id: str
    product_variant_id: str
    quantity: int
    unit_price: float
    product_variants: ProductVariantResponse

    model_config = ConfigDict(from_attributes=True)

class CartResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    status: str
    cart_items: List[CartItemResponse]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- COUPONS / PROMOTIONS ---
class CouponResponse(BaseModel):
    id: str
    code: str
    type: str
    value: float
    min_order_amount: Optional[float] = None
    expires_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class CouponValidate(BaseModel):
    code: str

# --- CHECKOUT / ORDERS ---
class CheckoutQuoteRequest(BaseModel):
    address: AddressBase
    coupon_code: Optional[str] = None

class ShippingOption(BaseModel):
    provider: str = "self" # Solo CDMX reparto propio
    carrier_name: str = "Reparto Local Capital"
    price: float
    delivery_time: str = "1-2 días hábiles (CDMX)"
    distance_km: Optional[float] = None

class CheckoutQuoteResponse(BaseModel):
    subtotal: float
    discount_total: float
    shipping_options: List[ShippingOption]
    total: float

class CheckoutCompleteRequest(BaseModel):
    session_id: Optional[str] = None  # Para invitados
    shipping_address_id: str
    billing_address_id: Optional[str] = None
    payment_method: str  # "stripe" o "cod"
    coupon_code: Optional[str] = None
    
    # Atribución Growth Hacking
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    utm_content: Optional[str] = None
    referral_code: Optional[str] = None
    notes: Optional[str] = None

class OrderItemResponse(BaseModel):
    id: str
    product_variant_id: str
    product_name_snapshot: str
    quantity: int
    unit_price: float
    total_price: float

    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    id: str
    order_number: str
    status: str
    payment_method: str
    subtotal: float
    discount_total: float
    shipping_cost: float
    total: float
    currency: str
    shipping_address_id: str
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)

# --- ADMIN / CONFIG RATES ---
class PickupLocationCreate(BaseModel):
    name: str
    address: str
    latitude: float
    longitude: float
    is_default: bool = False

class PickupLocationResponse(PickupLocationCreate):
    id: str
    active: bool

    model_config = ConfigDict(from_attributes=True)

class LocalDeliveryRateCreate(BaseModel):
    pickup_location_id: str
    min_km: float
    max_km: float
    price: float

class LocalDeliveryRateResponse(LocalDeliveryRateCreate):
    id: str
    active: bool

    model_config = ConfigDict(from_attributes=True)

class AARRRMetricsResponse(BaseModel):
    acquisition: dict
    activation: dict
    revenue: dict
    retention: dict
    referral: dict

class NaturalSearchRequest(BaseModel):
    query: str = Field(..., description="Texto ingresado por el usuario en lenguaje natural")

class ParsedFiltersResponse(BaseModel):
    query_text: Optional[str] = None
    category_slug: Optional[str] = None
    color: Optional[str] = None
    size: Optional[str] = None
    gender: Optional[str] = None
    max_price: Optional[float] = None

class NaturalSearchResponse(BaseModel):
    filters_applied: ParsedFiltersResponse
    products: List[ProductDetailResponse]