<p align="center">
  <h1 align="center">🛍️ Capital — E-commerce</h1>
  <p align="center">
    Tienda en línea de ropa, social-first, construida sobre Neuromarketing, Growth Hacking y Lean Startup.
  </p>
</p>

<p align="center">
  <img alt="status" src="https://img.shields.io/badge/status-en%20desarrollo-yellow">
  <img alt="license" src="https://img.shields.io/badge/license-privado-lightgrey">
  <img alt="python" src="https://img.shields.io/badge/python-%3E%3D3.11-blue">
  <img alt="fastapi" src="https://img.shields.io/badge/backend-FastAPI-009688">
</p>

---

## 📖 Descripción

**Capital** es una plataforma de e-commerce enfocada en la venta de ropa a través de tráfico proveniente de **Facebook, Instagram y TikTok**. Permite compras en línea (**Stripe**) y contraentrega (solo entregas locales en CDMX), con confirmaciones automáticas por **correo electrónico y WhatsApp**, y está diseñada desde cero con principios de **neuromarketing** (escasez, urgencia, prueba social, anclaje de precio) para maximizar conversión, mecanismos de **growth hacking** (referidos, auto-publicación social, comment-to-DM) para escalar adquisición, y un enfoque de **Lean Startup** (métricas AARRR, experimentación continua) para validar qué funciona.

📄 Documentación completa del producto y la arquitectura en [`/docs`](./docs):
- [`01-PRD.md`](./docs/01-PRD.md) — Requerimientos de producto
- [`02-TRD.md`](./docs/02-TRD.md) — Requerimientos técnicos y arquitectura
- [`03-Esquema-Backend.md`](./docs/03-Esquema-Backend.md) — Modelo de datos y DDL
- [`04-Plan-Implementacion.md`](./docs/04-Plan-Implementacion.md) — Roadmap por fases

## ✨ Funcionalidades principales

- 🛒 Catálogo, carrito y **checkout de un solo paso**
- 💳 Pago en línea con **Stripe** (tarjeta, Apple Pay, Google Pay)
- 💵 **Contraentrega** en entregas locales CDMX (reparto propio)
- 📦 Envíos foráneos vía **enviatodo.com** (cliente elige paquetería)
- 📍 Cálculo automático de tarifa local por distancia (geocoding + tabla configurable)
- 📧 / 📲 Confirmaciones automáticas por **email** y **WhatsApp** (vía Zernio)
- 📣 Auto-publicación de productos/ofertas en **Facebook, Instagram y TikTok**
- 💬 Automatización **comentario → DM/WhatsApp** para convertir engagement social en ventas
- 🎯 Elementos de **neuromarketing** medibles vía A/B testing (escasez, urgencia, prueba social)
- 📊 Dashboard de métricas **AARRR** (Lean Startup)
- 🎁 Sistema de cupones y **programa de referidos**

## 🧱 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | Next.js (React) + Tailwind CSS |
| Backend | **Python + FastAPI** (async, Pydantic v2) |
| ORM / Migraciones | SQLAlchemy 2.0 (async) + Alembic |
| Base de datos | PostgreSQL |
| Cache / Colas | Redis + Celery |
| Servidor ASGI | Uvicorn + Gunicorn |
| Pagos | Stripe |
| Envíos nacionales | API privada de enviatodo.com |
| Geocoding / distancia | Google Maps Platform |
| WhatsApp / Growth Social | API de Zernio |
| Email transaccional | Resend / SendGrid |
| Analítica | GA4, Meta CAPI, TikTok Events API |

> Detalle completo de justificación de stack en [`02-TRD.md`](./docs/02-TRD.md).

## 📂 Estructura del Repositorio

```
.
├── apps/
│   ├── frontend/                    # Frontend Next.js (catálogo, checkout, landings)
│   └── api/                     # Backend FastAPI
│       ├── app/
│       │   ├── main.py            # instancia FastAPI, registro de routers
│       │   ├── core/               # config, database, security
│       │   ├── models/             # modelos SQLAlchemy
│       │   ├── schemas/            # esquemas Pydantic
│       │   ├── modules/            # catalog, cart, checkout, orders, payments,
│       │   │                       # shipping, users, notifications, growth, admin
│       │   └── workers/            # tareas Celery (notificaciones, webhooks)
│       ├── alembic/                # migraciones de base de datos
│       ├── tests/                  # pytest
│       └── pyproject.toml
├── packages/
│   └── ui/                       # Componentes UI compartidos (opcional)
├── docs/                           # PRD, TRD, esquema de backend, plan de implementación
├── .github/
│   └── workflows/                    # CI/CD (GitHub Actions)
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Empezando

### Prerrequisitos
- Node.js ≥ 20 (frontend)
- Python ≥ 3.11 (backend)
- [uv](https://docs.astral.sh/uv/) o Poetry para dependencias de Python
- pnpm (o npm/yarn) para el frontend
- Docker y Docker Compose (para Postgres + Redis locales)
- Cuentas/credenciales de: Stripe, enviatodo.com, Zernio, Google Maps Platform, Resend/SendGrid

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/<tu-usuario>/capital.git
cd capital

# Levantar servicios locales (Postgres + Redis)
docker compose up -d

# Copiar variables de entorno y completarlas
cp .env.example .env

# ── Backend (FastAPI) ──────────────────────────────────
cd apps/api
uv sync                       # o: poetry install
uv run alembic upgrade head    # correr migraciones
uv run python -m app.seed       # cargar datos iniciales (seed)
uv run uvicorn app.main:app --reload --port 4000

# ── Frontend (Next.js) ─────────────────────────────────
cd ../../apps/web
pnpm install
pnpm dev
```

La app quedará disponible en:
- Frontend: `http://localhost:3000`
- API: `http://localhost:4000`
- Documentación interactiva de la API (Swagger UI, autogenerada por FastAPI): `http://localhost:4000/docs`

### Variables de Entorno (resumen)

Ver `.env.example` para la lista completa. Las más relevantes:

```bash
DATABASE_URL=
REDIS_URL=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

ENVIATODO_API_KEY=
ENVIATODO_API_SECRET=

ZERNIO_API_KEY=
ZERNIO_WHATSAPP_ACCOUNT_ID=
ZERNIO_PROFILE_ID=

GOOGLE_MAPS_API_KEY=

RESEND_API_KEY=
# o SENDGRID_API_KEY=

META_PIXEL_ID=
TIKTOK_PIXEL_ID=
GA4_MEASUREMENT_ID=
```

> ⚠️ Nunca subas el archivo `.env` real al repositorio. Ya está incluido en `.gitignore`.

## 🧪 Testing

```bash
# Backend (desde apps/api)
uv run pytest                     # unit tests
uv run pytest tests/e2e            # end-to-end (checkout, webhooks)

# Frontend (desde apps/web)
pnpm test
```

Los flujos de **pago (Stripe)** y **webhooks (Stripe, enviatodo.com, Zernio)** deben probarse siempre en modo sandbox/test antes de cualquier merge a `main`.

## 🌱 Convenciones de Ramas y Commits

- `main` → producción
- `staging` → ambiente de pruebas
- `feature/<nombre>` → nuevas funcionalidades
- `fix/<nombre>` → corrección de bugs
- Commits siguiendo [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, etc.)

## 🗺️ Roadmap

El desarrollo sigue un enfoque incremental por fases (detalle completo en [`04-Plan-Implementacion.md`](./docs/04-Plan-Implementacion.md)):

- [ ] **Fase 0** — Fundaciones e integraciones (Stripe, enviatodo.com, Zernio, Google Maps)
- [ ] **Fase 1** — MVP transaccional (catálogo, checkout, pagos, confirmaciones)
- [ ] **Fase 2** — Growth Engine (referidos, auto-publicación social, comment-to-DM)
- [ ] **Fase 3** — Optimización y escalado continuo (A/B testing, cohortes, automatizaciones)

## 🤝 Contribuir

1. Crea una rama a partir de `staging`: `git checkout -b feature/nombre-feature`
2. Haz commit de tus cambios siguiendo Conventional Commits
3. Abre un Pull Request hacia `staging` describiendo el cambio
4. Espera revisión antes de mergear

## 📄 Licencia

Proyecto privado — todos los derechos reservados. *(Actualiza esta sección según corresponda.)*