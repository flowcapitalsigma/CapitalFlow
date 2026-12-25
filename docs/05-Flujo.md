# Flujo de Aplicación — Capital E-commerce

**Versión:** 1.1 (actualizado con diagramas y endpoints reales)
**Estatus:** MVP (Fase 1) | Enfoque: Social-First & Growth-Driven
**Documento relacionado:** PRD, Esquema de Backend, Frontend Next.js

Este documento mapea la trayectoria del usuario desde el descubrimiento en redes sociales hasta la conversión y el post-pago, ahora amarrado a las **páginas reales de `apps/frontend`** y los **endpoints reales de `apps/api`** (no a un diseño teórico).

---

## 1. Vista general del funnel (con estado de implementación)

```mermaid
flowchart TD
    A1["Ad/Reel en FB, IG, TikTok"] --> B1["Landing / PDP con UTM"]
    A2["Comment-to-DM ⚠️ no implementado"] -.-> B1
    A3["Link de referido ⚠️ endpoint de canje no existe"] -.-> B1

    B1 --> C1["Catálogo — GET /catalog/products"]
    C1 --> C2["PDP — GET /catalog/products/{slug}"]
    C2 --> C3["Reviews ⚠️ sin endpoint todavía"]
    C2 --> D1["Agregar al carrito — POST /cart/items"]

    D1 --> D2["Carrito — GET /cart"]
    D2 --> E1["Checkout — POST /checkout/quote"]
    E1 --> E2{"¿Dirección es CDMX?"}
    E2 -->|Sí| E3["Tarifa local calculada — Stripe o COD disponibles"]
    E2 -->|No| E4["⚠️ Bloqueado hoy: solo CDMX soportado"]

    E3 --> F1["POST /checkout/complete"]
    F1 --> F2{"payment_method"}
    F2 -->|stripe| F3["POST /payments/stripe/create-intent/{order_id}"]
    F2 -->|cod| F4["Orden queda pending, se concilia después"]

    F3 --> G1["Webhook Stripe — POST /payments/webhooks/stripe"]
    G1 --> G2["Orden marcada 'paid' + WhatsApp/Email (simulados hoy)"]
    F4 --> G3["Admin concilia — POST /admin/orders/{id}/confirm-cod-payment"]

    G2 --> H1["Página de Gracias + código de referido"]
    G3 --> H1
    H1 --> H2["⚠️ Recuperación de carrito abandonado — no implementado"]
```

---

## 2. Fase de Adquisición (Social-Discovery)

| Punto de entrada | Estado | Detalle |
|---|---|---|
| **A. Ads/Orgánico** | ✅ Soportado a nivel de datos | El frontend debe capturar `utm_source/medium/campaign/content` de la URL y persistirlos hasta el checkout (`CheckoutCompleteRequest` ya acepta estos campos) |
| **B. Comment-to-DM** | ⚠️ No implementado | Depende de `app/modules/growth/` (hoy stub) y de Zernio conectado |
| **C. Referidos** | 🔶 Parcial | El checkout ya acepta `referral_code` y lo registra en `referrals`, pero no hay endpoint de canje de recompensa (`POST /referrals/redeem` no existe) |

---

## 3. Fase de Activación (Navegación e Intención)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant FE as Frontend (apps/frontend)
    participant API as Backend (apps/api)
    participant DB as Supabase

    U->>FE: Entra a /categoria/playeras
    FE->>API: GET /catalog/products?category=playeras
    API->>DB: select products + categories!inner + variants (cliente anon, RLS)
    DB-->>API: filas
    API-->>FE: ProductResponse[]
    FE-->>U: Grid con anclaje de precio (compare_at_price)

    U->>FE: Entra a /producto/playera-oversized-minimalist
    FE->>API: GET /catalog/products/{slug}
    API->>DB: select products + categories + variants (anon)
    DB-->>API: producto + variantes
    API-->>FE: ProductDetailResponse
    FE-->>U: PDP con badge de escasez si stock_quantity <= low_stock_threshold
    Note over FE,U: Reviews / prueba social — bloqueado, no hay endpoint aún
```

- **Landing de campaña**: coherencia anuncio↔página — responsabilidad 100% de frontend, no requiere backend adicional.
- **Catálogo/Filtros (RF-01)**: `GET /catalog/products` ya soporta `category`, `featured`, `limit`, `offset`. Falta soporte de filtro por talla/color/precio si se necesita a nivel de query — hoy no existe, evaluarlo si el catálogo crece.
- **PDP (RF-02)**: variantes y stock en tiempo real ya vienen en `ProductDetailResponse.variants`. Badge de escasez y prueba social se calculan en frontend a partir de `stock_quantity`/`low_stock_threshold`, salvo reviews.
- **Guía de tallas (RF-03)**: puramente de contenido/UI, no requiere endpoint.
- **Wishlist (RF-04)**: ⚠️ sin tabla ni endpoint — no está en el esquema actual, habría que diseñarlo si se prioriza.

---

## 4. Fase de Transacción (Fricción Zero)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant FE as Frontend
    participant API as Backend
    participant DB as Supabase
    participant Stripe

    U->>FE: Agrega producto al carrito
    FE->>API: POST /cart/items (header X-Session-ID)
    API->>DB: insert/update cart_items (service_role)
    API-->>FE: CartItemResponse

    U->>FE: Va a /checkout, llena dirección
    FE->>API: POST /checkout/quote
    API->>API: Geocodifica (Google Maps o fallback Haversine)
    API->>DB: busca local_delivery_rates por rango de km
    API-->>FE: CheckoutQuoteResponse (subtotal, envío, total)

    U->>FE: Confirma compra (Stripe o COD)
    FE->>API: POST /checkout/complete
    API->>DB: descuenta stock, crea order+items+payment+shipment (secuencial, no atómico)
    API-->>FE: OrderResponse

    alt Pago con Stripe
        FE->>API: POST /payments/stripe/create-intent/{order_id}
        API->>Stripe: crea PaymentIntent (o simula si no hay credenciales)
        Stripe-->>FE: client_secret
        FE->>Stripe: confirma pago con Stripe Elements
        Stripe->>API: Webhook payment_intent.succeeded
        API->>DB: marca orden 'paid', dispara notificaciones
    else Pago COD
        Note over API,DB: Orden queda 'pending' hasta conciliación manual por admin
    end
```

- **Carrito persistente (RF-05)**: implementado vía `X-Session-ID` (cookie generada en frontend) — no hay asociación a usuario autenticado todavía en `CartService` (ver Frontend Next.js §3, nota en `cart/router.py`).
- **Checkout de una sola página (RF-06/07)**: `POST /checkout/quote` + `POST /checkout/complete` ya soportan guest checkout (`session_id` en vez de `user_id`).
- **Selección de pago condicionada (RF-08, regla 5.2.1)**: implementada **solo para CDMX**. Fuera de CDMX el backend rechaza la orden — no hay bifurcación real a "solo Stripe" porque la ruta completa de envío nacional no existe.
- **Cálculo de envío (RF-09)**: implementado para CDMX (interno). Enviatodo.com: no implementado.
- **Cupones (RF-10)**: `POST /promotions/coupons/validate` implementado; aplicación real de descuento ocurre dentro de `checkout/complete`.

---

## 5. Fase de Retención y Referencia (Post-Pago)

```mermaid
flowchart LR
    A["Webhook Stripe confirma pago<br/>o Admin concilia COD"] --> B["Orden marcada 'paid'/'delivered'"]
    B --> C["NotificationService dispara WhatsApp<br/>⚠️ simulado (logs) sin Zernio real"]
    B --> D["NotificationService dispara Email<br/>⚠️ simulado (logs) sin Resend real"]
    B --> E["Frontend muestra página de Gracias<br/>con referral_code del usuario"]
    E --> F["⚠️ Canje de recompensa de referido<br/>no implementado"]
    G["Carrito abandonado (checkout iniciado,<br/>no completado)"] -.-> H["⚠️ Recuperación WhatsApp/Email<br/>no implementado — requiere job programado"]
```

- **Confirmación inmediata**: la lógica está completa en `PaymentService.confirm_order_payment`, pero corre en modo simulación hasta que se conecten credenciales reales de Zernio/Resend (ver Plan de Implementación, Fase 0).
- **Loop viral (RF-28)**: el `referral_code` del usuario ya está disponible en `UserResponse`; falta la página de "Gracias" en frontend y el endpoint de canje de recompensa en backend.
- **Recuperación de carrito abandonado**: requiere un proceso programado (cron/worker) que no existe hoy — depende de resolver colas asíncronas (ver TRD §6, Plan de Implementación Fase 3).

---

## 6. Resumen de brechas visibles en este flujo

| Punto del flujo | Bloqueo | Referencia |
|---|---|---|
| Comment-to-DM | Sin Zernio conectado + sin lógica en `growth/` | TRD §4.4, Plan Fase 2 |
| Reviews en PDP | Sin endpoint sobre `product_reviews` | Esquema de Backend §4.1 |
| Checkout fuera de CDMX | Sin `shipping/enviatodo` | TRD §4.2 |
| Canje de recompensa de referido | Sin endpoint `POST /referrals/redeem` | Esquema de Backend §4.1 |
| Recuperación de carrito abandonado | Sin cola asíncrona/cron | TRD §6, Plan Fase 3 |
| Historial de pedidos del usuario | Sin `GET /users/me/orders` | Esquema de Backend §4.1 |

Este documento se debe revisar cada vez que se cierre uno de estos gaps, moviendo la fila correspondiente de "⚠️ no implementado" a "✅ implementado" en los diagramas.
