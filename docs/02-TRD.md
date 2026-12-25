# TRD — Technical Requirements Document
## Capital — E-commerce de Ropa Online

**Versión:** 1.1 (actualizado — backend migrado a Supabase, frontend en construcción)
**Documento relacionado:** PRD, Esquema de Backend, Plan de Implementación, Frontend Next.js

> **Nota de versión:** esta revisión corrige una inconsistencia de la v1.0 (el diagrama de arquitectura mencionaba SQLAlchemy mientras la tabla de stack ya hablaba de Supabase). El backend **ya está migrado y funcionando contra Supabase** — este documento ahora lo refleja de forma consistente en todo el texto, y agrega la ubicación real del monorepo (`apps/api`, `apps/frontend`).

---

## 1. Objetivo del Documento
Traducir los requerimientos funcionales del PRD en una arquitectura técnica concreta, definiendo stack, integraciones, seguridad, escalabilidad e infraestructura necesaria para soportar un e-commerce social-first, orientado a growth hacking y experimentación continua (Lean Startup).

---

## 2. Arquitectura General

```
┌──────────────────────────────────────────────────────────────────┐
│                         CANALES DE ORIGEN                         │
│   Facebook Ads | Instagram Ads | TikTok Ads | Orgánico | WhatsApp │
└───────────────────────────────┬────────────────────────────────--┘
                                 │ (UTMs, Pixels)
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND — apps/frontend (Next.js App Router + TS + Tailwind)   │
│  Gestor de paquetes: pnpm                                          │
│  - SSR/ISR, mobile-first                                           │
│  - Landing pages dinámicas por campaña                             │
│  - Catálogo / PDP / Carrito / Checkout                             │
│  - Meta Pixel, TikTok Pixel, GA4 (Server-Side Tagging)              │
└───────────────────────────────┬──────────────────────────────────┘
                                 │ REST API (HTTPS) — fetch a FastAPI
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  BACKEND — apps/api (Python / FastAPI)                            │
│  Routers: catalog | cart | checkout | users | payments            │
│  | promotions | shipping | growth | analytics | admin             │
│  Async (asyncio) + Pydantic v2 (validación)                        │
│  Acceso a datos: SDK oficial de Supabase (AsyncClient),            │
│  SIN SQLAlchemy/Alembic — ver sección 3                            │
└───┬─────────────┬─────────────┬─────────────┬──────────────┬────-┘
    │             │             │             │              │
    ▼             ▼             ▼             ▼              ▼
┌────────────┐┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐
│  Supabase  ││  Redis   │  │  Stripe  │  │enviatodo │  │    Zernio     │
│ (Postgres  ││(cache/   │  │ (pagos   │  │  .com    │  │ (WhatsApp +   │
│ + RLS +    ││ sesiones/│  │ online)  │  │(envíos   │  │ auto-posting  │
│ SDK async) ││ colas)   │  │          │  │nacionales)│ │ + comment-DM) │
│            ││ ⚠️ NO     │  │          │  │⚠️ NO      │  │⚠️ NO          │
│            ││implementado│ │          │  │implementado│ │implementado  │
└────────────┘└──────────┘  └──────────┘  └──────────┘  └──────────────┘
    │                             │
    │                  ┌──────────┴──────────────┐
    │                  │  Módulo interno de       │
    │                  │  tarifas CDMX (zona/     │
    │                  │  distancia + geocoding)  │
    │                  │  ✅ implementado          │
    │                  └──────────────────────────┘
    ▼
┌──────────────────┐
│  Email (Resend)   │
│  ✅ integración    │
│  con fallback de   │
│  simulación local  │
└──────────────────┘
    │
    ▼
┌────────────────────────┐
│  Analytics / Data Layer │
│  (eventos AARRR)         │
│  ✅ implementado          │
│  (agregación en Python,   │
│  ver nota sección 6)      │
└────────────────────────┘
```

**Leyenda de estado:** ✅ implementado y funcionando · ⚠️ no implementado todavía (pendiente, ver Plan de Implementación).

**Nota sobre el modelo de envíos**: el sistema opera con **dos rutas de cumplimiento (fulfillment) distintas** según el destino de la orden:
1. **CDMX (reparto propio)**: el backend calcula la tarifa internamente (zona/distancia desde el punto de origen del negocio) — no depende de un proveedor externo de logística. Permite pago Stripe o contraentrega. **Implementado.**
2. **Fuera de CDMX (enviatodo.com)**: el backend cotizaría en tiempo real contra la API de enviatodo.com, el cliente elige paquetería, se genera la guía y se rastrea el envío. Solo permite pago Stripe. **No implementado aún** — es el gap de mayor prioridad si el negocio va a vender fuera de CDMX en el MVP (ver Frontend Next.js, sección 8).

---

## 3. Stack Tecnológico — Estado Real

| Capa | Tecnología | Estado | Notas |
|---|---|---|---|
| Frontend | **Next.js (App Router) + TypeScript + Tailwind CSS + pnpm** | 🔧 en construcción (`apps/frontend`) | Ver documento "Frontend Next.js" para estructura completa |
| Backend | **Python + FastAPI** | ✅ implementado (`apps/api`) | Async nativo, Pydantic v2, OpenAPI/Swagger automático en `/docs` |
| BaaS / DB | **Supabase (PostgreSQL) + SDK oficial `supabase-py` (AsyncClient)** | ✅ implementado | Reemplazó por completo a SQLAlchemy/asyncpg. Dos clientes: `anon` (RLS activo, lecturas públicas de catálogo) y `service_role` (RLS omitido, todo lo demás — ver Esquema de Backend §1) |
| Migraciones | **SQL Editor de Supabase** (`docs/supabase_schema.sql` como referencia versionada en el repo) | ✅ implementado | Reemplazó a Alembic. No hay migraciones automáticas desde la app; los cambios de esquema se aplican manualmente vía SQL Editor o Supabase CLI si se adopta más adelante |
| Validación | **Pydantic v2** | ✅ implementado | Valida requests/responses; los servicios devuelven `dict` (JSON de PostgREST) que Pydantic serializa contra los `response_model` |
| Auth | **JWT propio (python-jose) + bcrypt (passlib)** | ✅ implementado | No se usa Supabase Auth — el control de roles (`customer`/`admin`/`support`) es 100% custom en `app/core/security.py` |
| Cache / Colas | **Redis + Celery** | ⚠️ no implementado | Todas las notificaciones (email/WhatsApp) se disparan de forma síncrona dentro del request hoy. Es el primer punto a resolver antes de tráfico alto (ver TRD §6) |
| Servidor ASGI | **Uvicorn** (local) | ✅ implementado | Falta definir Gunicorn+Uvicorn workers para producción |
| Pagos online | **Stripe** (Payment Intents API) | ✅ implementado, con modo simulación si no hay credenciales reales | Webhook implementado en `/payments/webhooks/stripe`, con verificación de firma condicionada a tener `STRIPE_WEBHOOK_SECRET` real |
| Envíos (Nacional) | **API privada de enviatodo.com** | ⚠️ no implementado | Bloqueante si se vende fuera de CDMX (ver gap #4 en doc. Frontend) |
| Envíos (CDMX) | Módulo interno propio + Google Maps Platform | ✅ implementado | Geocodificación con fallback Haversine si no hay `GOOGLE_MAPS_API_KEY` |
| Mensajería / Social | **API de Zernio** | ⚠️ no implementado (solo simulado) | `NotificationService` ya tiene la forma del payload lista, pero sin conexión real ni auto-publicación/comment-to-DM |
| Email transaccional | **Resend** | ✅ implementado, con modo simulación si no hay credenciales | |
| Analítica interna | **Tabla `attribution_events` + agregación en Python** | ✅ implementado (MVP) | Ver nota de rendimiento en §6 — no usa vistas/RPC de Postgres todavía |
| Analítica externa | GA4 + Meta CAPI + TikTok Events API | ⚠️ no implementado | Depende de que el frontend exista primero |

---

## 4. Integraciones Externas — Especificación Técnica

### 4.1 Stripe (Pagos en línea) — ✅ Implementado
- **Flujo real**: Frontend (pendiente de construir) llamará a `POST /payments/stripe/create-intent/{order_id}` → Stripe Elements/Payment Element captura datos de tarjeta (nunca tocan el backend propio, cumplimiento PCI) → confirmación → **Webhook** `POST /payments/webhooks/stripe` (`payment_intent.succeeded`) actualiza la orden vía `supabase_service`.
- Si `STRIPE_SECRET_KEY` no está configurada o contiene `"placeholder"`, el servicio entra en **modo simulación**: genera un `pi_mock_...` y marca el pago como `authorized`, útil para probar el flujo completo en local sin credenciales reales.
- Idempotencia de webhook: se verifica si el pago ya está `status="paid"` antes de reprocesar (evita duplicar notificaciones si Stripe reintenta el webhook).
- **Pendiente:** reembolsos desde el panel admin (`Refund API`) — no implementado todavía.

### 4.2 enviatodo.com (Envíos nacionales — fuera de CDMX) — ⚠️ No implementado
*Nota: requiere solicitar acceso/credenciales de API directamente con enviatodo.com; el flujo abajo se basa en las capacidades publicadas y debe confirmarse contra su documentación técnica exacta antes de desarrollo.*

- **Flujo previsto** (sin construir):
  1. Al llegar a checkout con una dirección **fuera de CDMX** → `POST /shipping/enviatodo/quote` con origen, destino, peso/dimensiones del paquete → devuelve **múltiples opciones de paquetería con precio y tiempo estimado**.
  2. El cliente **elige la paquetería** en el checkout → el precio elegido se fija como `shipping_cost` de la orden.
  3. Al confirmarse el pago (Stripe) → `POST /shipping/enviatodo/create-guide` genera la guía.
  4. **Webhook / polling** de enviatodo.com → actualiza estado de envío en `shipments`.
- **Estado actual del checkout**: `CheckoutService.calculate_quote` y `complete_checkout` **solo soportan CDMX** — si la dirección no es CDMX, lanzan `ValueError("De momento solo realizamos entregas locales dentro de la Ciudad de México (CDMX)")`. Esto es la implementación real hoy, no un placeholder — hay que decidir si el MVP se lanza así (solo CDMX) o si este módulo se construye antes de abrir venta nacional.

### 4.3 Módulo Interno de Tarifas de Entrega Local (CDMX) — ✅ Implementado
- **Flujo real**:
  1. Checkout geocodifica la dirección del cliente vía **Google Maps Geocoding API** (`UserService.geocode_address`), con fallback: si no hay `GOOGLE_MAPS_API_KEY`, asume CDMX si la cadena de dirección contiene "cdmx"/"ciudad de mexico"/"distrito federal", y usa el punto de origen de `settings` como coordenadas por defecto.
  2. Calcula distancia vía **Google Maps Distance Matrix API** (`ShippingService.get_route_distance`), con fallback Haversine × 1.3 (factor de corrección de ruta) si no hay API key o la llamada falla.
  3. Busca en `local_delivery_rates` (tabla en Supabase, editable vía `GET/POST/PUT /shipping/rates`) el rango de distancia correspondiente.
  4. Si el cliente elige COD, la orden se marca `payment_method='cod'` y se concilia manualmente vía `POST /admin/orders/{id}/confirm-cod-payment`.
- **Pendiente**: fallback de confirmación manual de dirección/mapa interactivo en el frontend si la geocodificación falla (la lógica de backend ya soporta seguir sin bloquear, falta la UI).

### 4.4 Zernio — WhatsApp Transaccional y Growth Social — ⚠️ No implementado (solo simulado)
- `NotificationService.send_whatsapp_notification` ya tiene la forma exacta del payload que espera la API de Zernio (`profileId`, `accountId`, `to`, `template`, `parameters`), pero si `ZERNIO_API_KEY` no está configurada (o contiene `"placeholder"`), solo lo registra en logs (`[SIMULATION]`) sin llamar a la API real.
- **Pendiente**: conectar credenciales reales, crear y aprobar plantillas ante Meta, implementar auto-publicación multi-red y comment-to-DM (`app/modules/growth/`, hoy es un router stub sin lógica real).

### 4.5 Email Transaccional (Resend) — ✅ Implementado
- `NotificationService.send_email_notification` funciona igual que WhatsApp: si no hay `RESEND_API_KEY` real, simula el envío en logs.
- Disparado hoy de forma **síncrona** dentro del request de confirmación de pago — no hay cola asíncrona todavía (ver §6).

### 4.6 Píxeles y Tracking — ⚠️ No implementado
- Depende de que exista el frontend. El backend ya tiene `POST /analytics/event` listo para recibir eventos server-side (`view_item`, `add_to_cart`, etc.) una vez el frontend los dispare.

---

## 5. Requerimientos No Funcionales

| Categoría | Requerimiento | Estado |
|---|---|---|
| Performance | LCP < 2.5s, TTFB < 600ms en landing pages de campaña | ⚠️ pendiente de medir (frontend no existe aún) |
| Escalabilidad | Autoscaling horizontal en backend; DB con réplicas de lectura si es necesario | ⚠️ no configurado (dev local) |
| Disponibilidad | 99.9% uptime; checkout y webhooks de pago con prioridad máxima | ⚠️ sin infraestructura de producción todavía |
| Seguridad | HTTPS obligatorio, tokens JWT con expiración corta, rate limiting en endpoints públicos, verificación de firma en webhooks | ✅ JWT con expiración de 15 min (`ACCESS_TOKEN_EXPIRE_MINUTES`), `slowapi` configurado para rate limiting, verificación de firma de Stripe implementada (condicionada a tener secret real) |
| Cumplimiento de pagos | PCI DSS delegado 100% a Stripe | ✅ no se almacena PAN/CVV en servidores propios |
| Protección de datos | Cifrado de PII (nombre, teléfono, dirección) + derechos ARCO (LFPDPPP) | ✅ implementado: cifrado Fernet en la capa de aplicación (`app/modules/users/service.py`), endpoints `/users/me/arco/*` completos (acceso, rectificación, oposición, cancelación/anonimización) |
| Observabilidad | Logs estructurados, trazabilidad de cada orden | 🔶 parcial — hay logging por `logger.getLogger(...)` en cada módulo, pero no hay agregador centralizado (ej. Sentry/Datadog) todavía |
| Experimentación | Feature flags para A/B testing de neuromarketing | ⚠️ no implementado |

---

## 6. Consideraciones de Escalabilidad — Estado Real y Próximos Pasos

- **Colas asíncronas (Redis + Celery/RQ)**: **no implementadas**. Hoy, `PaymentService.confirm_order_payment` dispara WhatsApp y email de forma síncrona dentro del webhook de Stripe. Esto es aceptable para el volumen de un MVP recién lanzado, pero es el primer cuello de botella esperado si el tráfico escala vía growth hacking (ver PRD, riesgo de "capacidad operativa limitada"). **Prioridad de implementación una vez haya tráfico real.**
- **Analítica AARRR**: `AnalyticsService.get_aarrr_metrics` hoy trae filas completas de Supabase (`orders`, `attribution_events`, `referrals`) y agrega en memoria con Python — funciona para volúmenes de MVP, pero no escala indefinidamente. **Recomendación a mediano plazo**: mover la agregación a una vista SQL o función RPC de Postgres en Supabase (`supabase.rpc(...)`) para que el cálculo ocurra en la base de datos, no en la capa de aplicación.
- **Transacciones multi-tabla en checkout**: PostgREST (la API REST que usa el SDK de Supabase) no expone transacciones ACID multi-tabla desde el cliente. `CheckoutService.complete_checkout` hoy hace los pasos de descuento de stock → creación de orden → items → shipment → payment → historial como llamadas secuenciales, **no atómicas**. Si una falla a mitad de camino, puede quedar estado parcial (ej. stock descontado sin orden creada). **Recomendación antes de producción con volumen real**: mover esos pasos a una función RPC de Postgres (`plpgsql`) envuelta en una transacción real, invocada con `supabase.rpc("complete_checkout", {...})`.
- **Cache de catálogo**: no implementado; se recomienda ISR de Next.js (`revalidate`) del lado del frontend como primera capa de cache, antes de invertir en Redis.

---

## 7. Seguridad de Webhooks e Idempotencia

- **Stripe**: implementado. Verifica firma con `stripe.Webhook.construct_event` cuando `STRIPE_WEBHOOK_SECRET` es real; en modo sandbox (sin secret real) acepta el payload sin verificar firma y lo marca explícitamente en logs (`"Recibido webhook de Stripe sin firma válida o con secrets de pruebas"`) — **este modo NO debe usarse en producción**.
- **enviatodo.com / Zernio**: no aplica todavía porque las integraciones no están construidas.
- Idempotencia de pago: implementada vía chequeo `if payment.status == "paid": return True` antes de reprocesar.

---

## 8. Ambientes

- **Local**: backend con `uvicorn --reload`, frontend con `pnpm dev`, ambos apuntando a un proyecto de Supabase real (no hay Postgres local en Docker — se usa Supabase directamente incluso en desarrollo, ya que el SDK no tiene modo "local" equivalente a un Postgres en Docker sin el stack completo de Supabase CLI).
- **Staging**: pendiente de definir — se recomienda un segundo proyecto de Supabase exclusivo para staging (no reutilizar el de producción) con claves de prueba de Stripe.
- **Producción**: pendiente de definir infraestructura de despliegue (backend y frontend).
