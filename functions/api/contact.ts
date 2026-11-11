/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Env vars requeridas en Cloudflare Pages Dashboard > Settings > Environment variables:
 *   RESEND_API_KEY         → API key de Resend (https://resend.com)
 *   TURNSTILE_SECRET_KEY   → Secret key de Cloudflare Turnstile (opcional en dev, recomendado en prod)
 *   TO_EMAIL               → contact@jefferlol.online
 *   FROM_EMAIL             → noreply@jefferlol.online (dominio verificado en Resend)
 *   FROM_NAME              → Portfolio — Jefferson Zambrano
 */

interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  TO_EMAIL?: string;
  FROM_EMAIL?: string;
  FROM_NAME?: string;
}

interface ContactPayload {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  turnstileToken?: string;
}

interface TurnstileSiteVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

interface PagesContext {
  request: Request;
  env: Env;
}

const ALLOWED_ORIGINS = [
  'https://jefferlol.online',
  'https://www.jefferlol.online',
  'http://localhost:4321',
  'http://localhost:8788',
];

export async function onRequestOptions({ request }: PagesContext): Promise<Response> {
  const origin = request.headers.get('Origin') || '';
  return corsResponse(null, 204, origin);
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  const origin = request.headers.get('Origin') || '';

  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return corsResponse(JSON.stringify({ error: 'Cuerpo JSON inválido.' }), 400, origin);
  }

  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const subject = (body.subject || '').trim();
  const message = (body.message || '').trim();
  const turnstileToken = (body.turnstileToken || '').trim();

  // ---- Input validation ----
  if (!name || !email || !subject || !message) {
    return corsResponse(
      JSON.stringify({ error: 'Todos los campos son requeridos.' }),
      422,
      origin
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return corsResponse(JSON.stringify({ error: 'Email inválido.' }), 422, origin);
  }
  if (message.length < 10) {
    return corsResponse(
      JSON.stringify({ error: 'El mensaje es demasiado corto (mínimo 10 caracteres).' }),
      422,
      origin
    );
  }
  if (name.length > 120 || subject.length > 120 || message.length > 5000) {
    return corsResponse(
      JSON.stringify({ error: 'Los datos superan el límite permitido.' }),
      422,
      origin
    );
  }

  // ---- Verify Cloudflare Turnstile (when secret key is configured) ----
  if (env.TURNSTILE_SECRET_KEY) {
    if (!turnstileToken) {
      return corsResponse(
        JSON.stringify({ error: 'Falta completar la verificación Turnstile.' }),
        400,
        origin
      );
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || '';
    const formData = new URLSearchParams();
    formData.append('secret', env.TURNSTILE_SECRET_KEY);
    formData.append('response', turnstileToken);
    if (clientIp) formData.append('remoteip', clientIp);

    const verifyRes = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: formData,
      }
    );

    const verifyData = (await verifyRes.json()) as TurnstileSiteVerifyResponse;
    if (!verifyData.success) {
      return corsResponse(
        JSON.stringify({
          error: 'Verificación anti-spam fallida. Recarga e intenta nuevamente.',
        }),
        403,
        origin
      );
    }
  }

  // ---- Send email via Resend API ----
  if (!env.RESEND_API_KEY) {
    return corsResponse(
      JSON.stringify({ error: 'RESEND_API_KEY no configurada en Cloudflare Pages.' }),
      500,
      origin
    );
  }

  const toEmail = env.TO_EMAIL || 'contact@jefferlol.online';
  const fromEmail = env.FROM_EMAIL || 'noreply@jefferlol.online';
  const fromName = env.FROM_NAME || 'Portfolio — Jefferson Zambrano';

  const html = `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:580px;margin:0 auto;background:#f8fafc;padding:32px;border-radius:12px;">
      <div style="background:#4f46e5;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
        <h1 style="color:#ffffff;font-size:18px;margin:0;">Nuevo mensaje desde jefferlol.online</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:8px 0;color:#64748b;font-size:13px;width:90px;">Nombre</td>
          <td style="padding:8px 0;color:#0f172a;font-weight:600;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;font-size:13px;">Email</td>
          <td style="padding:8px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#4f46e5;">${escapeHtml(email)}</a></td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;font-size:13px;">Asunto</td>
          <td style="padding:8px 0;color:#0f172a;">${escapeHtml(subject)}</td>
        </tr>
      </table>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;"/>
      <h3 style="color:#334155;font-size:14px;margin:0 0 10px;">Mensaje:</h3>
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:16px;color:#334155;font-size:14px;line-height:1.65;white-space:pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin-top:24px;font-size:11px;color:#94a3b8;text-align:center;">Enviado desde jefferlol.online — ${new Date().toISOString()}</p>
    </div>
  `;

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `${fromName} <${fromEmail}>`,
      to: [toEmail],
      reply_to: email,
      subject: `[Portafolio] ${subject} — ${name}`,
      text: `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subject}\n\n${message}`,
      html,
    }),
  });

  if (!resendRes.ok) {
    const errBody = await resendRes.text().catch(() => '');
    console.error('Resend API error:', resendRes.status, errBody);
    return corsResponse(
      JSON.stringify({ error: 'No se pudo entregar el correo vía Resend.' }),
      502,
      origin
    );
  }

  return corsResponse(JSON.stringify({ success: true }), 200, origin);
}

function corsResponse(body: string | null, status: number, origin: string): Response {
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : 'https://jefferlol.online';
  return new Response(body, {
    status,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    },
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
