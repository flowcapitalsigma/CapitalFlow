# Plan de Implementación
## Capital — E-commerce de Ropa Online

**Versión:** 1.1 (actualizado — backend migrado a Supabase y funcionando; frontend en construcción)
**Enfoque:** Lean Startup (Build–Measure–Learn) con entregas incrementales
**Documento relacionado:** PRD, TRD, Esquema de Backend, Frontend Next.js

> **Nota de versión:** la v1.0 planteaba Fase 0/1 como si todo estuviera por construir. Hoy el backend (`apps/api`) ya está migrado a Supabase y funcionando en local, y el frontend (`apps/frontend`) ya tiene el esqueleto de Next.js + pnpm iniciado. Este plan se reordena para reflejar ese punto de partida real.

---

## 1. Principios del Plan
1. **Salir rápido a producción con lo mínimo vendible** (MVP real, no un prototipo): catálogo + checkout + 1 método de pago online + COD + confirmaciones.
2. **Cada fase termina con datos**, no solo con código: se activa el dashboard de métricas desde la Fase 1.
3. **El equipo de marketing/growth debe poder operar sin developers** desde la Fase 2 (landing pages, cupones, campañas).
4. **Todo cambio de UI relacionado a neuromarketing se lanza medible (A/B)**, no como un cambio definitivo de un día para otro.

---

## 2. Estado actual (checkpoint antes de continuar)

### ✅ Completado
- Backend `apps/api` migrado de SQLAlchemy a Supabase (SDK oficial, `AsyncClient`), corriendo en local sin errores de import.
- Módulos funcionales: `catalog`, `cart`, `checkout` (solo CDMX), `users` (auth JWT propio + derechos ARCO/LFPDPPP completos), `payments` (Stripe con modo simulación), `shipping` (tarifas locales CDMX con geocoding + fallback Haversine), `promotions` (cupones + referidos a nivel de datos), `analytics` (eventos + dashboard AARRR), `admin` (listado de órdenes + conciliación COD).
- `docs/supabase_schema.sql` como DDL de referencia versionado en el repo.
- Esqueleto de `apps/frontend` iniciado: Next.js + TypeScript + Tailwind + pnpm, con `types/` ya organizado por dominio calzando con los schemas del backend, y `components/organisms` + `components/catalog` iniciados.

### ⚠️ Pendiente inmediato (bloquea el resto de la Fase 1)
- Construir las páginas del frontend (hoy solo existe Home) — ver documento "Frontend Next.js" §3 para el mapeo completo página↔endpoint.
- `GET /users/me/orders` — falta para que el frontend pueda mostrar historial de pedidos (RF-20).
- Decidir: ¿el MVP se lanza solo con CDMX (ya funcional) o se prioriza construir `shipping/enviatodo` antes del lanzamiento? Esto determina si RF-09 (envío nacional) entra o no en el criterio de salida de Fase 1.
- Conectar credenciales reales de Zernio (hoy todo WhatsApp está en modo simulación/logs).
- Conectar credenciales reales de Resend (hoy todo email está en modo simulación/logs).

---

## 3. Fases y Cronograma (reordenado desde el checkpoint actual)

### Fase 0 — Descubrimiento y Fundaciones
**Objetivo:** eliminar riesgos técnicos antes de continuar con el frontend.

- [x] Backend base migrado a Supabase — **completado**
- [ ] Solicitar acceso a la **API privada de enviatodo.com** (credenciales, documentación técnica exacta) — *bloqueante solo si el MVP incluye venta fuera de CDMX.*
- [ ] Crear cuenta en **Zernio**, obtener API key, y **conectar/verificar el WhatsApp Business Account (WABA)**
- [ ] Crear y enviar a revisión las **plantillas de WhatsApp** (confirmación de compra, actualización de envío) vía Zernio
- [ ] Conectar cuentas de **Facebook, Instagram y TikTok** del negocio a Zernio
- [ ] Confirmar cuenta Stripe y activación en México (reemplazar credenciales de simulación en `.env`)
- [ ] Activar **Google Maps Platform** con billing real (hoy corre en modo fallback Haversine si no hay key)
- [ ] Confirmar/ajustar la tabla `local_delivery_rates` con los rangos reales de tarifa que quiere el negocio (`seed.py` ya trae valores de ejemplo, deben validarse)
- [ ] Definir identidad de marca y guía de estilo (insumo para el sistema de diseño — ver Diseño UI/UX)
- [ ] Configurar entorno de staging: **segundo proyecto de Supabase** separado del que se usa en desarrollo local

**Entregable:** credenciales reales configuradas en `.env` (sin hardcodear ningún secreto en el repo — ya resuelto en `config.py`), tabla de tarifas CDMX validada con el negocio.

---

### Fase 1 — MVP Transaccional (frontend + cierre de gaps de backend)
**Objetivo:** tienda funcional capaz de vender y cobrar, con el frontend completo conectado al backend ya existente.

**Backend — cierre de gaps**
- [ ] `GET /users/me/orders` (historial de pedidos del comprador — RF-20)
- [ ] Endpoint de reviews sobre `product_reviews` (prueba social — RF-02)
- [ ] Endpoint público `GET /checkout/orders/{order_number}` para que la página de "Gracias" sobreviva un refresh
- [ ] Decisión de negocio: implementar `shipping/enviatodo` o lanzar MVP solo-CDMX
- [ ] Mover el envío de notificaciones (email/WhatsApp) fuera del flujo síncrono del webhook de Stripe si el volumen inicial lo justifica (o postergar a Fase 3, ver TRD §6)

**Frontend (`apps/frontend`) — construcción completa**
- [ ] `lib/fetcher.ts` + `lib/session.ts` (base de todo lo demás)
- [ ] Catálogo: `(catalogo)/categoria/[slug]`, `(catalogo)/producto/[slug]`
- [ ] Carrito: `carrito/page.tsx`
- [ ] Checkout de un solo paso: `checkout/page.tsx` + página de gracias
- [ ] Auth: `login/`, `registro/`
- [ ] Cuenta: perfil, direcciones, privacidad ARCO
- [ ] Admin: dashboard AARRR, pedidos + conciliación COD, tarifas de envío
- [ ] Integración inicial de Meta Pixel + GA4 (eventos estándar) conectados a `POST /analytics/event`

**Elementos de neuromarketing incluidos desde el día 1 (no opcionales):**
- Precio tachado / % descuento (anclaje) — dato ya disponible en `ProductResponse.compare_at_price`
- Badge de stock bajo (escasez) — dato ya disponible en `ProductVariantResponse.stock_quantity` / `low_stock_threshold`
- Reviews visibles con "compra verificada" (prueba social) — **bloqueado por el gap de endpoint de reviews**, ver arriba

**Métricas activas desde el lanzamiento:**
- Eventos AARRR básicos: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` — backend ya listo (`POST /analytics/event`), falta que el frontend los dispare
- Dashboard admin (`GET /analytics/dashboard/aarrr`) ya calcula: adquisición por canal, tasa de activación, ingresos/AOV/distribución de pago, retención, K-factor de referidos — falta la UI que lo consuma

**Entregable:** tienda en producción, capaz de procesar ventas reales dentro de CDMX (y fuera de CDMX si se decidió construir `enviatodo` en esta fase), con confirmaciones automáticas por WhatsApp/email usando credenciales reales.

**Criterio de salida de fase (Lean Startup):** al menos 1 semana de datos reales con tráfico controlado (ads pequeños) para validar que el funnel completo (ad → compra → entrega) funciona sin fricciones críticas.

---

### Fase 2 — Growth Engine
**Objetivo:** activar los mecanismos de crecimiento semi-automático.

- [ ] Programa de referidos con endpoint de canje (`POST /referrals/redeem`) — hoy solo existe el registro de referido en checkout, falta el flujo de "canjear recompensa"
- [ ] Recuperación de carrito abandonado (email + WhatsApp automatizado vía Zernio) — requiere job programado (cron/worker), no existe todavía
- [ ] Sistema de cupones con urgencia (countdown, fechas de expiración) — el modelo de datos ya soporta `starts_at`/`expires_at`, falta la UI de countdown
- [ ] Feed de productos para Facebook/Instagram Shopping
- [ ] **Auto-publicación multi-red vía Zernio** — construir `app/modules/growth/service.py` real (hoy es router stub)
- [ ] **Automatización comment-to-DM vía Zernio**
- [ ] Landing pages dinámicas por campaña
- [ ] TikTok Pixel + Events API, Meta CAPI (server-side)
- [ ] Panel de administración ampliado: gestión de cupones desde UI, vista de atribución por canal

**Criterio de salida de fase:** primer loop de referidos generando ventas medibles (K-factor > 0), tasa de recuperación de carrito abandonado documentada.

---

### Fase 3 — Optimización y Escalado (continuo)
**Objetivo:** convertir la tienda en un sistema de experimentación continua, y resolver la deuda técnica identificada en el TRD.

- [ ] **Migrar notificaciones a cola asíncrona** (Redis + Celery/RQ) — ya identificado como el primer cuello de botella esperado (TRD §6)
- [ ] **Migrar pasos críticos de checkout a una función RPC de Postgres** para transacciones reales (TRD §6) — mitiga el riesgo de estado parcial si un paso falla a mitad del checkout
- [ ] Mover agregación de métricas AARRR a una vista/RPC de Postgres en vez de Python
- [ ] Framework de A/B testing / feature flags para neuromarketing
- [ ] Dashboard completo AARRR + cohortes de retención
- [ ] Automatización de email/WhatsApp marketing post-compra
- [ ] Optimización de Core Web Vitals en landing pages
- [ ] Revisión de arquitectura para picos de tráfico viral

---

## 4. Gestión de Riesgos — Actualizada

| Riesgo | Estado | Mitigación |
|---|---|---|
| Backend sin conexión real a BD | ✅ Resuelto — migrado a Supabase y funcionando | — |
| Checkout sin atomicidad (PostgREST no soporta transacciones multi-tabla) | 🔶 Riesgo activo, documentado en TRD §6 | Mover a función RPC de Postgres antes de tener volumen real de órdenes |
| Frontend inexistente hasta ahora | 🔶 En construcción — ver Frontend Next.js | Priorizar catálogo→carrito→checkout antes que admin/cuenta |
| Acceso/documentación de enviatodo.com tarda en confirmarse | ⚠️ Sin iniciar | Decidir en Fase 0 si el MVP se lanza solo-CDMX mientras se resuelve |
| Verificación del WABA (WhatsApp) en Zernio tarda | ⚠️ Sin iniciar (todo en modo simulación) | Iniciar proceso en Fase 0; el fallback de email ya funciona de forma independiente |
| Notificaciones síncronas dentro del webhook de pago | 🔶 Riesgo activo de latencia si escala | Migrar a cola asíncrona en Fase 3, o antes si el volumen lo exige |
| Capacidad de reparto propio en CDMX se satura | ⚠️ Sin resolver (es operativo, no técnico) | Definir umbral de pedidos/día que dispare evaluación de última milla tercerizada |
| Elementos de neuromarketing percibidos como "manipulativos" | ⚠️ Sin resolver | Medir tasa de rebote/quejas por experimento; countdown siempre real |

---

## 5. Definición de "Listo para Producción" (checklist de lanzamiento — actualizada)
- [ ] Checkout probado end-to-end en staging con Stripe test mode y credenciales reales de Zernio/Resend (no modo simulación)
- [ ] Webhook de Stripe verificando firma real (no el modo sandbox sin firma)
- [ ] Confirmaciones de email y WhatsApp entregándose en <2 min con credenciales reales
- [ ] Frontend completo conectado a todos los endpoints listados en Esquema de Backend §4
- [ ] `GET /users/me/orders` implementado (o decisión explícita de posponerlo post-lanzamiento)
- [ ] Decisión tomada y comunicada: ¿MVP solo-CDMX o incluye envío nacional vía enviatodo.com?
- [ ] Pixels de Meta/TikTok/GA4 disparando eventos correctos
- [ ] Dashboard de métricas AARRR visible para el equipo (backend listo, falta UI)
- [ ] Al menos 3 elementos de neuromarketing activos y medibles (anclaje y escasez ya soportados por el modelo de datos; prueba social bloqueada por gap de reviews)
- [ ] Plan de rollback definido para el primer despliegue en producción
- [ ] Política de privacidad y consentimiento de marketing publicada y enlazada en checkout — coherente con los endpoints ARCO ya implementados
