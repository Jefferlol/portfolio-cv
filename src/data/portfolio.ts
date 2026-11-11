export interface StatItem {
  value: string;
  label: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  featured?: boolean;
  caseStudySlug?: string;
  liveUrl?: string;
  repoUrl?: string;
  icon: 'globe' | 'activity' | 'cloud' | 'bot' | 'terminal' | 'server';
  bullets: string[];
  tags: string[];
}

export interface SkillItem {
  name: string;
  highlighted?: boolean;
}

export interface SkillCategory {
  title: string;
  icon: 'code' | 'layers' | 'database' | 'repeat' | 'cloud' | 'sparkles' | 'network' | 'check';
  skills: SkillItem[];
}

export interface CertificationItem {
  title: string;
  issuer?: string;
  badge: string;
  highlighted?: boolean;
  icon: string;
}

export const PROFILE = {
  name: 'Jefferson',
  lastName: 'Zambrano Chung',
  fullName: 'Jefferson Alexander Zambrano Chung',
  role: 'DevOps Engineer & Software Developer',
  tagline: 'Automatización · Cloud · Infraestructura',
  status: 'Disponible para oportunidades',
  location: 'Ate, Lima · Perú',
  fullAddress: 'Av Pedro Ruiz Gallo 2991, Ate, Lima, Perú',
  email: 'contact@jefferlol.online',
  outlookEmail: 'Jeffersonzambranoch_01@outlook.com',
  phone: '+51 953 242 787',
  whatsappUrl: 'https://wa.me/51953242787',
  githubUrl: 'https://github.com/Jefferlol',
  repoUrl: 'https://github.com/Jefferlol/portfolio-cv',
  linkedinUrl: 'https://www.linkedin.com/in/jefferson-alexander-zambrano-chung-b945b0342/',
  websiteUrl: 'https://jefferlol.online',
  cvPath: '/Cv.pdf',
  photoPath: '/Perfil.jpeg',
} as const;

export const STATS: StatItem[] = [
  { value: '3+', label: 'Años' },
  { value: '25+', label: 'Tecnologías' },
  { value: '20+', label: 'Proyectos' },
];

export const ABOUT_PARAGRAPHS: string[] = [
  'Bachiller Técnico en Desarrollo de Software y actual estudiante de Ingeniería de Software. Apasionado por la cultura DevOps, la automatización de procesos y las herramientas en la nube.',
  'Experiencia construyendo sistemas CRUD, automatizando flujos, creando chatbots con IA y consumiendo servicios web REST y SOAP. Manejo Spring Boot, Python, React/TypeScript, Azure, Docker y Kubernetes.',
  'Implemento infraestructura cloud real con GCloud + WireGuard, despliego Easypanel + n8n, orquesto contenedores con Docker Swarm y configuro dominios en Cloudflare con SSL/TLS, Email Routing y CI/CD en Cloudflare Pages.',
  'Me caracterizo por mi adaptabilidad, aprendizaje constante y mentalidad colaborativa. Busco crecer como DevOps Engineer en un equipo que valore la automatización, la observabilidad y la mejora continua.',
];

export const ABOUT_HASHTAGS: string[] = [
  '#DevOps',
  '#Cloud',
  '#Automation',
  '#GCloud',
  '#Cloudflare',
  '#Docker',
  '#Kubernetes',
  '#AIAugmented',
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Practicante DevOps & Power Platform Developer',
    company: 'Grupo Rosaqui SAC',
    period: 'Ene 2025 — Actualidad',
    location: 'Lima, Perú · Híbrido',
    highlights: [
      'Automatización de procesos con PowerApps y SharePoint',
      'Desarrollo de herramientas y scripts con Python y Power Platform',
      'Integración de servicios y automatización de reportes operativos',
      'Soporte en infraestructura y entornos DevOps',
    ],
  },
  {
    role: 'Desarrollador de Proyectos Académicos y Personales',
    company: 'Autodidacta · Freelance',
    period: 'Ene 2023 — Actualidad',
    location: 'Lima, Perú',
    highlights: [
      'Sistemas CRUD con Java, Spring Boot y Oracle SQL Developer',
      'Sistema POS con control de stock y escaneo de productos en Python',
      'Interfaces gráficas de escritorio con PySide2 y Apache NetBeans',
      'Consumo e implementación de servicios web REST y SOAP',
      'Pruebas unitarias automatizadas con JUnit y Mockito',
      'Integración de bases de datos: SQL Server, MySQL, PostgreSQL y H2',
      'Entornos CI/CD con Jenkins, Docker, Kubernetes y Cloudflare Pages',
      'Automatización y chatbots con IA mediante n8n y DeepSeek',
    ],
  },
  {
    role: 'Egresado en Desarrollo de Software',
    company: 'Instituto IDAT',
    period: '2023 — 2025',
    location: 'Lima, Perú',
    highlights: [
      'Ciclo 6 de 6 — Egresado. Formación integral en ingeniería de software, arquitectura MVC, bases de datos y redes.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'jefferlol-platform',
    title: 'Plataforma Web & Gestión de Infraestructura Cloud',
    subtitle: 'jefferlol.online',
    date: 'May 2026',
    featured: true,
    caseStudySlug: 'jefferlol-platform',
    liveUrl: 'https://jefferlol.online',
    repoUrl: 'https://github.com/Jefferlol/portfolio-cv',
    icon: 'globe',
    bullets: [
      'Diseñé e implementé la arquitectura de un sitio web optimizado para rendimiento y seguridad perimetral, reduciendo tiempos de carga y costos operativos a $0.',
      'Flujos de desarrollo asistido por IA (AI-Augmented Development) para especificación, generación y adaptación ágil de componentes modernos en Astro, React, shadcn/ui y formularios.',
      'Infraestructura perimetral en Cloudflare: resolución de DNS, certificados SSL/TLS, Email Routing corporativo (contact@jefferlol.online), Turnstile anti-spam y mitigación de tráfico.',
      'Pipeline CI/CD vinculando GitHub con Cloudflare Pages para compilación y preview deployments automáticos en cada push.',
    ],
    tags: [
      'Astro',
      'TypeScript',
      'Cloudflare Pages',
      'Cloudflare Suite',
      'Turnstile',
      'Resend',
      'AI-Augmented Dev',
      'CI/CD',
    ],
  },
  {
    id: 'netsleep-dashboard',
    title: 'NetSleep Dashboard',
    subtitle: 'Monitoreo de Red & Ancho de Banda en Tiempo Real',
    date: '2026',
    featured: true,
    caseStudySlug: 'netsleep-dashboard',
    icon: 'activity',
    bullets: [
      'Interfaz web en React + TypeScript + Tailwind CSS + Recharts para monitorear en tiempo real dispositivos activos en red local, dominios consultados y consumo físico de ancho de banda.',
      'Auto-refresco cada 15s y proxy configurado en Vite para bypass limpio de CORS contra la API local del router/DNS.',
      'Histograma DNS de 24h con conversión precisa de zonas horarias (UTC → America/Lima) y manejo defensivo de payloads heterogéneos.',
      'Evolucionó de monitor DNS con detección de periodos de inactividad ("sueño de red") a telemetría en vivo (bps–Gbps, banda Wi-Fi y dispositivos activos sin tráfico DNS reciente).',
    ],
    tags: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Recharts',
      'Proxy CORS',
      'Real-Time Telemetry',
    ],
  },
  {
    id: 'gcloud-wireguard',
    title: 'Bridge GCloud + WireGuard',
    date: 'May 2026',
    icon: 'cloud',
    bullets: [
      'Túnel VPN encriptado entre VM en Google Cloud (e2-micro, us-central1-a) y servidor físico local on-premise.',
      'Exposición segura de servicios internos evitando abrir puertos domésticos y manteniendo baja latencia (~101 ms vía São Paulo).',
    ],
    tags: ['Google Cloud', 'WireGuard', 'VPN', 'Networking'],
  },
  {
    id: 'ai-n8n-whatsapp',
    title: 'AI Agent + n8n + Chatbot WhatsApp',
    date: 'May 2026',
    icon: 'bot',
    bullets: [
      'Despliegue de Easypanel con n8n (automatización low-code) y Evolution API para integración bidireccional con WhatsApp.',
      'Workflow automatizado conectado a DeepSeek para respuestas contextuales con IA y orquestación de tareas.',
    ],
    tags: ['n8n', 'Easypanel', 'DeepSeek', 'Evolution API', 'WhatsApp'],
  },
  {
    id: 'openclaw-telegram',
    title: 'OpenClaw AI Agent + Telegram Bot',
    date: 'May 2026',
    icon: 'terminal',
    bullets: [
      'Instalación y operación de OpenClaw AI Agent sobre Ubuntu Server físico (i3 3110M, 8 GB RAM) conectado a Telegram (@JefferlolOpen_bot) y WebChat.',
      'Cron diario automatizado de noticias de IA con resumen estructurado mediante modelos de lenguaje.',
    ],
    tags: ['OpenClaw', 'Telegram Bot', 'AI Agent', 'systemd', 'Cron'],
  },
  {
    id: 'onpremise-infra',
    title: 'Infraestructura & Automatización On-Premise',
    date: 'May 2026',
    icon: 'server',
    bullets: [
      'Auto-recuperación post-reinicio mediante systemd (WireGuard, Docker Swarm, OpenClaw, ngrok, DuckDNS) con alerta automática a Telegram.',
      'Orquestación de contenedores con Docker Swarm + Caddy (wildcard SSL automático), proxy inverso y almacenamiento compartido Samba en red local.',
    ],
    tags: ['Docker Swarm', 'Caddy', 'ngrok', 'DuckDNS', 'Samba', 'Ubuntu Server'],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Lenguajes',
    icon: 'code',
    skills: [
      { name: 'Java' },
      { name: 'Python' },
      { name: 'TypeScript', highlighted: true },
      { name: 'JavaScript' },
      { name: 'C#' },
      { name: 'Kotlin' },
      { name: 'HTML/CSS' },
    ],
  },
  {
    title: 'Frontend & Frameworks',
    icon: 'layers',
    skills: [
      { name: 'Astro', highlighted: true },
      { name: 'React', highlighted: true },
      { name: 'Tailwind CSS', highlighted: true },
      { name: 'shadcn/ui', highlighted: true },
      { name: 'Framer Motion' },
      { name: 'Spring Boot', highlighted: true },
      { name: 'Vite' },
      { name: '.NET' },
      { name: 'PySide2' },
    ],
  },
  {
    title: 'DevOps & CI/CD',
    icon: 'repeat',
    skills: [
      { name: 'Docker', highlighted: true },
      { name: 'Docker Swarm', highlighted: true },
      { name: 'Kubernetes', highlighted: true },
      { name: 'Jenkins', highlighted: true },
      { name: 'Cloudflare Pages CI/CD', highlighted: true },
      { name: 'Git / GitHub' },
      { name: 'Grafana' },
      { name: 'Prometheus' },
    ],
  },
  {
    title: 'Cloud & Redes',
    icon: 'cloud',
    skills: [
      { name: 'Cloudflare Suite (DNS, SSL, Pages, Email Routing)', highlighted: true },
      { name: 'Google Cloud (GCloud)', highlighted: true },
      { name: 'Microsoft Azure', highlighted: true },
      { name: 'Registros DNS (A, CNAME, TXT, MX)' },
      { name: 'WireGuard VPN' },
      { name: 'Caddy' },
      { name: 'ngrok' },
      { name: 'Easypanel' },
      { name: 'Linux (Ubuntu Server)' },
    ],
  },
  {
    title: 'IA Aplicada & Automatización',
    icon: 'sparkles',
    skills: [
      { name: 'Prompt Engineering Técnico', highlighted: true },
      { name: 'Prototipado rápido / Vibe Coding estructurado', highlighted: true },
      { name: 'Resolución y depuración con LLMs' },
      { name: 'n8n', highlighted: true },
      { name: 'OpenClaw' },
      { name: 'Evolution API' },
      { name: 'DeepSeek' },
    ],
  },
  {
    title: 'Bases de Datos, APIs & Testing',
    icon: 'database',
    skills: [
      { name: 'SQL Server' },
      { name: 'PostgreSQL' },
      { name: 'MySQL' },
      { name: 'Oracle SQL' },
      { name: 'H2' },
      { name: 'REST & SOAP' },
      { name: 'JUnit' },
      { name: 'Mockito' },
      { name: 'Scrum' },
      { name: 'CCNAv7' },
      { name: 'PowerApps' },
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'Desarrollo de Software', issuer: 'IDAT · Lima, Perú', badge: '2023 – 2025', highlighted: true, icon: 'graduation' },
  { title: 'CCNAv7: Intro to Networks', issuer: 'Cisco Networking Academy', badge: 'Certificado', icon: 'network' },
  { title: 'Infraestructura Cloud GCloud', issuer: 'GCloud + WireGuard Bridge', badge: 'Proyecto real', highlighted: true, icon: 'cloud' },
  { title: 'Servidores Linux en Producción', issuer: 'Ubuntu Server, systemd, cron, Samba', badge: 'Producción', highlighted: true, icon: 'server' },
  { title: 'Proxy Inverso & Redes', issuer: 'ngrok, Caddy, Cloudflare DNS', badge: 'Producción', highlighted: true, icon: 'shield' },
  { title: 'Spring Boot (Java)', badge: 'Certificado', icon: 'coffee' },
  { title: 'APIs REST y SOAP', badge: 'Certificado', icon: 'api' },
  { title: 'JUnit & Mockito', badge: 'Certificado', icon: 'bug' },
  { title: 'SQL Server & PostgreSQL', badge: 'Certificado', icon: 'database' },
  { title: 'Microsoft Azure', badge: 'Fundamentos', icon: 'cloud' },
  { title: 'Automatizaciones con n8n', badge: 'Certificado', icon: 'bot' },
  { title: 'PowerApps & Power Platform', badge: 'Certificado', icon: 'layout' },
  { title: 'Linux (Ubuntu)', badge: 'Certificado', icon: 'terminal' },
  { title: 'POO, MVC y Scrum', badge: 'Certificado', icon: 'layers' },
];
