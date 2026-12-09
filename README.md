# Portafolio Web — Jefferson Zambrano Chung

Portafolio profesional y CV interactivo construido con **Astro**, **TypeScript**, **Tailwind CSS**, **shadcn/ui** y **Framer Motion**, sincronizado con Notion (`Cv Conocimiento adquirido`), desplegado con **CI/CD en Cloudflare Pages** y backend serverless con **Cloudflare Pages Functions + Email Routing / Resend + R2 + OAuth**.

## Stack Técnico

- **Frontend**: [Astro](https://astro.build/) (Islands Architecture + MDX nativo) + TypeScript (`strict`)
- **UI & Animaciones**: Tailwind CSS + componentes `shadcn/ui` (Radix UI) + Lucide Icons + Framer Motion
- **Backend Serverless**: Cloudflare Pages Functions (`functions/api/*`)
- **Email & Alertas**: Cloudflare Native Email Routing (`CONTACT_EMAIL`), [Resend API](https://resend.com/) y alertas opcionales por Telegram Bot
- **Multimedia & Admin (`/admin`)**: Cloudflare R2 (`PORTFOLIO_MEDIA`) con soporte HTTP Range (`206 Partial Content`) + **Google OAuth 2.0** y **Cloudflare Zero Trust Access**
- **Fuente de Contenido**: Página Notion [`Cv Conocimiento adquirido`](https://app.notion.com/p/41ad889a6dca80c09fcfe7c5d808498b)

## Estructura del Proyecto

```text
├── functions/api/
│   ├── contact.ts              # POST /api/contact (Email Routing / Resend + Telegram)
│   ├── projects-media.ts       # GET /api/projects-media (manifiesto público)
│   ├── media/[[path]].ts       # GET /api/media/... (streaming R2 con HTTP Range)
│   ├── auth/
│   │   ├── google.ts           # Inicio de flujo Google OAuth 2.0
│   │   ├── callback.ts         # Callback OAuth + cookie HMAC HttpOnly
│   │   ├── logout.ts           # Cierre de sesión
│   │   └── me.ts               # Estado de sesión y configuración
│   └── admin/
│       └── media.ts            # POST/PATCH/DELETE multimedia en R2
├── public/
│   ├── Cv.pdf                  # CV descargable
│   └── Perfil.jpeg             # Foto de perfil
├── src/
│   ├── components/
│   │   ├── ProjectDemoModal.tsx # Modal animado con demo semi-técnica + galería
│   │   ├── QuickContactModal.tsx# Botón flotante y modal de contacto rápido
│   │   ├── AdminPanel.tsx      # Gestor /admin de imágenes y videos por proyecto
│   │   └── *Section.tsx/.astro # Secciones optimizadas para móvil y desktop
│   ├── content/projects/*.mdx  # Casos de estudio detallados en MDX
│   ├── data/portfolio.ts       # Perfil, experiencia, proyectos, skills y educación
│   ├── lib/edge/               # Utilidades Auth, JWT/HMAC y R2 Manifest
│   └── pages/
│       ├── index.astro
│       ├── admin.astro         # Panel privado /admin (noindex)
│       └── projects/[slug].astro
└── wrangler.toml
```

## Desarrollo Local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Configuración en Cloudflare Pages

1. **R2 Storage (para imágenes y videos en `/admin`):**
   - Crea un bucket R2 llamado `portfolio-media`.
   - En **Pages > Settings > Functions > R2 bucket bindings**, enlaza la variable `PORTFOLIO_MEDIA` al bucket `portfolio-media`.
2. **Email directo a Gmail (`jeffersonzambrano777@gmail.com`):**
   - **Opción A (Cloudflare Email Routing nativo, gratis):** Verifica `jeffersonzambrano777@gmail.com` en **Cloudflare Dashboard > Email > Email Routing > Destination addresses** y añade el binding `send_email` llamado `CONTACT_EMAIL` en **Pages > Settings > Functions**.
   - **Opción B (Resend):** Configura `RESEND_API_KEY`, `TO_EMAIL=jeffersonzambrano777@gmail.com` y `FROM_EMAIL=contacto@noreply.jefferlol.online`.
   - **Opcional (alerta instantánea al celular):** Configura `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`.
3. **Acceso seguro a `/admin`:**
   - **Google OAuth 2.0:** Crea credenciales OAuth en Google Cloud Console con URI de redirección `https://jefferlol.online/api/auth/callback` (y `http://localhost:8788/api/auth/callback` para pruebas locales) y define `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_SESSION_SECRET` y `ADMIN_EMAIL=jeffersonzambrano777@gmail.com`.
   - **Cloudflare Zero Trust Access (alternativa o complemento):** Protege `/admin` y `/api/admin/*` desde Cloudflare Zero Trust y configura `CF_ACCESS_TEAM_DOMAIN` y `CF_ACCESS_AUD`.
