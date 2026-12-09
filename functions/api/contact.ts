/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Canales de entrega soportados:
 *   1) Cloudflare Email Routing nativo (`CONTACT_EMAIL` send_email binding) -> TO_EMAIL
 *   2) Resend API (`RESEND_API_KEY`) -> TO_EMAIL
 *   3) Alerta instantánea opcional por Telegram (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`)
 *      o Webhook genérico (`CONTACT_WEBHOOK_URL`)
 */

import type { EdgeEnv, PagesFunctionContext } from '../../src/lib/edge/types';

interface ContactPayload {
  name?: string;
  contact?: string;
  email?: string;
  subject?: string;
  message?: string;
  website?: string; // honeypot
  turnstileToken?: string;
}

interface TurnstileSiteVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

const ALLOWED_ORIGINS = [
  'https://jefferlol.online',
  'https://www.jefferlol.online',
  'http://localhost:4321',
  'http://localhost:8788',
];

const MAX_BODY_BYTES = 16_384;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 min
const RATE_MAX_REQUESTS = 5;
const ipRateBucket = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  if (!ip) return false;
  const now = Date.now();
  const prev = (ipRateBucket.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    ipRateBucket.set(ip, prev);
    return true;
  }
  prev.push(now);
  if (ipRateBucket.size > 500) {
    ipRateBucket.clear();
  }
  ipRateBucket.set(ip, prev);
  return false;
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function onRequestOptions({ request }: PagesFunctionContext): Promise<Response> {
  const origin = request.headers.get('Origin') || '';
  return corsResponse(null, 204, origin);
}

export async function onRequestPost({ request, env }: PagesFunctionContext): Promise<Response> {
  const origin = request.headers.get('Origin') || '';
  const reqOrigin = new URL(request.url).origin;

  if (origin && origin !== reqOrigin && !ALLOWED_ORIGINS.includes(origin)) {
    return corsResponse(JSON.stringify({ error: 'Origen no autorizado.' }), 403, origin);
  }

  const contentLength = Number.parseInt(request.headers.get('Content-Length') || '0', 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return corsResponse(JSON.stringify({ error: 'Solicitud demasiado grande.' }), 413, origin);
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || '';
  if (isRateLimited(clientIp)) {
    return corsResponse(
      JSON.stringify({
        error: 'Has enviado demasiados mensajes en poco tiempo. Intenta en unos minutos.',
      }),
      429,
      origin
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return corsResponse(JSON.stringify({ error: 'No se pudo leer la solicitud.' }), 400, origin);
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return corsResponse(JSON.stringify({ error: 'Solicitud demasiado grande.' }), 413, origin);
  }

  let body: ContactPayload;
  try {
    body = JSON.parse(rawText) as ContactPayload;
  } catch {
    return corsResponse(JSON.stringify({ error: 'Cuerpo JSON inválido.' }), 400, origin);
  }

  // Honeypot anti-spam silencioso
  if ((body.website || '').trim()) {
    return corsResponse(JSON.stringify({ success: true }), 200, origin);
  }

  const name = stripHeaderBreaks(body.name || '');
  const contact = stripHeaderBreaks(body.contact || body.email || '');
  const subject = stripHeaderBreaks(body.subject || 'Contacto directo');
  const message = (body.message || '').trim();
  const turnstileToken = (body.turnstileToken || '').trim();

  if (!name || !contact || !message) {
    return corsResponse(
      JSON.stringify({ error: 'Completa tu nombre, un medio de contacto y tu mensaje.' }),
      422,
      origin
    );
  }

  const isEmailContact = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const digitsOnly = contact.replace(/[\s+\-()]/g, '');
  const isPhoneContact = /^\d{7,15}$/.test(digitsOnly);

  if (!isEmailContact && !isPhoneContact) {
    return corsResponse(
      JSON.stringify({ error: 'Ingresa un email válido o número de WhatsApp.' }),
      422,
      origin
    );
  }

  if (message.length < 6) {
    return corsResponse(
      JSON.stringify({ error: 'Escribe un mensaje un poco más detallado (mín. 6 caracteres).' }),
      422,
      origin
    );
  }

  if (name.length > 120 || contact.length > 160 || subject.length > 120 || message.length > 5000) {
    return corsResponse(
      JSON.stringify({ error: 'Los datos superan el límite permitido.' }),
      422,
      origin
    );
  }

  // Verificación Cloudflare Turnstile (cuando TURNSTILE_SECRET_KEY está configurada y llega token)
  if (env.TURNSTILE_SECRET_KEY && turnstileToken) {
    const clientIp = request.headers.get('CF-Connecting-IP') || '';
    const formData = new URLSearchParams();
    formData.append('secret', env.TURNSTILE_SECRET_KEY);
    formData.append('response', turnstileToken);
    if (clientIp) formData.append('remoteip', clientIp);

    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });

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

  const toEmail = env.TO_EMAIL || 'jeffersonzambrano777@gmail.com';
  const fromEmail = env.FROM_EMAIL || 'contacto@noreply.jefferlol.online';
  const fromName = env.FROM_NAME || 'Portfolio — Jefferson Zambrano';
  const timestamp = new Date().toISOString();

  const html = `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:580px;margin:0 auto;background:#f8fafc;padding:28px;border-radius:12px;">
      <div style="background:#4f46e5;border-radius:10px;padding:18px 22px;margin-bottom:20px;">
        <h1 style="color:#ffffff;font-size:17px;margin:0;">Nueva solicitud desde jefferlol.online</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:7px 0;color:#64748b;font-size:13px;width:110px;">Nombre</td>
          <td style="padding:7px 0;color:#0f172a;font-weight:600;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding:7px 0;color:#64748b;font-size:13px;">Contacto</td>
          <td style="padding:7px 0;color:#0f172a;font-weight:600;">${escapeHtml(contact)}</td>
        </tr>
        <tr>
          <td style="padding:7px 0;color:#64748b;font-size:13px;">Motivo</td>
          <td style="padding:7px 0;color:#0f172a;">${escapeHtml(subject)}</td>
        </tr>
      </table>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0;"/>
      <h3 style="color:#334155;font-size:14px;margin:0 0 8px;">Mensaje:</h3>
      <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:14px;color:#334155;font-size:14px;line-height:1.65;white-space:pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin-top:20px;font-size:11px;color:#94a3b8;text-align:center;">jefferlol.online · ${timestamp}</p>
    </div>
  `;

  let delivered = false;
  const deliveryErrors: string[] = [];

  // 1) Cloudflare Email Service / Email Routing (send_email binding)
  if (env.CONTACT_EMAIL) {
    const emailSubject = `[Portafolio] ${subject} — ${name}`;
    const textBody = `Nombre: ${name}\nContacto: ${contact}\nMotivo: ${subject}\n\n${message}\n\nEnviado: ${timestamp}`;
    try {
      await env.CONTACT_EMAIL.send({
        from: { email: fromEmail, name: fromName },
        to: toEmail,
        ...(isEmailContact ? { replyTo: contact } : {}),
        subject: emailSubject,
        text: textBody,
        html,
      });
      delivered = true;
    } catch (serviceErr) {
      try {
        const { EmailMessage } = await import('cloudflare:email');
        const rawMime = buildRawMimeEmail({
          fromName,
          fromEmail,
          toEmail,
          replyTo: isEmailContact ? contact : undefined,
          subject: emailSubject,
          textBody,
          htmlBody: html,
        });
        const emailMsg = new EmailMessage(fromEmail, toEmail, rawMime);
        await env.CONTACT_EMAIL.send(emailMsg);
        delivered = true;
      } catch (legacyErr) {
        console.error('Cloudflare send_email error:', serviceErr, legacyErr);
        deliveryErrors.push('Cloudflare Email Service');
      }
    }
  }

  // 2) Resend API (fallback o primario si no está CONTACT_EMAIL)
  if (!delivered && env.RESEND_API_KEY) {
    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${fromName} <${fromEmail}>`,
          to: [toEmail],
          ...(isEmailContact ? { reply_to: contact } : {}),
          subject: `[Portafolio] ${subject} — ${name}`,
          text: `Nombre: ${name}\nContacto: ${contact}\nMotivo: ${subject}\n\n${message}`,
          html,
        }),
      });

      if (resendRes.ok) {
        delivered = true;
      } else {
        const errBody = await resendRes.text().catch(() => '');
        console.error('Resend API error:', resendRes.status, errBody);
        deliveryErrors.push('Resend API');
      }
    } catch (err) {
      console.error('Resend network error:', err);
      deliveryErrors.push('Resend API');
    }
  }

  // 3) Alerta instantánea por Telegram / Webhook en paralelo si están configurados
  const alertTasks: Promise<void>[] = [];

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    alertTasks.push(
      sendTelegramAlert(env, { name, contact, subject, message }).then((ok) => {
        if (ok) delivered = true;
      })
    );
  }

  if (env.CONTACT_WEBHOOK_URL) {
    alertTasks.push(
      fetch(env.CONTACT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, subject, message, timestamp }),
      })
        .then((res) => {
          if (res.ok) delivered = true;
        })
        .catch(() => {})
    );
  }

  if (alertTasks.length > 0) {
    await Promise.allSettled(alertTasks);
  }

  if (!delivered) {
    const reason =
      deliveryErrors.length > 0
        ? `No se pudo entregar el mensaje (${deliveryErrors.join(', ')}).`
        : 'Canal de envío no configurado en Cloudflare Pages (CONTACT_EMAIL o RESEND_API_KEY).';
    return corsResponse(JSON.stringify({ error: reason }), 502, origin);
  }

  return corsResponse(JSON.stringify({ success: true }), 200, origin);
}

async function sendTelegramAlert(
  env: EdgeEnv,
  data: { name: string; contact: string; subject: string; message: string }
): Promise<boolean> {
  try {
    const text = [
      '📩 *Nuevo mensaje desde jefferlol.online*',
      `*Nombre:* ${data.name}`,
      `*Contacto:* ${data.contact}`,
      `*Motivo:* ${data.subject}`,
      '',
      data.message,
    ].join('\n');

    const res = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          parse_mode: 'Markdown',
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

function buildRawMimeEmail(opts: {
  fromName: string;
  fromEmail: string;
  toEmail: string;
  replyTo?: string;
  subject: string;
  textBody: string;
  htmlBody: string;
}): string {
  const boundary = `----=_Part_${Date.now().toString(36)}`;
  const headers = [
    `From: ${opts.fromName} <${opts.fromEmail}>`,
    `To: <${opts.toEmail}>`,
    ...(opts.replyTo ? [`Reply-To: <${opts.replyTo}>`] : []),
    `Subject: ${encodeMimeHeader(opts.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  return [
    ...headers,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    opts.textBody,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    opts.htmlBody,
    '',
    `--${boundary}--`,
  ].join('\r\n');
}

function encodeMimeHeader(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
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
