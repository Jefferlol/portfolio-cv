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
  Loader2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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

const TOPICS = ['Oportunidad laboral', 'Proyecto / Consultoría', 'Saludo rápido'];

export default function ContactSection({ turnstileSiteKey = '' }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('Oportunidad laboral');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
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

    if (!name.trim() || !contact.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Completa tu nombre, tu email o WhatsApp y el mensaje.');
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
          contact: contact.trim(),
          subject,
          message: message.trim(),
          website,
          turnstileToken,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (response.ok && data.success) {
        setStatus('success');
        setFeedback('¡Mensaje enviado directo a mi correo! Te responderé pronto.');
        setName('');
        setContact('');
        setMessage('');
        setTurnstileToken('');
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      } else {
        setStatus('error');
        setFeedback(
          data.error ||
            `No se pudo enviar el mensaje. Escríbeme directo a ${PROFILE.email}.`
        );
      }
    } catch {
      setStatus('error');
      setFeedback(
        `Sin conexión con /api/contact. Escríbeme directo a ${PROFILE.email}.`
      );
    }
  }

  return (
    <section id="contact" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-background">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<AtSign className="w-5 h-5 md:w-6 md:h-6" />}
          title="Contacto"
          subtitle="Envía tu solicitud directo a mi correo o contáctame por tu canal favorito."
        />

        <div className="grid lg:grid-cols-2 gap-6 md:gap-10">
          {/* Left: Compact 2x2 Direct channels */}
          <Reveal className="space-y-3 min-w-0">
            <div className="grid grid-cols-2 gap-3">
              <a href={`mailto:${PROFILE.email}`} className="block min-w-0">
                <Card className="h-full overflow-hidden hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-3.5 sm:p-4 flex flex-col gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        Email
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                        {PROFILE.email}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              <a
                href={PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block min-w-0"
              >
                <Card className="h-full overflow-hidden hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-3.5 sm:p-4 flex flex-col gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        WhatsApp
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                        {PROFILE.phone}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block min-w-0"
              >
                <Card className="h-full overflow-hidden hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-3.5 sm:p-4 flex flex-col gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        LinkedIn
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-primary truncate">
                        Ver perfil ↗
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block min-w-0"
              >
                <Card className="h-full overflow-hidden hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-3.5 sm:p-4 flex flex-col gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center">
                      <Code2 className="w-4 h-4 text-foreground/80" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                        GitHub
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-primary truncate">
                        @Jefferlol ↗
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-muted-foreground px-1 pt-1">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>{PROFILE.location} · Disponible para trabajo remoto, híbrido o presencial</span>
            </div>
          </Reveal>

          {/* Right: Simplified 3-field Contact Form */}
          <Reveal delay={0.08}>
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-headline font-semibold text-foreground text-base sm:text-lg mb-4">
                  Envíame una solicitud
                </h3>

                <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                  {/* Honeypot */}
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSubject(topic)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          subject === topic
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-secondary/60 text-muted-foreground border-border hover:text-foreground'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="f-name">Nombre o empresa *</Label>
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
                      <Label htmlFor="f-contact">Tu email o WhatsApp *</Label>
                      <Input
                        id="f-contact"
                        name="contact"
                        placeholder="tu@email.com o +51..."
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="f-message">Mensaje *</Label>
                    <Textarea
                      id="f-message"
                      name="message"
                      placeholder="Cuéntame sobre la oportunidad o proyecto…"
                      className="min-h-[100px]"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>

                  {turnstileSiteKey && (
                    <div className="pt-1">
                      <div ref={turnstileContainerRef} className="min-h-[65px]" />
                    </div>
                  )}

                  <Button type="submit" disabled={status === 'submitting'} className="w-full">
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enviando…
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Enviar al correo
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
