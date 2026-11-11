# Portafolio Web — Jefferson Zambrano Chung

Portafolio profesional y CV interactivo construido con **Astro**, **TypeScript**, **Tailwind CSS**, **shadcn/ui** y **Framer Motion**, desplegado con **CI/CD en Cloudflare Pages** y backend serverless con **Cloudflare Pages Functions + Resend + Turnstile**.

## Stack Técnico

- **Frontend**: [Astro](https://astro.build/) (Islands Architecture + MDX nativo) + TypeScript (`strict`)
- **UI & Animaciones**: Tailwind CSS + componentes `shadcn/ui` (Radix UI) + Lucide Icons + Framer Motion
- **Backend Serverless**: Cloudflare Pages Function (`functions/api/contact.ts`) en `POST /api/contact`
- **Email Transaccional**: [Resend API](https://resend.com/)
- **Anti-Spam**: [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/)
- **CI/CD**: GitHub → Cloudflare Pages

## Estructura del Proyecto

```text
├── functions/
│   └── api/
│       └── contact.ts          # Endpoint POST /api/contact (Turnstile + Resend)
├── public/
│   ├── Cv.pdf                  # CV descargable
│   └── Perfil.jpeg             # Foto de perfil
├── src/
│   ├── components/
│   │   ├── ui/                 # Componentes shadcn/ui (Button, Card, Badge, Input, Select...)
│   │   ├── mdx/                # Bloques interactivos para casos de estudio MDX
│   │   └── *Section.tsx/.astro # Secciones modulares del portafolio
│   ├── content/
│   │   ├── config.ts           # Schema Zod para Astro Content Collections
│   │   └── projects/*.mdx      # Casos de estudio documentados en MDX
│   ├── data/
│   │   └── portfolio.ts        # Datos tipados de experiencia, proyectos y skills
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       ├── index.astro
│       └── projects/[slug].astro
├── astro.config.mjs
├── tailwind.config.mjs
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

## Despliegue en Cloudflare Pages

1. Conecta el repositorio de GitHub en **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Configura los parámetros de compilación:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Configura las variables de entorno en **Settings → Environment variables**:
   - `PUBLIC_TURNSTILE_SITE_KEY` (Site Key de Cloudflare Turnstile)
   - `TURNSTILE_SECRET_KEY` (Secret Key de Cloudflare Turnstile)
   - `RESEND_API_KEY` (API Key de Resend con dominio `jefferlol.online` verificado)
   - `TO_EMAIL` (`contact@jefferlol.online`)
   - `FROM_EMAIL` (`noreply@jefferlol.online`)
