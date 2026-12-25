# Documento de Diseño UI/UX — Capital

**Versión:** 1.1 (detallado — Soft Brutalism + heurísticas, mapeado a `components/`)
**Concepto:** Estética Social-First, Conversión de Alto Impacto
**Documento relacionado:** PRD (§6 Neuromarketing), Frontend Next.js

Este documento define la gramática visual de Capital, integrando la **Heurística de Estética-Usabilidad** para maximizar la confianza del comprador social, y desarrollando el lenguaje visual concreto: **Soft Brutalism**.

---

## 1. Principios de Diseño (heurísticas — sin cambios de fondo, con ejemplo de aplicación)

| Heurística | Principio | Aplicación concreta en Capital |
|---|---|---|
| **Jakob's Law** | Familiaridad sobre novedad | Carrito arriba a la derecha, filtros laterales en catálogo, patrón estándar de e-commerce — el usuario es productivo desde el segundo 0 |
| **Ley de Fitts** (Touch-First) | Áreas de impacto grandes | CTA "Comprar" y "Agregar al carrito" con mínimo 48×48dp, ubicados en la zona de alcance del pulgar (mitad inferior de la pantalla en móvil) |
| **Ley de Hick** | Simplicidad cognitiva | Checkout de un solo paso (`checkout/page.tsx`), máximo 3 decisiones visibles a la vez (dirección → método de pago → confirmar) |
| **Umbral de Doherty** | Feedback < 400ms | Esqueletos/shimmers mientras carga `GET /catalog/products` o mientras se calcula `POST /checkout/quote` |
| **Postel's Law** (Resiliencia) | Aceptar variación de input | El checkout no debe bloquear por formato de teléfono no estándar o nombres largos — validación permisiva, normalización en backend |

---

## 2. Soft Brutalism — el lenguaje visual de Capital

### 2.1 ¿Qué es y por qué aquí?

**Brutalism** en diseño digital significa: bordes visibles y gruesos, sombras duras "offset" (desplazadas, no difuminadas), tipografía grande y directa, elementos que se sienten "construidos" en vez de "pulidos hasta desaparecer", alto contraste. Comunica **honestidad y confianza** — nada se esconde, todo se ve como es.

**Soft** modera esa crudeza para que no se sienta agresivo ni "indie experimental": esquinas redondeadas (no completamente cuadradas), paleta con colores suaves/pastel de fondo combinados con acentos de alto contraste, sombras offset más cortas y con blur mínimo (no cero), transiciones suaves en hover/tap.

**Por qué le sirve a Capital específicamente:**
- El PRD pide **confianza** (Ana, la "Compradora Social", desconfía de tiendas nuevas) → un diseño con bordes definidos y estructura visible se percibe como más sólido/confiable que un diseño minimalista genérico que "podría ser cualquier tienda".
- El PRD pide **jerarquía visual fuerte** para CTAs y elementos de neuromarketing (escasez, urgencia, anclaje) → Soft Brutalism es naturalmente un lenguaje de alto contraste y bloques bien definidos, ideal para que un badge de "Quedan 3" o un precio tachado *se noten* sin necesitar animación.
- Tráfico social / in-app browsers → tipografía grande y bloques claros se leen bien incluso en el viewport reducido de un in-app browser de Instagram/TikTok.

### 2.2 Tokens de diseño

```
Bordes:
  --border-width-default: 2px
  --border-width-emphasis: 3px      (CTAs primarios, badges de escasez/urgencia)
  --border-color: var(--ink-900)     (borde siempre en el color de texto principal, nunca gris genérico)

Radios:
  --radius-sm: 8px    (inputs, chips)
  --radius-md: 12px   (cards de producto, botones)
  --radius-lg: 20px   (contenedores grandes, modales, drawer del carrito)
  → nunca 0px (sería brutalism puro) ni >24px (perdería el carácter estructurado)

Sombras (offset, no blur difuso):
  --shadow-sm: 3px 3px 0px 0px var(--ink-900)
  --shadow-md: 5px 5px 0px 0px var(--ink-900)
  --shadow-hover: 2px 2px 0px 0px var(--ink-900)   (se "aplasta" al hacer tap/click — feedback táctil)

Color:
  --ink-900: #1A1A1A          (texto principal, bordes)
  --bg-base: #FAF7F2          (fondo cálido, no blanco puro — más cálido para social/moda)
  --brand-primary: #FF5A36    (CTA "Comprar ahora" — alto contraste, cumple heurística de color)
  --accent-scarcity: #FF8A00  (naranja vibrante — badges de escasez, según §3 de la v1.0 original)
  --accent-success: #16A34A   (confirmaciones, "compra verificada")
  --pastel-1..4: paleta de fondo suave para cards/categorías (rotación por categoría de producto)

Tipografía:
  --font-display: tipografía de trazo grueso para H1/H2/precios (ej. familia tipo "Space Grotesk"
                   o "General Sans" — grande, geométrica, con personalidad, no genérica tipo Inter para todo)
  --font-body: tipografía neutra de alta legibilidad para párrafos/descripciones
  --scale-price: peso 700-800, tamaño +20% sobre el resto del bloque de precio
                  (el precio de oferta manda visualmente, el precio tachado es --ink-900 al 40% opacidad)
```

### 2.3 Sistema de Componentes — Design System (mapeado a `components/`)

Esta sección reemplaza la versión general de la v1.0 con la implementación concreta, mapeada a la estructura real de `apps/frontend/components/` (ver Frontend Next.js §4).

#### `components/atoms/`
| Componente | Especificación Soft Brutalism |
|---|---|
| `Button` | Variante `primary`: fondo `--brand-primary`, borde `--border-width-emphasis` en `--ink-900`, `--shadow-md`, al presionar transición a `--shadow-hover` + desplazamiento 2px (efecto "botón físico"). Variante `secondary`: fondo `--bg-base`, mismo borde, sin relleno de color. Altura mínima 48px (Ley de Fitts) |
| `Input` | Etiqueta siempre visible arriba (nunca solo placeholder — accesibilidad + heurística de UI original), borde `--border-width-default`, focus → borde `--brand-primary` + sombra `--shadow-sm`. Validación: borde verde (`--accent-success`) en acierto, borde rojo con mensaje descriptivo debajo en error |
| `Badge` | Usado para escasez/urgencia/prueba social. Borde grueso, fondo sólido de alto contraste, texto en mayúsculas, tamaño pequeño pero peso 700 |
| `PriceTag` | Combina precio de oferta (grande, `--font-display`) + precio tachado (pequeño, `--ink-900` 40% opacidad, `text-decoration: line-through`) — implementa el anclaje de precio del PRD §6 directamente a nivel de átomo, para que **todas** las pantallas que muestren precio lo hagan consistente |
| `Spinner` / `Skeleton` | Cumple el Umbral de Doherty — todo fetch mayor a 200ms debe mostrar esqueleto con la misma forma/bordes que el contenido final (no un spinner genérico centrado) |

#### `components/molecules/`
| Componente | Especificación |
|---|---|
| `ProductCard` | Imagen con `--radius-md`, borde `--border-width-default`, `--shadow-sm` que crece a `--shadow-md` en hover (desktop) — usa `PriceTag` + `Badge` de escasez si `stock_quantity <= low_stock_threshold` |
| `StockBadge` | Badge naranja (`--accent-scarcity`) con copy dinámico: "Quedan {n} unidades" — solo se muestra si hay escasez real, nunca hardcodeado (coherente con el riesgo de "desconfianza por manipulación" del PRD §10) |
| `CountdownTimer` | Para cupones con `expires_at` — dígitos grandes en `--font-display`, siempre calculado contra un timestamp real del backend, nunca un countdown falso reiniciable |
| `QuantityStepper` | Botones +/- de mínimo 44×44dp, valor central en `--font-display` |
| `AddressForm` | Aplica Postel's Law: acepta variaciones de formato de teléfono/nombre, la validación estricta ocurre en backend (Pydantic), no bloquea al usuario mientras escribe |
| `CouponForm` | Input + botón inline, feedback inmediato contra `POST /promotions/coupons/validate` |

#### `components/organisms/` (ya existente — ampliar con)
| Componente | Especificación |
|---|---|
| `Header` / `Navbar` | Carrito arriba a la derecha con contador (Jakob's Law), fondo `--bg-base`, borde inferior `--border-width-default` |
| `CartDrawer` | Se abre desde la derecha, `--radius-lg` en el borde visible, lista de `CartLineItem`, `OrderSummary` con total siempre visible al fondo (sticky) |
| `CheckoutForm` | Un solo scroll vertical (Ley de Hick), secciones claramente separadas por bloques con `--shadow-sm` cada uno (dirección → envío → pago → resumen) |
| `ProductGrid` | Grid responsivo, mobile-first: 2 columnas en móvil, 3-4 en desktop |

#### `components/catalog/` (ya existente)
Galería de imágenes/video (RF-02, storytelling sensorial §6 PRD — priorizar video/UGC sobre fotos estáticas cuando exista el asset), selector de variante (talla/color) con estado de "sin stock" visualmente distinto (opacidad 40%, borde punteado), guía de tallas en modal/drawer.

#### Nuevo: `components/cart/`, `components/checkout/`, `components/admin/`
Ver Frontend Next.js §4 para el detalle de qué componente va en cada carpeta — este documento define **cómo se ven**, ese documento define **dónde viven en el código**.

---

## 3. Accesibilidad y Resiliencia

- **Contraste**: ratio mínimo 4.5:1 en todos los textos legibles — con la paleta `--ink-900` sobre `--bg-base` se cumple ampliamente; verificar los pasteles de fondo de categoría (§2.2) contra el texto que se les superponga.
- **Modo oscuro**: tonalidades desaturadas de la misma paleta (no un tema completamente distinto) — reduce fatiga visual en tráfico nocturno, consistente con que gran parte del tráfico social ocurre de noche.
- **Resiliencia (Postel's Law)**: el checkout debe aceptar variaciones en formato de teléfono/nombres largos sin bloquear la compra — la validación estricta vive en Pydantic (backend), el frontend es permisivo mientras el usuario escribe.

---

## 4. Mobile-First Real

Dado que el 80% del tráfico es móvil (PRD §9):
- Navegación tipo "Bottom Bar" para: Home, Catálogo, Carrito, Cuenta — reduce el recorrido del pulgar (Ley de Fitts) frente a un header con muchos íconos pequeños.
- Carga de imágenes WebP/AVIF con lazy loading (`next/image` ya resuelve esto en Next.js) — mantener LCP < 2.5s en in-app browsers (RNF del PRD §9 / TRD §5).
- Sin efectos de hover como única vía de interacción — todo debe ser ejecutable por tap, los estados de hover son un "bonus" de escritorio, no un requisito.
- Botones y CTAs con `--shadow-hover` (el aplastado de 2px) también deben dispararse en `:active` para móvil, no solo `:hover`, para que el feedback táctil exista en touch.

---

## 5. Checklist de coherencia visual antes de construir cada pantalla nueva

Antes de dar por terminada una página del listado en Frontend Next.js §3, verificar:

- [ ] ¿El CTA principal usa `Button` variante `primary` con `--shadow-md`?
- [ ] ¿Todo precio usa el átomo `PriceTag` (nunca un `<span>` suelto con el número)?
- [ ] ¿Hay al menos un elemento de neuromarketing visible y con dato real detrás (no hardcodeado)?
- [ ] ¿El estado de carga usa `Skeleton` con la misma forma del contenido final?
- [ ] ¿Los bordes son `--border-width-default` o `--border-width-emphasis`, nunca `0px` ni sombras difusas tipo `box-shadow: 0 4px 12px rgba(0,0,0,0.1)` (eso rompe el lenguaje Soft Brutalism y lo vuelve un e-commerce genérico)?
