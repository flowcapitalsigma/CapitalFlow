from pydantic import BaseModel, ConfigDict, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from enum import Enum

# --- ENUMS ---
class UserRole(str, Enum):
    customer = "customer"
    admin = "admin"
    support = "support"

class OrderStatus(str, Enum):
    pending = "pending"
    paid = "paid"
    processing = "processing"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"
    returned = "returned"

class PaymentMethod(str, Enum):
    stripe = "stripe"
    cod = "cod"

class PaymentStatus(str, Enum):
    pending = "pending"
    authorized = "authorized"
    paid = "paid"
    failed = "failed"
    refunded = "refunded"

class ShipmentStatus(str, Enum):
    created = "created"
    picked_up = "picked_up"
    in_transit = "in_transit"
    delivered = "delivered"
    failed = "failed"
    returned = "returned"

class DeliveryType(str, Enum):
    local_cdmx = "local_cdmx"
    national_carrier = "national_carrier"

class NotifChannel(str, Enum):
    email = "email"
    whatsapp = "whatsapp"

class NotifType(str, Enum):
    order_confirmation = "order_confirmation"
    shipping_update = "shipping_update"
    cart_abandoned = "cart_abandoned"
    welcome = "welcome"
    marketing = "marketing"


# --- MODELOS PYDANTIC ---

class Address(BaseModel):
    id: Optional[str] = None
    user_id: Optional[str] = None
    full_name: Optional[str] = None  # PII (Manejar encriptación en Service)
    phone: Optional[str] = None      # PII (Manejar encriptación en Service)
    country: str = "Mexico"
    state: Optional[str] = None
    city: Optional[str] = None
    zone: Optional[str] = None
    address_line: Optional[str] = None # PII (Manejar encriptación en Service)
    reference: Optional[str] = None    # PII (Manejar encriptación en Service)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_cdmx: bool = False
    is_default: bool = False
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class User(BaseModel):
    id: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None      # PII (Manejar encriptación en Service)
    password_hash: Optional[str] = None
    full_name: Optional[str] = None  # PII (Manejar encriptación en Service)
    role: UserRole = UserRole.customer
    whatsapp_opt_in: bool = False
    email_opt_in: bool = False
    referral_code: Optional[str] = None
    referred_by_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    # Relaciones simuladas para respuestas anidadas
    addresses: Optional[List[Address]] = None

    model_config = ConfigDict(from_attributes=True)


class LocalDeliveryRate(BaseModel):
    id: Optional[str] = None
    pickup_location_id: Optional[str] = None
    min_km: float
    max_km: float
    price: float
    active: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class PickupLocation(BaseModel):
    id: Optional[str] = None
    name: str
    address: str
    latitude: float
    longitude: float
    is_default: bool = False
    active: bool = True
    rates: Optional[List[LocalDeliveryRate]] = None

    model_config = ConfigDict(from_attributes=True)


class Category(BaseModel):
    id: Optional[str] = None
    name: str
    slug: str
    parent_id: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ProductVariant(BaseModel):
    id: Optional[str] = None
    product_id: Optional[str] = None
    sku: str
    size: Optional[str] = None
    color: Optional[str] = None
    price_override: Optional[float] = None
    stock_quantity: int = 0
    low_stock_threshold: int = 5
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class ProductReview(BaseModel):
    id: Optional[str] = None
    product_id: Optional[str] = None
    user_id: Optional[str] = None
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None
    verified_purchase: bool = False
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class Product(BaseModel):
    id: Optional[str] = None
    name: str
    slug: str
    description: Optional[str] = None
    base_price: float
    compare_at_price: Optional[float] = None
    status: str = "draft"
    featured: bool = False
    meta_catalog_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    categories: Optional[List[Category]] = None
    variants: Optional[List[ProductVariant]] = None
    reviews: Optional[List[ProductReview]] = None

    model_config = ConfigDict(from_attributes=True)


class CartItem(BaseModel):
    id: Optional[str] = None
    cart_id: Optional[str] = None
    product_variant_id: Optional[str] = None
    quantity: int = 1
    unit_price: float
    
    variant: Optional[ProductVariant] = None

    model_config = ConfigDict(from_attributes=True)


class Cart(BaseModel):
    id: Optional[str] = None
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    status: str = "active"
    abandoned_notified_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    items: Optional[List[CartItem]] = None

    model_config = ConfigDict(from_attributes=True)


class Coupon(BaseModel):
    id: Optional[str] = None
    code: str
    type: str
    value: float
    min_order_amount: Optional[float] = None
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    usage_limit: Optional[int] = None
    usage_count: int = 0
    is_referral_reward: bool = False

    model_config = ConfigDict(from_attributes=True)


class OrderItem(BaseModel):
    id: Optional[str] = None
    order_id: Optional[str] = None
    product_variant_id: Optional[str] = None
    product_name_snapshot: str
    quantity: int
    unit_price: float
    total_price: float

    variant: Optional[ProductVariant] = None

    model_config = ConfigDict(from_attributes=True)


class Payment(BaseModel):
    id: Optional[str] = None
    order_id: Optional[str] = None
    provider: str
    provider_payment_id: Optional[str] = None
    status: PaymentStatus = PaymentStatus.pending
    amount: float
    paid_at: Optional[datetime] = None
    raw_response: Optional[str] = None  # Almacenado como JSON string

    model_config = ConfigDict(from_attributes=True)


class Shipment(BaseModel):
    id: Optional[str] = None
    order_id: Optional[str] = None
    delivery_type: DeliveryType = DeliveryType.local_cdmx
    provider: str = "self"
    carrier_name: Optional[str] = None
    pickup_location_id: Optional[str] = None
    distance_km: Optional[float] = None
    tracking_number: Optional[str] = None
    status: ShipmentStatus = ShipmentStatus.created
    cod_amount_to_collect: Optional[float] = None
    cod_collected: bool = False
    estimated_delivery_date: Optional[date] = None
    raw_response: Optional[str] = None

    pickup_location: Optional[PickupLocation] = None

    model_config = ConfigDict(from_attributes=True)


class OrderStatusHistory(BaseModel):
    id: Optional[str] = None
    order_id: Optional[str] = None
    status: str
    changed_by: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class Order(BaseModel):
    id: Optional[str] = None
    order_number: str
    user_id: Optional[str] = None
    status: OrderStatus = OrderStatus.pending
    payment_method: str
    subtotal: float
    discount_total: float = 0
    shipping_cost: float = 0
    total: float
    currency: str = "MXN"
    shipping_address_id: Optional[str] = None
    billing_address_id: Optional[str] = None
    
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    utm_content: Optional[str] = None
    referral_code_used: Optional[str] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    items: Optional[List[OrderItem]] = None
    payment: Optional[Payment] = None
    shipment: Optional[Shipment] = None
    history: Optional[List[OrderStatusHistory]] = None
    coupons: Optional[List[Coupon]] = None
    shipping_address: Optional[Address] = None
    billing_address: Optional[Address] = None

    model_config = ConfigDict(from_attributes=True)


class Referral(BaseModel):
    id: Optional[str] = None
    referrer_user_id: Optional[str] = None
    referred_user_id: Optional[str] = None
    referred_order_id: Optional[str] = None
    reward_status: str = "pending"
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class NotificationLog(BaseModel):
    id: Optional[str] = None
    order_id: Optional[str] = None
    user_id: Optional[str] = None
    channel: NotifChannel
    type: NotifType
    status: str = "queued"
    provider_message_id: Optional[str] = None
    sent_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AttributionEvent(BaseModel):
    id: Optional[str] = None
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    event_name: str
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None
    utm_content: Optional[str] = None
    product_id: Optional[str] = None
    order_id: Optional[str] = None
    metadata_json: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)