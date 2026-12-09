export interface StatItem {
  value: string;
  label: string;
}

export interface MethodologyStep {
  step: string;
  title: string;
  description: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
}

export type ProjectCategory = 'cloud' | 'observability' | 'automation' | 'web';

export interface ProjectMediaItem {
  id: string;
  projectId: string;
  type: 'image' | 'video' | 'embed';
  url: string;
  r2Key?: string;
  caption?: string;
  isPrimary?: boolean;
  createdAt: string;
}

export interface ArchitectureNode {
  label: string;
  detail: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  category: ProjectCategory;
  featured?: boolean;
  caseStudySlug?: string;
  liveUrl?: string;
  repoUrl?: string;
  icon: 'globe' | 'activity' | 'cloud' | 'bot' | 'terminal' | 'server' | 'shield' | 'git';
  shortSummary: string;
  demoOverview: string;
  howItWorks: string[];
  architectureNodes: ArchitectureNode[];
  metrics: ProjectMetric[];
  bullets: string[];
  tags: string[];
  defaultMedia?: ProjectMediaItem[];
}

export interface SkillItem {
  name: string;
  highlighted?: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: 'code' | 'layers' | 'database' | 'repeat' | 'cloud' | 'sparkles' | 'network' | 'check';
  skills: SkillItem[];
}

export interface AcademicItem {
  degree: string;
  institution: string;
  period: string;
  status: string;
  highlight: string;
}

export interface CertificationItem {
  title: string;
  issuer?: string;
  badge: string;
  highlighted?: boolean;
  icon: string;
}

export const NOTION_SOURCE = {
  pageTitle: 'Cv Conocimiento adquirido',
  pageId: '41ad889a-6dca-80c0-9fcf-e7c5d808498b',
  referencePageId: '422d889a-6dca-8173-8dc8-fc1bec7c7775',
  lastSyncedAt: '2026-12-09',
} as const;

export const PROFILE = {
  name: 'Jefferson',
  lastName: 'Zambrano Chung',
  fullName: 'Jefferson Alexander Zambrano Chung',
  role: 'DevOps Engineer & Software Developer',
  tagline: 'Cloud Híbrida · Automatización · Observabilidad',
  status: 'Disponible para oportunidades',
  location: 'Lima, Perú',
  fullAddress: 'Ate, Lima, Perú',
  email: 'jeffersonzambrano777@gmail.com',
  phone: '+51 953 242 787',
  whatsappUrl: 'https://wa.me/51953242787',
  githubUrl: 'https://github.com/Jefferlol',
  repoUrl: 'https://github.com/Jefferlol/portfolio-cv',
  linkedinUrl: 'https://www.linkedin.com/in/jefferson-zambrano-chung-b945b0342/',
  websiteUrl: 'https://jefferlol.online',
  cvPath: '/Cv.pdf',
  photoPath: '/Perfil.jpeg',
} as const;

export const STATS: StatItem[] = [
  { value: '3+', label: 'Años' },
  { value: '25+', label: 'Tecnologías' },
  { value: '9.º', label: 'Ciclo Ing. SW' },
];

export const ABOUT_PARAGRAPHS: string[] = [
  'Estudiante de 9.º ciclo de Ingeniería de Software (UTP, promedio 18) y Bachiller Técnico en Desarrollo de Software (IDAT). Enfocado en cultura DevOps, infraestructura cloud híbrida y automatización de procesos en producción.',
  'Diseño y opero topologías reales conectando servidores Linux on-premise (Docker, Docker Swarm, Caddy, systemd) con Google Cloud mediante túneles WireGuard, proxy inverso con TLS wildcard y backups cifrados E2E con rclone + OAuth 2.0.',
  'Combino desarrollo backend (Python, Java Spring Boot, Node.js, C#/.NET) con Power Platform, n8n y agentes de IA (OpenClaw, Claude Code, DeepSeek, MCP), actuando como arquitecto de soluciones de extremo a extremo.',
];

export const WORK_METHODOLOGY: MethodologyStep[] = [
  {
    step: '01',
    title: 'Arquitectura',
    description: 'Delimito el problema, elijo stack y topología, y defino contratos técnicos.',
  },
  {
    step: '02',
    title: 'Ejecución IA',
    description: 'Delego implementación en agentes (OpenClaw, Claude Code, MCP) con control estricto.',
  },
  {
    step: '03',
    title: 'Validación',
    description: 'Verifico seguridad, TLS, recuperación ante fallos y métricas reales en producción.',
  },
];

export const ABOUT_HASHTAGS: string[] = [
  '#DevOps',
  '#CloudHíbrida',
  '#WireGuard',
  '#DockerSwarm',
  '#Cloudflare',
  '#n8n',
  '#AIAugmented',
  '#MCP',
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Practicante DevOps & Power Platform Developer',
    company: 'Grupo Rosaqui SAC',
    period: 'Ene 2025 — Actualidad',
    location: 'Lima, Perú · Híbrido',
    highlights: [
      'Soluciones Power Platform en producción: apps Power Apps y flujos Power Automate con aprobaciones y alertas.',
      'Automatización de procesos operativos con n8n, reduciendo tiempos de atención entre áreas.',
      'Administración de servidores Linux (Ubuntu Server) en producción: monitoreo, mantenimiento y despliegues Docker.',
      'Gestión y optimización de consultas en PostgreSQL y MySQL, además de sincronización SQL-Excel y reportes programados.',
      'Agentes de IA (DeepSeek, GPT) con acceso a herramientas y terminal para asistencia operativa y control de versiones GitFlow + Scrum.',
    ],
  },
  {
    role: 'Arquitecto & Desarrollador Full-Stack / Cloud Independiente',
    company: 'Proyectos Personales & Clientes',
    period: 'Ene 2023 — Actualidad',
    location: 'Lima, Perú',
    highlights: [
      'Infraestructura cloud híbrida homelab ↔ Google Cloud mediante túneles WireGuard, Caddy wildcard TLS, Cloudflare DNS y systemd.',
      'Sistemas de respaldo semanal cifrado E2E (rclone crypt + Google Cloud OAuth 2.0) para PostgreSQL, SQLite y Redis con SHA-256.',
      'Entrega continua sin agentes por sondeo Git (build atómico, lockfile diffing y rollback seguro) y paneles de observabilidad de red.',
      'APIs RESTful en Java (Spring Boot), Python y Node.js con pruebas JUnit/Mockito y documentación Swagger/OpenAPI.',
      'Chatbots WhatsApp con Evolution API + DeepSeek y despliegue web productivo para clientes (Hostal Thari, Gelly Studio, Sumaq Runakay).',
    ],
  },
];

export const PROJECT_CATEGORIES: { id: 'all' | 'featured' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'featured', label: 'Destacados' },
  { id: 'cloud', label: 'Cloud & Redes' },
  { id: 'observability', label: 'Observabilidad' },
  { id: 'automation', label: 'Automatización & IA' },
  { id: 'web', label: 'Web & CI/CD' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'gcloud-wireguard-infra',
    title: 'Infraestructura Multi-Sitio: Cloud Híbrida & WireGuard',
    subtitle: 'GCloud + Homelab Ubuntu + Caddy Wildcard TLS',
    date: '2026',
    category: 'cloud',
    featured: true,
    icon: 'cloud',
    shortSummary:
      'Servidor público en Google Cloud que termina TLS y enruta tráfico privado vía WireGuard hacia un homelab sin IP fija.',
    demoOverview:
      'Permite publicar múltiples aplicaciones y APIs alojadas en hardware físico local sin abrir puertos domésticos ni depender de IP pública fija, manteniendo aislamiento de red y recarga de configuración sin caída.',
    howItWorks: [
      'La VM pública en Google Cloud recibe el tráfico HTTPS en los puertos 80/443 y resuelve DNS con registro comodín en Cloudflare.',
      'Caddy emite y renueva certificados TLS wildcard automáticamente y reenvía el tráfico cifrado por el túnel WireGuard (~101 ms vía São Paulo).',
      'Se resolvieron colisiones entre capas de proxy mediante prioridades explícitas y preservación de cabeceras de protocolo (X-Forwarded-*).',
      'La edición de rutas restringidas se realiza mediante copia controlada con Docker y hot-reload, junto a recuperación automática vía systemd + alertas a Telegram.',
    ],
    architectureNodes: [
      { label: 'Cloudflare DNS', detail: 'Wildcard *.jefferlol.online + WAF' },
      { label: 'VM GCloud (Caddy)', detail: 'Terminación TLS + Reverse Proxy' },
      { label: 'Túnel WireGuard', detail: 'Enlace cifrado sin IP fija' },
      { label: 'Homelab Docker Swarm', detail: 'Servicios internos aislados' },
    ],
    metrics: [
      { label: 'Latencia túnel', value: '~101 ms' },
      { label: 'Puertos hogar', value: '0 abiertos' },
      { label: 'Certificados', value: 'Auto Wildcard' },
    ],
    bullets: [
      'Servidor público en Google Cloud que termina TLS y enruta hacia un host doméstico sin IP fija vía WireGuard.',
      'Certificados SSL automáticos delegados al proxy inverso Caddy con registro comodín DNS en Cloudflare.',
      'Resolución de colisiones entre capas de enrutamiento con prioridades explícitas y respeto de cabeceras.',
      'Auto-recuperación post-reinicio con systemd (WireGuard, Docker Swarm, OpenClaw, ngrok, DuckDNS) y alertas en Telegram.',
    ],
    tags: ['Google Cloud', 'WireGuard', 'Caddy', 'Docker Swarm', 'Cloudflare DNS', 'systemd'],
  },
  {
    id: 'netsleep-observability',
    title: 'NetSleep & Panel de Observabilidad de Red',
    subtitle: 'Telemetría en vivo, latencia, pérdida de paquetes y DNS 24h',
    date: '2026',
    category: 'observability',
    featured: true,
    caseStudySlug: 'netsleep-dashboard',
    icon: 'activity',
    shortSummary:
      'Panel de observabilidad que combina métricas de calidad de enlace (latencia/pérdida), consumo físico por dispositivo y consultas DNS 24h.',
    demoOverview:
      'Unifica en una sola interfaz los datos del router local y del servidor DNS para detectar caídas silenciosas, dispositivos activos sin tráfico DNS reciente y ventanas de inactividad ("sueño de red").',
    howItWorks: [
      'Un backend recolecta series temporales de latencia, pérdida de paquetes y disponibilidad junto a consultas REST normalizadas.',
      'La integración con el router utiliza autenticación por token de sesión contra su endpoint de topología para consolidar tasas de subida y bajada (bps–Gbps) y banda Wi-Fi (2.4/5 GHz).',
      'El frontend React + TypeScript + Recharts se compila como build estático servido desde el propio servicio para reducir superficie de fallo.',
      'El acceso productivo queda protegido con TLS automático, Basic Auth y enrutamiento privado sobre túnel WireGuard.',
    ],
    architectureNodes: [
      { label: 'Router & DNS Local', detail: 'Topología + métricas cada 15s' },
      { label: 'Backend REST / TS', detail: 'Auth token sesión + series temporales' },
      { label: 'UI Estática React', detail: 'Recharts + UTC → America/Lima' },
      { label: 'Acceso WireGuard', detail: 'TLS + Basic Auth en producción' },
    ],
    metrics: [
      { label: 'Refresco', value: 'Cada 15s' },
      { label: 'Escala tráfico', value: 'bps – Gbps' },
      { label: 'Despliegue', value: 'Build estático' },
    ],
    bullets: [
      'Panel de calidad de conexión con series temporales de latencia, pérdida de paquetes, disponibilidad y endpoints REST.',
      'Autenticación por token de sesión contra la API interna del router para consolidar subida/bajada por dispositivo.',
      'Histograma DNS de 24h (UTC → America/Lima) y separación entre build estático e interfaz servida desde el servicio.',
      'Validado en producción con TLS automático y Basic Auth sobre túnel WireGuard.',
    ],
    tags: ['React', 'TypeScript', 'Recharts', 'REST API', 'WireGuard', 'Observabilidad'],
  },
  {
    id: 'automated-backups-hardware',
    title: 'Backups Cifrados E2E & Control Remoto de Hardware',
    subtitle: 'rclone crypt + OAuth 2.0 + Wake-on-LAN HTTP',
    date: '2026',
    category: 'automation',
    featured: true,
    icon: 'shield',
    shortSummary:
      'Sistema resiliente de respaldos cifrados para bases de datos Docker y servicio HTTP en Python para encendido remoto (Wake-on-LAN) y USB.',
    demoOverview:
      'Protege la continuidad operativa del servidor local: respalda bases de datos en ejecución con verificación criptográfica hacia la nube y permite encender o controlar hardware físico de forma remota desde el móvil.',
    howItWorks: [
      'Cada semana Cron ejecuta un pipeline Bash que realiza volcados consistentes de PostgreSQL, SQLite y Redis dentro de contenedores Docker.',
      'Calcula sumas SHA-256 para garantizar integridad, rota copias locales y sube el archivo cifrado de extremo a extremo mediante rclone crypt autenticado por Google Cloud OAuth 2.0.',
      'Implementa manejadores trap en Bash para limpiar temporales y notificar fallos ante interrupciones, junto a guías de restauración ante desastres.',
      'En paralelo, un servicio HTTP en Python orquesta paquetes Wake-on-LAN y gestión de dispositivos USB integrando Linux, Windows y disparadores móviles.',
    ],
    architectureNodes: [
      { label: 'Docker DBs', detail: 'PostgreSQL · SQLite · Redis' },
      { label: 'Bash + SHA-256', detail: 'Extracción + trap resiliencia' },
      { label: 'rclone crypt', detail: 'Cifrado E2E + Google OAuth 2.0' },
      { label: 'Python HTTP WoL', detail: 'Encendido y USB multiplataforma' },
    ],
    metrics: [
      { label: 'Cifrado', value: 'E2E (crypt)' },
      { label: 'Integridad', value: 'SHA-256' },
      { label: 'Motores', value: 'PG · SQLite · Redis' },
    ],
    bullets: [
      'Respaldos semanales en Linux (Bash, Cron, rclone) con cifrado de extremo a extremo (crypt) y Google Cloud OAuth 2.0.',
      'Extracción consistente de PostgreSQL, SQLite y Redis en Docker con verificación SHA-256 y rotación local.',
      'Controles de recuperación automática (trap en Bash) y documentación de restauración ante desastres.',
      'Servicios HTTP en Python para Wake-on-LAN y gestión USB conectando servidores Linux, clientes Windows y móvil.',
    ],
    tags: ['Bash', 'rclone crypt', 'Google OAuth 2.0', 'PostgreSQL', 'Redis', 'Python WoL'],
  },
  {
    id: 'agentless-cd-polling',
    title: 'Entrega Continua sin Agentes (Build Atómico por Sondeo)',
    subtitle: 'GitOps ligero con timer de 1 min y conmutación atómica',
    date: '2026',
    category: 'web',
    featured: false,
    icon: 'git',
    shortSummary:
      'Pipeline CD propio sin runners pesados que detecta commits nuevos, compila en directorio temporal y conmuta artefactos sin downtime.',
    demoOverview:
      'Diseñado para servidores propios con recursos acotados (8 GB RAM): evita la sobrecarga de agentes CI permanentes y garantiza que un build roto nunca deje el sitio web caído o a medio publicar.',
    howItWorks: [
      'Un timer del sistema sondea el repositorio Git cada 60 segundos y solo dispara el pipeline si el hash del último commit cambió.',
      'Compara el lockfile de dependencias antes de ejecutar instalaciones, ahorrando minutos de compilación cuando solo cambia código fuente.',
      'Compila el artefacto dentro de un directorio temporal aislado; únicamente si el build termina con código 0 se realiza la conmutación atómica hacia producción.',
      'Si un commit falla, queda marcado para evitar bucles infinitos de reintento y todo queda registrado en un log auditable.',
    ],
    architectureNodes: [
      { label: 'Timer 60s', detail: 'Sondeo de nuevo commit en Git' },
      { label: 'Lockfile Diff', detail: 'Reinstala deps solo si cambia' },
      { label: 'Build Temporal', detail: 'Validación aislada antes de publicar' },
      { label: 'Swap Atómico', detail: 'Cero estados intermedios + log' },
    ],
    metrics: [
      { label: 'Cadencia', value: 'Polling 1 min' },
      { label: 'Riesgo caída', value: 'Build atómico' },
      { label: 'Agentes extra', value: '0 (Agentless)' },
    ],
    bullets: [
      'Despliegue sin agentes basado en timer que sondea el repositorio cada minuto y actúa solo ante commits nuevos.',
      'Build atómico en directorio temporal y conmutación del artefacto para evitar publicaciones parciales.',
      'Reinstalación condicional de dependencias únicamente cuando cambia el lockfile.',
      'Marcado de commits rotos para frenar bucles de reintento y trazabilidad completa en log auditable.',
    ],
    tags: ['GitOps', 'systemd Timer', 'Bash', 'Atomic Deploy', 'CI/CD', 'Linux'],
  },
  {
    id: 'ai-automation-sandbox',
    title: 'Agentes IA & Sandbox Aislado de Ejecución (n8n + OpenClaw)',
    subtitle: 'Red overlay sin puertos expuestos + Telegram & WhatsApp Bots',
    date: '2026',
    category: 'automation',
    featured: false,
    icon: 'bot',
    shortSummary:
      'Orquestación de agentes IA (OpenClaw, n8n, DeepSeek) con ejecución de código aislada en stack independiente sobre red overlay.',
    demoOverview:
      'Resuelve la limitación de contenedores privilegiados separando el runner de código en un stack aislado accesible solo por DNS interno y cabeceras secretas, potenciando flujos de WhatsApp y Telegram.',
    howItWorks: [
      'Al detectar que el orquestador principal no admitía contenedores privilegiados, se desplegó el sandbox de nodos de código como stack independiente.',
      'Los flujos de n8n resuelven el runner mediante DNS interno en red overlay, sin publicar puertos hacia el host.',
      'Cada endpoint valida secretos por cabecera desde variables de entorno restringidas y verifica la salud entre API y runner.',
      'Soporta bots bidireccionales en WhatsApp (Evolution API + DeepSeek) y OpenClaw en Ubuntu Server conectado a Telegram (@JefferlolOpen_bot) con resúmenes diarios por cron.',
    ],
    architectureNodes: [
      { label: 'Telegram / WhatsApp', detail: 'OpenClaw + Evolution API' },
      { label: 'n8n & DeepSeek', detail: 'Orquestación de flujos y LLM' },
      { label: 'Red Overlay DNS', detail: '0 puertos expuestos al host' },
      { label: 'Sandbox Runner', detail: 'Stack aislado + Auth por header' },
    ],
    metrics: [
      { label: 'Exposición host', value: '0 puertos' },
      { label: 'Canales', value: 'WhatsApp + TG' },
      { label: 'Seguridad', value: 'Header + Env' },
    ],
    bullets: [
      'Sandbox de nodos de código desplegado como stack independiente sobre red superpuesta con DNS interno.',
      'Gestión de secretos por servicio en variables restringidas, autenticación por cabecera y health checks de runner.',
      'Workflows n8n + Evolution API + DeepSeek para atención automatizada bidireccional por WhatsApp.',
      'OpenClaw AI Agent operando en Ubuntu Server conectado a Telegram (@JefferlolOpen_bot) y WebChat.',
    ],
    tags: ['n8n', 'OpenClaw', 'Docker Overlay', 'DeepSeek', 'Evolution API', 'Telegram Bot'],
  },
  {
    id: 'jefferlol-platform',
    title: 'Plataforma Web & Gestor Multimedia Edge (jefferlol.online)',
    subtitle: 'Astro Islands + Cloudflare Pages, R2, OAuth & Email Routing',
    date: '2026',
    category: 'web',
    featured: false,
    caseStudySlug: 'jefferlol-platform',
    liveUrl: 'https://jefferlol.online',
    repoUrl: 'https://github.com/Jefferlol/portfolio-cv',
    icon: 'globe',
    shortSummary:
      'Portafolio estático de costo $0 con backend serverless en Cloudflare Functions, contacto directo al correo, galería R2 y panel /admin con OAuth.',
    demoOverview:
      'Integra un frontend ultrarrápido en Astro con capacidades dinámicas en el edge de Cloudflare para recibir mensajes directo al correo y gestionar imágenes/videos de cada proyecto desde un panel protegido.',
    howItWorks: [
      'Astro genera HTML estático ligero e hidrata solo islas interactivas de React (modales animados, filtros móviles y panel admin).',
      'El formulario de contacto envía peticiones a /api/contact en Cloudflare Pages Functions, despachando notificaciones directas a Gmail sin servidores propios.',
      'El panel /admin valida identidad mediante Google OAuth 2.0 o Cloudflare Zero Trust Access (restringido a un único correo administrador).',
      'Las imágenes y videos subidos se almacenan en Cloudflare R2 y se sirven con soporte HTTP Range (206 Partial Content) para reproducción fluida.',
    ],
    architectureNodes: [
      { label: 'Astro + React', detail: 'Static + Islands + Framer Motion' },
      { label: 'Pages Functions', detail: '/api/contact + /api/auth/*' },
      { label: 'OAuth / CF Access', detail: 'Sesión HMAC HttpOnly en /admin' },
      { label: 'Cloudflare R2', detail: 'Imágenes/Videos + streaming Range' },
    ],
    metrics: [
      { label: 'Costo base', value: '$0 / mes' },
      { label: 'Media Store', value: 'Cloudflare R2' },
      { label: 'Despliegue', value: 'GitHub → Pages' },
    ],
    bullets: [
      'Arquitectura Astro + React + Tailwind + shadcn/ui optimizada para lectura rápida en móvil y desktop.',
      'Endpoint serverless POST /api/contact con soporte Cloudflare Email Routing, Resend y alertas opcionales a Telegram.',
      'Panel seguro /admin autenticado con Google OAuth / Cloudflare Access para subir imágenes y videos a Cloudflare R2.',
      'Flujo asistido por Notion MCP ("Cv Conocimiento adquirido") para transformar avances reales en casos del portafolio.',
    ],
    tags: ['Astro', 'TypeScript', 'Cloudflare Pages', 'Cloudflare R2', 'OAuth 2.0', 'Tailwind CSS'],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'cloud-net',
    title: 'Cloud & Redes',
    icon: 'cloud',
    skills: [
      { name: 'Cloudflare (DNS, Pages, R2, Email)', highlighted: true },
      { name: 'Google Cloud (GCloud)', highlighted: true },
      { name: 'WireGuard VPN', highlighted: true },
      { name: 'Caddy (Wildcard TLS)', highlighted: true },
      { name: 'Microsoft Azure' },
      { name: 'ngrok / NAT Traversal' },
      { name: 'Easypanel' },
      { name: 'Ubuntu Server / Linux' },
      { name: 'CCNAv7 & Packet Tracer' },
    ],
  },
  {
    id: 'devops-cd',
    title: 'DevOps, Backups & CI/CD',
    icon: 'repeat',
    skills: [
      { name: 'Docker & Docker Swarm', highlighted: true },
      { name: 'rclone crypt (Backups E2E)', highlighted: true },
      { name: 'Bash / Cron / systemd', highlighted: true },
      { name: 'GitOps & Atomic Deploy', highlighted: true },
      { name: 'Kubernetes' },
      { name: 'Jenkins' },
      { name: 'Git / GitHub / GitFlow' },
      { name: 'Grafana & Prometheus' },
    ],
  },
  {
    id: 'ai-auto',
    title: 'IA Aplicada & Automatización',
    icon: 'sparkles',
    skills: [
      { name: 'n8n (Workflows & Webhooks)', highlighted: true },
      { name: 'MCP (Model Context Protocol)', highlighted: true },
      { name: 'Agentes IA (OpenClaw, Claude Code)', highlighted: true },
      { name: 'Gemini & DeepSeek', highlighted: true },
      { name: 'Power Apps & Power Automate', highlighted: true },
      { name: 'Power BI' },
      { name: 'Evolution API (WhatsApp)' },
      { name: 'Telegram Bots' },
    ],
  },
  {
    id: 'langs',
    title: 'Lenguajes',
    icon: 'code',
    skills: [
      { name: 'Python', highlighted: true },
      { name: 'TypeScript', highlighted: true },
      { name: 'Java', highlighted: true },
      { name: 'JavaScript' },
      { name: 'C#' },
      { name: 'Kotlin' },
      { name: 'SQL / Bash' },
    ],
  },
  {
    id: 'frameworks',
    title: 'Frontend & Backend',
    icon: 'layers',
    skills: [
      { name: 'Astro', highlighted: true },
      { name: 'React', highlighted: true },
      { name: 'Spring Boot', highlighted: true },
      { name: 'Node.js', highlighted: true },
      { name: 'Tailwind CSS & shadcn/ui' },
      { name: 'Framer Motion' },
      { name: '.NET' },
      { name: 'Vite' },
    ],
  },
  {
    id: 'data-qa',
    title: 'Bases de Datos, APIs & QA',
    icon: 'database',
    skills: [
      { name: 'PostgreSQL', highlighted: true },
      { name: 'MySQL', highlighted: true },
      { name: 'Redis & SQLite', highlighted: true },
      { name: 'SQL Server & Oracle SQL' },
      { name: 'REST, SOAP & Swagger' },
      { name: 'JUnit & Mockito' },
      { name: 'Scrum & Kanban' },
    ],
  },
];

export const ACADEMIC_EDUCATION: AcademicItem[] = [
  {
    degree: 'Ingeniería de Software',
    institution: 'Universidad Tecnológica del Perú (UTP)',
    period: 'En curso · 9.º ciclo',
    status: 'Promedio 18',
    highlight: 'Arquitectura de software, cloud, calidad e ingeniería de sistemas.',
  },
  {
    degree: 'Bachiller Técnico en Desarrollo de Software',
    institution: 'Instituto IDAT · Lima, Perú',
    period: '2023 – 2025 (Concluido)',
    status: 'Egresado',
    highlight: 'Ciclo 6/6 completado: POO, MVC, bases de datos y redes.',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'CCNAv7: Intro to Networks', issuer: 'Cisco Networking Academy', badge: 'Certificado', highlighted: true, icon: 'network' },
  { title: 'Infraestructura Cloud Híbrida', issuer: 'GCloud + WireGuard + Caddy', badge: 'Producción', highlighted: true, icon: 'cloud' },
  { title: 'Backups E2E & Linux Ops', issuer: 'Ubuntu, systemd, rclone, Cron', badge: 'Producción', highlighted: true, icon: 'server' },
  { title: 'Agentes IA & MCP', issuer: 'Gemini, Claude Code, OpenClaw', badge: 'Aplicado', highlighted: true, icon: 'bot' },
  { title: 'Power Platform Suite', issuer: 'Power Apps, Automate & Power BI', badge: 'Producción', highlighted: true, icon: 'layout' },
  { title: 'Automatización con n8n', issuer: 'Workflows, Webhooks & Sandbox', badge: 'Producción', highlighted: true, icon: 'terminal' },
  { title: 'Proxy Inverso & DNS Edge', issuer: 'Cloudflare, Caddy, ngrok', badge: 'Producción', icon: 'shield' },
  { title: 'Spring Boot & C#/.NET', issuer: 'APIs RESTful & POO/SOLID', badge: 'Certificado', icon: 'coffee' },
  { title: 'APIs REST, SOAP & Swagger', issuer: 'Integración y contratos', badge: 'Certificado', icon: 'api' },
  { title: 'JUnit & Mockito', issuer: 'Pruebas unitarias automatizadas', badge: 'Certificado', icon: 'bug' },
  { title: 'PostgreSQL, MySQL & Redis', issuer: 'Modelado y optimización', badge: 'Certificado', icon: 'database' },
  { title: 'Microsoft Azure', issuer: 'Servicios cloud y fundamentos', badge: 'Fundamentos', icon: 'cloud' },
  { title: 'Docker & Docker Swarm', issuer: 'Orquestación y redes overlay', badge: 'Producción', icon: 'layers' },
  { title: 'Scrum & Kanban', issuer: 'Metodologías ágiles', badge: 'Certificado', icon: 'layers' },
];
