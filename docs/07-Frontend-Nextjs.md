# Frontend — Arquitectura Next.js
## Capital — E-commerce de Ropa Online

**Versión:** 1.0
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + pnpm
**Ubicación real:** `apps/frontend` (monorepo, hermano de `apps/api`)
**Documento relacionado:** TRD, Esquema de Backend, Diseño UI/UX

---

## 1. Punto de partida (estructura real ya existente)

Este documento se construye sobre lo que ya tienes en disco, no sobre una estructura ideal desde cero:

```
apps/frontend/
├── .next/                    # build de Next (generado)
├── app/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Home
├── components/
│   ├── catalog/                # componentes específicos de catálogo/PDP
│   └── organisms/               # patrón atomic design ya iniciado
├── lib/
├── node_modules/
├── public/
├── types/
│   ├── address/
│   ├── admin/
│   ├── arco/
│   ├── auth/
│   ├── cart/
│   ├── catalog/
│   ├── checkout/
│   ├── coupon/
│   └── index.ts
├── .env.local
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

**Buena noticia:** tu carpeta `types/` ya está organizada por dominio (`address`, `admin`, `arco`, `auth`, `cart`, `catalog`, `checkout`, `coupon`) y calza casi 1:1 con las secciones de `schemas_all.py` del backend. Eso significa que la sincronización de tipos front↔back es mecánica, no un rediseño.

Todo lo que sigue son **adiciones** a esta estructura, no reemplazos.

---

## 2. Configuración base

### 2.1 `.env.local` (frontend)

Tu `.env.local` actual tiene 41 bytes, así que probablemente solo tiene la URL base de la API. Déjalo así, con estas dos variables como mínimo:

```dotenv
NEXT_PUBLIC_API_URL="http://localhost:8000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

- `NEXT_PUBLIC_API_URL`: base para todas las llamadas a FastAPI (`/catalog`, `/cart`, `/checkout`, etc.).
- `NEXT_PUBLIC_SITE_URL`: para construir links absolutos (compartir producto, links de referido con UTM, metadata OpenGraph).

No necesitas `SUPABASE_URL` ni las keys de Supabase en el frontend — el frontend **nunca habla directo con Supabase**, siempre pasa por tu API FastAPI. Eso mantiene toda la lógica de negocio (RLS, cifrado PII, reglas de checkout CDMX/foráneo) centralizada en el backend.

### 2.2 pnpm workspace

Ya tienes `pnpm-workspace.yaml` dentro de `apps/frontend`. Si tu monorepo (`repo ropa`) va a tener también `apps/api` como paquete gestionado por pnpm (poco común para un backend Python, pero puede servir solo para orquestar scripts), la convención normal es tener el `pnpm-workspace.yaml` en la **raíz** del repo, no dentro de `apps/frontend`:

```yaml
# repo ropa/pnpm-workspace.yaml (raíz)
packages:
  - "apps/*"
```

Si tu `pnpm-workspace.yaml` actual vive dentro de `apps/frontend`, probablemente sea porque `apps/frontend` es su propio workspace de pnpm (para manejar posibles paquetes internos de UI en el futuro). Ambas variantes funcionan — no es bloqueante, solo confírmalo si más adelante agregas un segundo paquete de frontend (ej. `apps/admin` separado) para que quede bajo el mismo workspace raíz.

---

## 3. Rutas (`app/`) mapeadas a endpoints reales

Esta es la pieza central: cada página se mapea al endpoint de FastAPI que ya existe. Donde el endpoint **no existe todavía**, queda marcado explícitamente — es tu lista de pendientes de backend.

```
app/
├── layout.tsx                                  ✅ existente
├── page.tsx                                    ✅ existente (Home)
├── globals.css                                 ✅ existente
│
├── (catalogo)/
│   ├── categoria/[slug]/page.tsx               🆕  GET /catalog/products?category={slug}
│   └── producto/[slug]/page.tsx                ✅  GET /catalog/products/{slug}
│
├── carrito/
│   └── page.tsx                                ✅  GET /cart · POST /cart/items
│                                                     PUT/DELETE /cart/items/{id}
│                                                     (requiere header X-Session-ID)
│
├── checkout/
│   ├── page.tsx                                ✅  POST /checkout/quote
│   │                                                POST /checkout/complete
│   │                                                POST /promotions/coupons/validate
│   └── gracias/[orderNumber]/page.tsx          ✅  usa la respuesta de /checkout/complete
│                                                     (guardada en estado/localStorage, no hay
│                                                     GET /orders/{order_number} público aún — ⚠️ pendiente)
│
├── (auth)/
│   ├── login/page.tsx                          ✅  POST /users/login
│   └── registro/page.tsx                       🆕  POST /users/signup
│
├── cuenta/
│   ├── layout.tsx                              🆕  guard: GET /users/me (redirige a /login si 401)
│   ├── page.tsx                                ✅  GET /users/me
│   ├── direcciones/page.tsx                    🆕  GET/POST /users/me/addresses
│   ├── privacidad/page.tsx                     🆕  GET /users/me/arco/data
│   │                                                PUT /users/me/arco/rectify
│   │                                                POST /users/me/arco/opt-out
│   │                                                DELETE /users/me/arco/cancel
│   └── pedidos/page.tsx                        ⚠️  FALTA backend: no existe GET /users/me/orders
│                                                     (existe /admin/orders pero es solo-admin)
│
└── admin/
    ├── layout.tsx                              🆕  guard: rol admin (requiere JWT + role=admin)
    ├── page.tsx                                🆕  GET /analytics/dashboard/aarrr
    ├── pedidos/page.tsx                        ✅  GET /admin/orders
    │                                                POST /admin/orders/{id}/confirm-cod-payment
    └── tarifas-envio/page.tsx                  🆕  GET/POST/PUT /shipping/rates
```

Convención de nombres en español para las rutas visibles (`/carrito`, `/cuenta`, `/producto/[slug]`) porque son las URLs públicas que verá el usuario mexicano llegando desde ads — mejor SEO/legibilidad local. Los grupos de rutas entre paréntesis (`(catalogo)`, `(auth)`) no afectan la URL, solo organizan el código.

---

## 4. Componentes — completando el patrón atomic design que ya iniciaste

Ya tienes `components/organisms/` y `components/catalog/`. Te falta la base de la pirámide atómica:

```
components/
├── atoms/                🆕  Button, Input, Badge, PriceTag, Spinner, Textarea
├── molecules/             🆕  ProductCard, QuantityStepper, CouponForm, AddressForm,
│                              StockBadge (escasez), CountdownTimer (urgencia)
├── organisms/             ✅ existente — Header, Footer, ProductGrid, CartDrawer,
│                              CheckoutForm, Navbar
├── catalog/                ✅ existente — específicos de PDP/listado (galería, selector
│                              de variante, guía de tallas)
├── cart/                    🆕  CartSummary, CartLineItem
├── checkout/                  🆕  ShippingOptionSelector, PaymentMethodSelector,
│                              OrderSummary
└── admin/                      🆕  OrdersTable, RatesEditor, AarrrDashboard
```

Regla simple para dónde va cada componente nuevo: si es un elemento visual sin lógica de negocio (botón, input, badge) → `atoms/`. Si combina 2-3 átomos con una responsabilidad puntual (una tarjeta de producto, un stepper de cantidad) → `molecules/`. Si orquesta varias moléculas y tiene lógica de página (el formulario completo de checkout, el drawer del carrito) → `organisms/` (o la carpeta de dominio específica como `checkout/`, `cart/`, `admin/` si el organism es exclusivo de esa sección).

---

## 5. `lib/` — capa de datos hacia FastAPI

Tu `lib/` está vacío por ahora. Propuesta:

```
lib/
├── fetcher.ts             # wrapper de fetch: baseURL, headers, manejo de errores HTTP
├── session.ts             # genera/persiste X-Session-ID (cookie) para carrito de invitado
├── auth.ts                # guarda/lee el JWT (cookie httpOnly vía route handler, no localStorage)
├── format.ts              # moneda MXN, fechas relativas ("hace 5 min" para prueba social)
└── api/
    ├── catalog.ts          # getCategories(), getProducts(filters), getProductBySlug(slug)
    ├── cart.ts             # getCart(), addItem(), updateItem(), removeItem()
    ├── checkout.ts         # getQuote(), completeCheckout()
    ├── promotions.ts       # validateCoupon()
    ├── users.ts            # signup(), login(), getMe(), addAddress(), arco*()
    ├── admin.ts            # listOrders(), confirmCodPayment(), rates*()
    └── analytics.ts        # logEvent(), getAarrrDashboard()
```

**Nota de seguridad:** el JWT no debe guardarse en `localStorage` (vulnerable a XSS). Usa un route handler de Next.js (`app/api/auth/*`) que reciba el `access_token` de `/users/login` y lo guarde como cookie `httpOnly`, `secure`, `sameSite=lax`. El `X-Session-ID` del carrito de invitado sí puede ir en una cookie normal (no sensible) generada en el primer request con `crypto.randomUUID()`.

Cada función en `lib/api/*.ts` debe tipar su respuesta con los tipos que ya tienes en `types/`, por ejemplo:

```ts
// lib/api/catalog.ts
import { ProductDetailResponse } from "@/types/catalog";

export async function getProductBySlug(slug: string): Promise<ProductDetailResponse> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/catalog/products/${slug}`, {
    next: { revalidate: 60 }, // ISR: catálogo cambia poco, cachea 60s
  });
  if (!res.ok) throw new Error("Producto no encontrado");
  return res.json();
}
```

---

## 6. `types/` — mapeo exacto contra `schemas_all.py`

| Carpeta `types/` | Contiene (basado en `schemas_all.py`) | Estado |
|---|---|---|
| `auth/` | `UserCreate`, `UserResponse`, `Token`, `TokenPayload` | ✅ existente |
| `address/` | `AddressBase`, `AddressCreate`, `AddressResponse` | ✅ existente |
| `arco/` | `ArcoRectify`, `ArcoOptOut`, `ArcoDataResponse` | ✅ existente |
| `catalog/` | `CategoryResponse`, `ProductResponse`, `ProductVariantResponse`, `ProductDetailResponse` | ✅ existente |
| `cart/` | `CartItemCreate`, `CartItemUpdate`, `CartItemResponse`, `CartResponse` | ✅ existente |
| `coupon/` | `CouponResponse`, `CouponValidate` | ✅ existente |
| `checkout/` | `CheckoutQuoteRequest`, `ShippingOption`, `CheckoutQuoteResponse`, `CheckoutCompleteRequest`, `OrderItemResponse`, `OrderResponse` | ✅ existente |
| `admin/` | Hoy debería tener `OrderResponse` (listado admin) — falta agregar `LocalDeliveryRateCreate`/`LocalDeliveryRateResponse` si aún no están | ⚠️ revisar/completar |
| `shipping/` | `PickupLocationCreate`/`Response`, `LocalDeliveryRateCreate`/`Response` (si decides separarlos de `admin/`) | 🆕 opcional |
| `analytics/` | `AARRRMetricsResponse` | 🆕 falta crear |

**Recomendación:** mantén `index.ts` en la raíz de `types/` como barril de reexportación (`export * from "./catalog"`, etc.) para poder hacer `import { ProductResponse } from "@/types"` en vez de rutas largas — parece que ya tienes ese patrón con tu `types/index.ts` de 624 bytes.

---

## 7. Manejo de estado

No necesitas Redux/Zustand para el MVP. Con App Router:

- **Catálogo/PDP**: Server Components + `fetch` con `next: { revalidate }` (ISR) — no necesita estado de cliente.
- **Carrito**: Client Component en `organisms/CartDrawer` con `useState`/`useOptimistic`, sincronizado contra `/cart` en cada mutación (no hay estado "fuente de verdad" en el cliente, siempre se refleja lo que dice el backend después de cada request).
- **Checkout**: estado local del formulario con `useState` o `react-hook-form` (recomendado, ya que necesitas validar dirección, método de pago condicional CDMX/foráneo, y cupón, todo en un solo paso — RF-06 del PRD).
- **Sesión de usuario**: se resuelve leyendo la cookie httpOnly en Server Components (`cookies()` de `next/headers`) y llamando a `/users/me` en el servidor — evita parpadeo de "no autenticado" en el cliente.

Si el checkout crece mucho en complejidad (varios pasos condicionales, retry de pago, etc.), considera `zustand` solo para el store del checkout — no hace falta antes.

---

## 8. Mapa de brecha (gap) — qué existe vs. qué falta

Este es el diagrama que pediste para identificar qué falta construir, cruzando **Backend real (FastAPI)** ↔ **Frontend real (`apps/frontend`)**.

```mermaid
flowchart LR
    subgraph BACKEND["Backend (FastAPI + Supabase) — YA MIGRADO"]
        B1["/catalog/*"]
        B2["/cart/*"]
        B3["/checkout/*"]
        B4["/users/* + /users/me/arco/*"]
        B5["/payments/stripe/*"]
        B6["/promotions/coupons/validate"]
        B7["/shipping/rates (admin)"]
        B8["/admin/orders + confirm-cod-payment"]
        B9["/analytics/event + dashboard/aarrr"]
        B10["⚠️ /users/me/orders — NO EXISTE"]
        B11["⚠️ /catalog/products/{id}/reviews — NO EXISTE"]
        B12["⚠️ /growth/* — SOLO STUB"]
        B13["⚠️ /shipping/enviatodo/* — NO EXISTE (envíos foráneos)"]
        B14["⚠️ notifications/whatsapp, comment-to-DM — NO EXISTE (Zernio)"]
    end

    subgraph FRONTEND["Frontend (apps/frontend) — POR CONSTRUIR"]
        F1["Home /"]
        F2["Categoría / PDP"]
        F3["Carrito"]
        F4["Checkout + Gracias"]
        F5["Login / Registro"]
        F6["Cuenta: perfil, direcciones, privacidad ARCO"]
        F7["Cuenta: pedidos ⚠️ bloqueado por B10"]
        F8["Admin: dashboard AARRR"]
        F9["Admin: pedidos + conciliar COD"]
        F10["Admin: tarifas de envío"]
        F11["Reviews en PDP ⚠️ bloqueado por B11"]
    end

    B1 --> F2
    B2 --> F3
    B3 --> F4
    B4 --> F5
    B4 --> F6
    B10 -.bloquea.-> F7
    B5 --> F4
    B6 --> F4
    B7 --> F10
    B8 --> F9
    B9 --> F8
    B11 -.bloquea.-> F11
```

### Pendientes de backend detectados al hacer este mapeo

| # | Falta | Por qué importa | Prioridad sugerida |
|---|---|---|---|
| 1 | `GET /users/me/orders` (historial de pedidos del comprador) | RF-20 del PRD lo pide explícitamente; hoy solo existe `/admin/orders` | Alta — bloquea `cuenta/pedidos` |
| 2 | Endpoint de reviews (`product_reviews` ya existe como tabla pero sin router) | RF-02 (prueba social en PDP) y sección 6 del PRD (neuromarketing) | Media |
| 3 | `growth/router.py` real (hoy es un stub) | RF-28 referidos, Fase 2 del Plan de Implementación | Media (Fase 2, no bloquea MVP) |
| 4 | Módulo `shipping/enviatodo` (envíos fuera de CDMX) | RF-09, regla de negocio 5.2.1 del PRD — sin esto **no se puede vender fuera de CDMX** | Alta si el negocio va a vender fuera de CDMX en el MVP |
| 5 | Notificaciones WhatsApp vía Zernio (`notifications/service.py` ya simula el envío pero no está conectado a Zernio real) | RF-16, RF-18, RF-32 | Alta para confirmaciones reales, Media para comment-to-DM |
| 6 | Endpoint público de detalle de orden por número (`GET /checkout/orders/{order_number}`) para la página de "Gracias" sin depender de estado en memoria | Evita perder la confirmación si el usuario recarga la página de éxito | Media |

Con esta tabla ya tienes, en un solo lugar, la lista priorizada de lo que falta construir en el backend antes de que el frontend pueda completarse 100%.

---

## 9. Checklist de arranque del frontend

```bash
cd apps/frontend
pnpm install
pnpm dev
```

- [ ] Confirmar `NEXT_PUBLIC_API_URL` apuntando a `http://localhost:8000` (o donde corra tu FastAPI local)
- [ ] Levantar el backend en paralelo (`uvicorn app.main:app --reload --port 8000`)
- [ ] Crear `lib/fetcher.ts` y `lib/session.ts` primero — todo lo demás depende de ellos
- [ ] Construir `(catalogo)/producto/[slug]` primero (es la página que más tráfico social recibe vía ads/deep links)
- [ ] Luego `carrito` → `checkout` (flujo transaccional completo, RF-06/07/08/09 del PRD)
- [ ] Dejar `admin/*` y `cuenta/*` para el final (no bloquean la venta)
