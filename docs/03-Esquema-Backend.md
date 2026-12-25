# Esquema de Backend — Modelo de Datos y API
## Capital — E-commerce de Ropa Online

**Versión:** 1.1 (actualizado — Supabase, sin SQLAlchemy)
**Base de datos:** PostgreSQL vía **Supabase** (SDK oficial `supabase-py`, AsyncClient)
**Documento relacionado:** PRD, TRD, Plan de Implementación, Frontend Next.js

> **Nota de versión:** la v1.0 de este documento describía una arquitectura SQLAlchemy + Alembic + Celery que ya no existe en el código. Esta versión documenta la estructura **real** de `apps/api` tal como está funcionando hoy.

---

## 1. Estructura del Backend (real, `apps/api`)

```
apps/api/
├── main.py                       # instancia FastAPI, registro de routers, middlewares
├── seed.py                       # carga de datos semilla vía SDK de Supabase
├── docs/
│   └── supabase_schema.sql        # DDL de referencia para crear las tablas en Supabase
├── app/
│   ├── core/
│   │   ├── config.py               # Settings (Pydantic Settings) — SUPABASE_URL,
│   │   │                            SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
│   │   │                            JWT_SECRET_KEY, ENCRYPTION_KEY, etc. (sin defaults
│   │   │                            para secretos — fallan explícito si faltan)
│   │   ├── database.py             # clientes Supabase (anon / service_role) +
│   │   │                            dependencias get_db_anon / get_db_service
│   │   └── security.py             # JWT (python-jose) + hashing (passlib/bcrypt)
│   ├── schemas/
│   │   └── schemas_all.py          # TODOS los schemas Pydantic (request/response)
│   └── modules/
│       ├── catalog/                # productos, categorías, variantes — lectura pública (anon)
│       │   ├── router.py
│       │   └── service.py
│       ├── cart/                   # carrito invitado (X-Session-ID) — service_role
│       │   ├── router.py
│       │   └── service.py
│       ├── checkout/               # orquesta cupón + envío + creación de orden — service_role
│       │   ├── router.py
│       │   └── service.py
│       ├── payments/               # Stripe: create-intent + webhook — service_role
│       │   ├── router.py
│       │   └── service.py
│       ├── shipping/               # tarifas locales CDMX (Google Maps + Haversine fallback)
│       │   ├── router.py
│       │   └── service.py
│       ├── promotions/             # validación de cupones + referidos
│       │   ├── router.py
│       │   └── service.py
│       ├── users/                  # auth (JWT propio), direcciones, derechos ARCO
│       │   ├── router.py            # también expone get_current_user / get_current_admin
│       │   └── service.py            # cifrado Fernet de PII aquí
│       ├── notifications/          # email (Resend) y WhatsApp (Zernio) — con modo simulación
│       │   └── service.py
│       ├── analytics/              # eventos + dashboard AARRR (agregación en Python)
│       │   ├── router.py
│       │   └── service.py
│       ├── admin/                  # listado de órdenes + conciliación COD
│       │   ├── router.py
│       │   └── service.py
│       └── growth/                 # ⚠️ router stub — referidos/auto-publicación pendientes
│           └── router.py
└── requirements.txt / pyproject.toml
```

**Lo que YA NO existe** (removido al migrar de SQLAlchemy a Supabase): `app/models/models_all.py` (modelos ORM), `alembic/` (migraciones), `workers/` (Celery — nunca se llegó a implementar), `app/core/database.py` con `engine`/`Base` de SQLAlchemy.

**Patrón de acceso a datos**: cada `service.py` recibe un cliente `AsyncClient` de Supabase como parámetro (`db`) y opera con la sintaxis de PostgREST (`db.table("productos").select("*").eq(...)`). Los routers deciden **qué cliente inyectar**:
- `Depends(get_db_anon)` → catálogo (lecturas públicas, respeta RLS)
- `Depends(get_db_service)` → todo lo demás (usuarios, carrito, checkout, pagos, admin — RLS omitido, control de acceso vía JWT propio + `get_current_admin`)

---

## 2. Diagrama Entidad-Relación (resumen textual)

```
users ─┬─< addresses
        ├─< carts ─< cart_items >─ product_variants
        ├─< orders ─< order_items >─ product_variants
        ├─< orders >─ addresses (shipping/billing)
        ├─< referrals (as referrer)
        └─< notifications_log

products ─< product_variants
products >─ categories (N:M vía product_categories)
products ─< product_reviews ─ users        ⚠️ tabla existe, sin router todavía

orders ─1:1─ payments
orders ─1:1─ shipments
orders ─< order_status_history

coupons ─< order_coupons >─ orders

attribution_events (UTMs, eventos AARRR) ─> orders (al convertir, vía order_id)

pickup_locations ─< local_delivery_rates (tarifas por rango de km, editable vía /shipping/rates)
shipments >─ pickup_locations (solo si delivery_type = 'local_cdmx' — hoy es el único tipo soportado)
```

**Nota sobre envíos (estado real)**: el campo `delivery_type` en `shipments` contempla `'local_cdmx'` y `'national_carrier'`, pero **el código de `CheckoutService` hoy solo implementa la ruta `local_cdmx`** — si la dirección no es CDMX, el checkout rechaza la orden con un error explícito. `national_carrier` (enviatodo.com) está en el esquema pero sin lógica de negocio detrás (ver TRD §4.2 y Frontend Next.js §8, gap #4).

---

## 3. Tablas — DDL de referencia

El DDL completo y ejecutable vive en **`apps/api/docs/supabase_schema.sql`** (se pega directo en el SQL Editor de Supabase). Ese archivo es la fuente de verdad — reemplaza al bloque SQL que tenía la v1.0 de este documento, con dos diferencias importantes respecto a la versión anterior:

1. **IDs como `text`, no `uuid` nativo de Postgres.** Los servicios de FastAPI generan el `id` en la aplicación con `str(uuid.uuid4())` antes de insertar, así que las columnas `id` son `text primary key` (no `uuid default uuid_generate_v4()`). Esto es intencional: mantiene consistencia con cómo `seed.py` y todos los `service.py` ya insertan datos.
2. **Sin tipos `ENUM` de Postgres.** Campos como `status`, `role`, `type` de cupón, etc. son `text` con la validación de valores permitidos ocurriendo en la capa de Pydantic (`schemas_all.py`), no en la base de datos. Simplifica cambios futuros de valores permitidos sin necesitar `ALTER TYPE`.
3. **Campos PII como `text` plano a nivel de columna** (`full_name`, `phone`, `address_line`, `reference`, `latitude`/`longitude` de `addresses`). El cifrado Fernet ocurre en `app/modules/users/service.py` **antes** de que el valor llegue a Supabase — la base de datos nunca ve el texto plano de estos campos. Esto reemplaza el enfoque de la v1.0 (que proponía `TypeDecorator` de SQLAlchemy para cifrar/descifrar a nivel de columna).

Tablas incluidas (idénticas en propósito a la v1.0, ver `supabase_schema.sql` para columnas exactas): `users`, `addresses`, `pickup_locations`, `local_delivery_rates`, `categories`, `products`, `product_categories`, `product_variants`, `carts`, `cart_items`, `coupons`, `orders`, `order_coupons`, `order_items`, `payments`, `shipments`, `order_status_history`, `referrals`, `notifications_log`, `attribution_events`, `product_reviews`.

### 3.1 Políticas RLS — estado real

Implementadas (lectura pública, solo catálogo):

```sql
alter table categories enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table product_categories enable row level security;

create policy "Lectura pública de categorías" on categories for select using (true);
create policy "Lectura pública de productos activos" on products for select using (status = 'active');
create policy "Lectura pública de variantes" on product_variants for select using (true);
create policy "Lectura pública de relación producto-categoría" on product_categories for select using (true);
```

**El resto de las tablas NO tienen políticas RLS activas** — quedan protegidas únicamente porque el backend usa la `service_role` key (que omite RLS por completo) para todo lo que no sea catálogo, y esa key nunca se expone al frontend. Esto es aceptable mientras el único cliente de esas tablas sea tu propio backend, pero si en algún momento se agrega acceso directo desde el frontend a Supabase (no recomendado con la arquitectura actual), habría que definir políticas RLS reales para `users`, `orders`, etc.

---

## 4. Endpoints Reales de la API (implementados hoy)

| Método | Endpoint | Cliente Supabase | Auth requerida |
|---|---|---|---|
| GET | `/catalog/categories` | anon | No |
| GET | `/catalog/products` | anon | No |
| GET | `/catalog/products/{slug}` | anon | No |
| GET | `/cart` (header `X-Session-ID`) | service | No |
| POST | `/cart/items` | service | No |
| PUT | `/cart/items/{item_id}` | service | No |
| DELETE | `/cart/items/{item_id}` | service | No |
| POST | `/checkout/quote` | service | No |
| POST | `/checkout/complete` | service | No |
| POST | `/payments/stripe/create-intent/{order_id}` | service | No |
| POST | `/payments/webhooks/stripe` | service | No (verificado por firma de Stripe) |
| GET | `/shipping/rates` | service | No |
| POST | `/shipping/rates` | service | Sí (admin) |
| PUT | `/shipping/rates/{rate_id}` | service | Sí (admin) |
| POST | `/promotions/coupons/validate` | service | No |
| POST | `/users/signup` | service | No |
| POST | `/users/login` | service | No |
| GET | `/users/me` | service | Sí |
| POST | `/users/me/addresses` | service | Sí |
| GET | `/users/me/addresses` | service | Sí |
| GET | `/users/me/arco/data` | service | Sí |
| PUT | `/users/me/arco/rectify` | service | Sí |
| POST | `/users/me/arco/opt-out` | service | Sí |
| DELETE | `/users/me/arco/cancel` | service | Sí |
| POST | `/analytics/event` | service | No |
| GET | `/analytics/dashboard/aarrr` | service | Sí (admin) |
| GET | `/admin/orders` | service | Sí (admin) |
| POST | `/admin/orders/{order_id}/confirm-cod-payment` | service | Sí (admin) |

> Documentación interactiva completa (Swagger UI y ReDoc) disponible en `/docs` y `/redoc` mientras el servidor corre localmente.

### 4.1 Endpoints del esquema v1.0 que NO existen todavía

Estos aparecían en la versión anterior de este documento como parte del diseño, pero no tienen código detrás hoy — son la lista concreta de trabajo pendiente de backend:

| Endpoint propuesto (v1.0) | Estado | Bloquea en frontend |
|---|---|---|
| `GET /users/me/orders` | ⚠️ no existe | `cuenta/pedidos` (RF-20 del PRD) |
| `POST /shipping/enviatodo/quote` | ⚠️ no existe | Checkout para direcciones fuera de CDMX |
| `POST /shipping/enviatodo/create-guide` | ⚠️ no existe | Ídem |
| `POST /webhooks/enviatodo` | ⚠️ no existe | Ídem |
| `POST /notifications/whatsapp/send` (como endpoint propio, hoy es función interna) | 🔶 existe como `NotificationService`, no como endpoint HTTP | No bloquea frontend (uso interno) |
| `POST /growth/zernio/publish-product` | ⚠️ router stub sin lógica | Panel admin de campañas (Fase 2) |
| `POST /referrals/redeem` | ⚠️ no existe (`PromotionService.process_referral_on_checkout` existe pero no hay endpoint de canje directo) | Loop viral de referidos (RF-28) |
| Endpoint de reviews (`product_reviews`) | ⚠️ tabla existe, sin router | Prueba social en PDP (RF-02) |

---

## 5. Consideraciones de diseño específicas de la migración a Supabase

- **Alias de PostgREST**: los `response_model` de Pydantic esperan ciertos nombres de campo (`items`, `variant`, `variants`) que no siempre coinciden con el nombre real de la tabla relacionada. Se usa la sintaxis de alias de PostgREST (`alias:tabla(...)`) en los `select()`, por ejemplo `variants:product_variants(*)` en `CatalogService.get_products`, o `items:cart_items(*, variant:product_variants(*, products(*)))` en `CartService`. Si agregas un nuevo endpoint que embeba relaciones, revisa que el alias calce exactamente con el campo esperado por el schema de respuesta.
- **Sin transacciones multi-tabla**: ver TRD §6 — es la limitación más importante a tener en cuenta al modificar `CheckoutService.complete_checkout`.
- **Todos los IDs se generan en la aplicación** (`str(uuid.uuid4())`), nunca se delega en un `DEFAULT` de Postgres — mantén esto si agregas nuevas tablas/inserts.
