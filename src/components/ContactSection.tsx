import { useEffect, useRef, useState } from 'react';
import {
  AtSign,
  MessageSquare,
  Mail,
  Briefcase,
  Code2,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { PROFILE } from '@/data/portfolio';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface ContactSectionProps {
  turnstileSiteKey?: string;
}

export default function ContactSection({ turnstileSiteKey = '' }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileContainerRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileContainerRef.current || widgetIdRef.current) {
        return;
      }
      const isDark = document.documentElement.classList.contains('dark');
      widgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: turnstileSiteKey,
        theme: isDark ? 'dark' : 'light',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const timer = window.setInterval(() => {
      if (window.turnstile) {
        renderWidget();
        window.clearInterval(timer);
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [turnstileSiteKey]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('idle');
    setFeedback('');

    if (!name.trim() || !email.trim() || !subject || !message.trim()) {
      setStatus('error');
      setFeedback('Por favor completa todos los campos requeridos.');
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      setStatus('error');
      setFeedback('Completa la verificación de seguridad Turnstile antes de enviar.');
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (response.ok && data.success) {
        setStatus('success');
        setFeedback('¡Mensaje enviado correctamente! Te responderé pronto.');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setTurnstileToken('');
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      } else {
        setStatus('error');
        setFeedback(
          data.error ||
            'No se pudo enviar el mensaje. Intenta contactarme por WhatsApp o email.'
        );
      }
    } catch {
      setStatus('error');
      setFeedback(
        'Sin conexión con /api/contact. Verifica el despliegue en Cloudflare Pages o contáctame por email.'
      );
    }
  }

  return (
    <section id="contact" className="px-5 md:px-8 py-20 bg-background">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<AtSign className="w-6 h-6" />}
          title="Contacto"
          subtitle="¿Tienes un proyecto o una oportunidad? Hablemos directamente o envíame un mensaje."
        />

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Direct channels */}
          <Reveal className="space-y-4">
            <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Card className="hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                      WhatsApp
                    </p>
                    <p className="text-sm font-semibold text-foreground">{PROFILE.phone}</p>
                  </div>
                </CardContent>
              </Card>
            </a>

            <a href={`mailto:${PROFILE.email}`} className="block">
              <Card className="hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                      Email corporativo
                    </p>
                    <p className="text-sm font-semibold text-foreground">{PROFILE.email}</p>
                  </div>
                </CardContent>
              </Card>
            </a>

            <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Card className="hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                      LinkedIn
                    </p>
                    <p className="text-sm font-semibold text-primary">Conectar en LinkedIn ↗</p>
                  </div>
                </CardContent>
              </Card>
            </a>

            <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Card className="hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                    <Code2 className="w-5 h-5 text-foreground/80" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                      GitHub
                    </p>
                    <p className="text-sm font-semibold text-primary">github.com/Jefferlol ↗</p>
                  </div>
                </CardContent>
              </Card>
            </a>

            <a
              href="https://maps.google.com/?q=Av+Pedro+Ruiz+Gallo+2991,+Ate,+Lima,+Peru"
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Card className="hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-orange-500 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-0.5">
                      Ubicación
                    </p>
                    <p className="text-sm font-semibold text-foreground">{PROFILE.location}</p>
                  </div>
                </CardContent>
              </Card>
            </a>
          </Reveal>

          {/* Right: Contact form */}
          <Reveal delay={0.08}>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-headline font-semibold text-foreground text-lg mb-5">
                  Envíame un mensaje
                </h3>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="f-name">Nombre completo *</Label>
                      <Input
                        id="f-name"
                        name="name"
                        placeholder="Tu nombre"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="f-email">Email *</Label>
                      <Input
                        id="f-email"
                        name="email"
                        type="email"
                        placeholder="tu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="f-subject">Asunto *</Label>
                    <Select value={subject} onValueChange={setSubject}>
                      <SelectTrigger id="f-subject" aria-label="Selecciona un asunto">
                        <SelectValue placeholder="Selecciona una opción…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Oportunidad Laboral">Oportunidad Laboral</SelectItem>
                        <SelectItem value="Proyecto Freelance">Proyecto Freelance</SelectItem>
                        <SelectItem value="Consulta Técnica">Consulta Técnica</SelectItem>
                        <SelectItem value="Colaboración">Colaboración</SelectItem>
                        <SelectItem value="Otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="f-message">Mensaje *</Label>
                    <Textarea
                      id="f-message"
                      name="message"
                      placeholder="Cuéntame sobre tu proyecto u oportunidad…"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>

                  {/* Cloudflare Turnstile Widget */}
                  {turnstileSiteKey ? (
                    <div className="pt-1">
                      <div ref={turnstileContainerRef} className="min-h-[65px]" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/70 border border-border rounded-xl px-3.5 py-2.5">
                      <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>
                        Protegido con <strong>Cloudflare Turnstile</strong> (configura{' '}
                        <code className="font-mono text-[11px]">PUBLIC_TURNSTILE_SITE_KEY</code> en
                        Cloudflare Pages).
                      </span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="w-full"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Enviar mensaje
                      </>
                    )}
                  </Button>

                  {status === 'success' && (
                    <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400 text-sm px-4 py-3 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{feedback}</span>
                    </div>
                  )}

                  {status === 'error' && (
                    <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400 text-sm px-4 py-3 rounded-xl">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{feedback}</span>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
