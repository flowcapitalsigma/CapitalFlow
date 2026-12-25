# PRD — Product Requirements Document
## Capital — E-commerce de Ropa Online (Social-First, Growth-Driven)

**Versión:** 1.0
**Fecha:** Agosto 2026
**Documento relacionado:** TRD, Esquema de Backend, Plan de Implementación, Frontend Next.js

> **Nota de estado técnico (no cambia el alcance de negocio de este documento):** el backend (`apps/api`) ya está migrado y funcionando sobre **Supabase**, y el frontend (`apps/frontend`) está en construcción con **Next.js + pnpm**. El PRD en sí no cambia — sigue siendo la fuente de verdad de *qué* debe hacer el producto — pero cada requerimiento funcional (RF) de este documento ahora tiene un estado de implementación concreto documentado en el **Esquema de Backend §4** (endpoints reales vs. pendientes) y en **Frontend Next.js §8** (mapa de brecha página↔endpoint). Consulta esos documentos para saber qué RF ya se puede construir en frontend hoy y cuál está bloqueado por un gap de backend.

---

## 1. Resumen Ejecutivo

Se construirá una tienda en línea de ropa cuyo canal principal de adquisición son las redes sociales (Facebook, Instagram, TikTok). El sitio debe estar optimizado para convertir tráfico social en ventas, ofrecer pago en línea (Stripe) y pago contraentrega (COD vía API "Zernio"), confirmar cada compra por correo y WhatsApp, y estar diseñado bajo principios de **neuromarketing** para maximizar conversión, **growth hacking** para escalar adquisición casi automáticamente, y **Lean Startup** para medir y validar continuamente qué funciona.

Este no es solo un catálogo con carrito: es un **motor de conversión y crecimiento** donde cada pantalla, cada copy y cada evento de analítica están diseñados para alimentar un ciclo de aprendizaje (Build–Measure–Learn) y un ciclo de crecimiento (loop viral / referidos).

---

## 2. Objetivos de Negocio

| Objetivo | Descripción | Métrica asociada |
|---|---|---|
| O1 | Convertir tráfico de redes sociales en ventas | Tasa de conversión (Social → Compra) |
| O2 | Reducir fricción de pago en mercados con baja bancarización | % de órdenes pagadas contraentrega vs. en línea |
| O3 | Escalar adquisición sin intervención manual constante | CAC, Viral Coefficient (K-factor) |
| O4 | Fidelizar y generar recompra | Retención (D30/D60), LTV |
| O5 | Validar hipótesis de producto y marketing rápidamente | Ciclo Build-Measure-Learn, tiempo por experimento |

---

## 3. Alcance del Producto

### Incluido en el MVP (Fase 1)
- Catálogo de productos (ropa: categorías, tallas, colores, variantes)
- Carrito de compras y checkout de una sola página
- Pago en línea vía **Stripe** (tarjeta, wallets: Apple Pay/Google Pay)
- Pago **contraentrega (COD)**, disponible únicamente en entregas locales CDMX realizadas por el propio negocio (ver sección 5.2.1)
- Envíos: **entrega local en CDMX** (logística propia, tarifa por zona/distancia)
- Confirmación de compra por **correo electrónico** y **WhatsApp** (vía API de **Zernio**)
- Integración de píxeles de conversión: Meta Pixel, TikTok Pixel, Google Analytics 4 (GA4)
- Auto-publicación de catálogo/ofertas en Facebook, Instagram y TikTok, y automatización "comentario → DM/WhatsApp" vía **Zernio** (growth hacking)
- Landing pages optimizadas para tráfico pagado (ads de FB/IG/TikTok)
- Elementos de neuromarketing (ver sección 6)
- Panel de administración básico (productos, órdenes, inventario)
- Sistema de cupones / descuentos
- Métricas Lean Startup (dashboard AARRR)

### Fuera del MVP (Fase 2+)
- App móvil nativa
- Envios: **envío nacional vía API de enviatodo.com** (paquetería seleccionada por el cliente)
- Marketplace multi-vendedor
- Programa de afiliados avanzado
- Personalización con IA (recomendador)
- Internacionalización multi-moneda completa

---

## 4. Usuarios y Personas

### Persona 1: "Compradora Social" (Ana, 24 años)
Descubre productos por Reels/TikTok, decide por impulso, desconfía de dar datos de tarjeta a tiendas nuevas → **prioriza COD**. Espera confirmación inmediata por WhatsApp.

### Persona 2: "Comprador Recurrente" (Carlos, 31 años)
Ya compró antes, tiene tarjeta guardada, busca rapidez → **paga en línea con Stripe**, responde a cupones de recompra.

### Persona 3: "Administrador de Tienda" (Equipo interno)
Necesita ver pedidos en tiempo real, gestionar inventario, y sobre todo **entender qué canal/creativo está generando ventas** (atribución).

---

## 5. Requerimientos Funcionales

### 5.1 Catálogo y Producto
- RF-01: Listado de productos con filtros (categoría, talla, color, precio, "más vendidos")
- RF-02: Página de producto (PDP) con: galería de imágenes/video, tallas, stock en tiempo real, reviews, badge de urgencia ("Quedan 3 unidades")
- RF-03: Guía de tallas interactiva
- RF-04: Wishlist / Favoritos

### 5.2 Carrito y Checkout
- RF-05: Carrito persistente (usuario logueado o invitado vía cookie/localStorage del servidor, no del cliente en artifacts pero sí en producción)
- RF-06: Checkout de un solo paso ("one-page checkout") — reduce fricción
- RF-07: Checkout como invitado (guest checkout) obligatorio como opción
- RF-08: Selección de método de pago **condicionada por el destino de envío** (ver 5.2.1): **Stripe (tarjeta/wallet)** siempre disponible; **Contraentrega** solo si el envío es local CDMX
- RF-09: Cálculo de costo de envío dinámico:
  - Si el destino es **CDMX**: cálculo interno por zona/distancia desde el punto de origen del negocio (ver 5.2.1)
  - Si el destino es **otro estado**: cotización en vivo vía **API de enviatodo.com**, mostrando al cliente las opciones de paquetería disponibles (nombre, tiempo estimado, precio) para que elija
- RF-10: Aplicación de cupones/descuentos en checkout

#### 5.2.1 Regla de Negocio: Envíos y Métodos de Pago (definición del negocio)
El negocio opera desde **CDMX (zona Metrobús Misterios)** y maneja dos modelos de entrega distintos, cada uno con reglas propias:

| Destino | Quién entrega | Cálculo de tarifa | Métodos de pago disponibles |
|---|---|---|---|
| **CDMX** | El propio negocio (reparto personal) | Tarifa propia por zona/distancia desde el punto de origen (ver TRD y Esquema de Backend) | Stripe **o** Contraentrega (efectivo/tarjeta física al momento de entrega) |
| **Otro estado** | Paquetería seleccionada por el cliente, gestionada vía **enviatodo.com** | Cotización en vivo de la paquetería (el cliente paga el envío) | **Solo Stripe** (pago en línea) |

> **Supuesto a validar con el negocio**: las paqueterías nacionales integradas en enviatodo.com (FedEx, DHL, Estafeta, etc.) típicamente no ofrecen cobro contraentrega gestionado hacia el vendedor. Por eso el MVP asume que **contraentrega solo aplica a entregas locales CDMX**. Si más adelante se identifica una paquetería con COD real, se puede habilitar como excepción. Además debemos aceptar pagos en línea para personas de cdmx, cdmx no es solo pago a contra entrega tambien tenemos pagos en línea.

### 5.3 Pagos
- RF-11: Integración Stripe: Payment Intents, 3D Secure, reembolsos desde el panel admin
- RF-12: Integración **enviatodo.com** para envíos nacionales: cotización multi-paquetería, generación de guía, tracking, notificación de estado
- RF-12b: Módulo interno de **tarifas de entrega local CDMX**: geocodificación de la dirección del cliente, cálculo de distancia desde el punto de origen del negocio, y aplicación de una tabla de tarifas por rango de distancia/zona (configurable desde el panel admin, sin necesidad de developer)
- RF-13: Webhooks de Stripe y de enviatodo.com para actualizar estado de orden/envío automáticamente
- RF-14: Manejo de pagos fallidos con reintento y recuperación de carrito abandonado

### 5.4 Notificaciones
- RF-15: Confirmación de compra automática por **correo electrónico** (con resumen, factura/recibo)
- RF-16: Confirmación de compra automática por **WhatsApp** vía **API de Zernio** (broadcasts con plantillas aprobadas por Meta)
- RF-17: Notificaciones de cambio de estado de pedido (enviado, en camino, entregado) por ambos canales — para envíos nacionales, alimentadas por el tracking de enviatodo.com; para entregas locales, actualizadas manualmente o vía app interna del repartidor
- RF-18: Notificación de carrito abandonado (email + WhatsApp opt-in) — pieza clave de growth

### 5.5 Cuenta de Usuario
- RF-19: Registro/login (email, o login social Facebook/Google — reduce fricción, coherente con origen del tráfico)
- RF-20: Historial de pedidos y tracking de envío
- RF-21: Perfil con direcciones guardadas

### 5.6 Administración
- RF-22: Gestión de catálogo (CRUD productos, variantes, inventario)
- RF-23: Gestión de pedidos y su estado (incl. conciliación de pagos COD)
- RF-24: Dashboard de métricas (ver sección 8)
- RF-25: Gestión de cupones/campañas

### 5.7 Social & Growth
- RF-26: Integración de catálogo con Facebook/Instagram Shopping (feed de productos)
- RF-27: Deep links desde anuncios (UTMs) capturados y persistidos hasta la conversión (atribución)
- RF-28: Programa de referidos ("Invita y gana descuento") — loop viral
- RF-29: Botón de compartir en WhatsApp/redes en cada producto
- RF-30: Pop-ups/banners de prueba social ("Ana en CDMX compró esto hace 5 min")
- RF-31: **Auto-publicación multi-red vía Zernio**: un producto/oferta nuevo se publica automáticamente (o programado) en Facebook, Instagram y TikTok desde un solo panel, sin publicar manualmente en cada red
- RF-32: **Automatización "comentario → mensaje directo" vía Zernio**: cuando alguien comenta algo como "lo quiero"/"precio" en una publicación de producto, se le envía automáticamente un DM o WhatsApp con el link directo de compra — reduce fricción entre el descubrimiento social y la conversión
- RF-33: Gestión de campañas de ads (Meta/TikTok) reportadas desde el mismo panel vía Zernio, para cruzar gasto publicitario con ventas reales

---

## 6. Diseño bajo Principios de Neuromarketing

El diseño visual e interacción deben incorporar, de forma medible y A/B testeable:

| Principio | Aplicación concreta en el sitio |
|---|---|
| **Escasez** | "Quedan X unidades", contador de stock bajo en PDP y carrito |
| **Urgencia** | Temporizador de cupón/oferta ("Termina en 00:14:32") |
| **Prueba social** | Reviews visibles, contador de compras recientes, "X personas están viendo esto" |
| **Anclaje de precio** | Precio tachado + % de descuento, comparación de precio "antes/ahora" |
| **Reciprocidad** | Descuento de bienvenida al dar el correo/WhatsApp (lead magnet) |
| **Aversión a la pérdida** | Recordatorio de carrito abandonado ("Tu descuento expira pronto") |
| **Efecto señuelo** | Combos/bundles con 3 opciones donde la del medio es la más atractiva |
| **Simplicidad cognitiva (Ley de Hick)** | Checkout de un solo paso, mínimas decisiones por pantalla |
| **Color y jerarquía visual** | CTA de "Comprar ahora" en color de alto contraste, above the fold |
| **Storytelling sensorial** | Video/UGC en PDP en vez de solo fotos estáticas |

> Nota: todos estos elementos deben ser **configurables y medibles** (ver sección 8), no hardcodeados, para poder correr experimentos A/B (Lean Startup).

---

## 7. Growth Hacking — Mecanismos de Escalado

El objetivo es que el crecimiento no dependa 100% de gasto en ads, sino que el propio producto genere loops de crecimiento:

1. **Loop de referidos**: cliente compra → recibe código para compartir → amigo compra con descuento → cliente original recibe crédito.
2. **Loop de contenido social**: botón "compartir mi outfit" que genera imagen/link trackeable con UTM único por usuario.
3. **Recuperación automatizada de carritos** vía WhatsApp (mayor tasa de apertura que email).
4. **Landing pages específicas por creativo de ads** (1 anuncio → 1 landing con el mismo copy/imagen del ad, coherencia mensaje-página = mayor conversión).
5. **Pixel tracking completo** (Meta, TikTok, GA4) con eventos estándar (ViewContent, AddToCart, InitiateCheckout, Purchase) para retargeting y optimización automática de campañas por parte de las plataformas.
6. **Email/WhatsApp marketing automation** post-compra (upsell, cross-sell, reactivación a los 30/60 días).

---

## 8. Métricas — Enfoque Lean Startup

Se implementará un **dashboard de métricas accionables** (no "vanity metrics"), siguiendo el framework AARRR (Pirate Metrics):

| Etapa | Métrica | Fuente |
|---|---|---|
| **Acquisition** | Visitantes por canal (FB/IG/TikTok/Orgánico), CPC, CPM | Pixels + GA4 |
| **Activation** | % que ve producto → % que agrega al carrito | Eventos internos |
| **Revenue** | Tasa de conversión, AOV (ticket promedio), % pago Stripe vs. COD | Módulo de órdenes |
| **Retention** | Recompra a 30/60/90 días, tasa de apertura de WhatsApp/email | CRM interno |
| **Referral** | K-factor (invitaciones × tasa de conversión de invitado) | Módulo de referidos |

Adicionalmente:
- **Ciclo de experimentación**: cada cambio de UI/copy/oferta se lanza como experimento con hipótesis, métrica de éxito y duración definida (Build–Measure–Learn).
- **Cohortes**: análisis de cohortes por fecha de primera compra y por canal de adquisición.
- **North Star Metric propuesta**: *Ventas netas recurrentes por canal social* (equilibra crecimiento y calidad de adquisición).

---

## 9. Requerimientos No Funcionales (resumen — detalle en TRD)
- Tiempo de carga < 2.5s en móvil (crítico: tráfico viene de apps sociales con in-app browsers)
- Diseño 100% mobile-first (>80% del tráfico social es móvil)
- Disponibilidad 99.9%
- Cumplimiento con protección de datos (manejo de datos personales, consentimiento WhatsApp/email marketing)
- Seguridad en manejo de pagos (PCI DSS vía Stripe, nunca almacenar datos de tarjeta propios)

---

## 10. Riesgos y Supuestos
- **Supuesto confirmado**: **Zernio** se usa como plataforma de mensajería WhatsApp/growth (no de logística). **enviatodo.com** se usa como agregador de paqueterías para envíos fuera de CDMX. Las entregas dentro de CDMX las realiza el propio negocio.
- **Supuesto a validar con el negocio**: contraentrega solo se ofrece en entregas locales CDMX; los envíos nacionales vía paquetería solo aceptan pago en línea (Stripe). Ver sección 5.2.1.
- **Riesgo**: alta tasa de rechazo/no-presentación en COD local (típico en LatAm) → mitigar con validación de dirección/teléfono antes de confirmar pedido, y confirmación por WhatsApp previa al despacho.
- **Riesgo**: capacidad operativa limitada del reparto propio en CDMX (una persona/equipo pequeño) puede convertirse en cuello de botella si las ventas escalan rápido por growth hacking → el plan de implementación debe considerar cuándo evaluar tercerizar también el reparto local (ej. 99minutos, Uber Flash) si el volumen lo justifica.
- **Riesgo**: dependencia de políticas cambiantes de Meta/TikTok Ads → diversificar canales desde fase 2.
- **Riesgo**: saturación de mensajes por WhatsApp puede generar bloqueo de número → Zernio opera sobre la WhatsApp Business Platform oficial (WABA), lo cual mitiga este riesgo, pero requiere respetar la regla de 24 horas y usar plantillas aprobadas por Meta para mensajes transaccionales.

---

## 11. Criterios de Éxito del MVP
- Checkout funcional con ambos métodos de pago en producción
- Confirmaciones automáticas funcionando (email + WhatsApp) en <2 min post-compra
- Dashboard de métricas AARRR operativo desde el día 1 de lanzamiento
- Al menos 3 elementos de neuromarketing activos y medibles vía A/B testing
- Capacidad de lanzar una landing page nueva para una campaña de ads en <1 día (sin developer)
