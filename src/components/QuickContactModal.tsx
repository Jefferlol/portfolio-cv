import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  X,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PROFILE } from '@/data/portfolio';

const TOPIC_CHIPS = [
  'Oportunidad laboral',
  'Proyecto / Consultoría',
  'Saludo rápido',
];

export default function QuickContactModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('Oportunidad laboral');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const onOpenEvent = () => setOpen(true);
    window.addEventListener('open-quick-contact', onOpenEvent);
    return () => window.removeEventListener('open-quick-contact', onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('idle');
    setFeedback('');

    if (!name.trim() || !contact.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Completa tu nombre, tu email/WhatsApp y tu mensaje.');
      return;
    }

    setStatus('submitting');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          subject,
          message: message.trim(),
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (res.ok && data.success) {
        setStatus('success');
        setFeedback('¡Listo! Tu mensaje llegó directo a mi correo.');
        setName('');
        setContact('');
        setMessage('');
      } else {
        setStatus('error');
        setFeedback(
          data.error ||
            `No se pudo enviar. Escríbeme directo a ${PROFILE.email}.`
        );
      }
    } catch {
      setStatus('error');
      setFeedback(`Sin conexión con /api/contact. Escríbeme a ${PROFILE.email}.`);
    }
  }

  return (
    <>
      {/* Floating quick contact button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir contacto rápido"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-3 text-xs sm:text-sm font-semibold shadow-lg shadow-primary/25 hover:bg-primary/90 hover:scale-[1.03] active:scale-[0.98] transition-all"
      >
        <Mail className="w-4 h-4" />
        <span>Contactar</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="quick-contact-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-contact-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3
                    id="quick-contact-title"
                    className="font-headline text-base font-bold text-foreground"
                  >
                    Contacto directo
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Llega directo a {PROFILE.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar"
                  className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-3.5" noValidate>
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
                  {TOPIC_CHIPS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSubject(topic)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                        subject === topic
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-secondary/60 text-muted-foreground border-border hover:text-foreground'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="qc-name" className="text-xs">
                    Nombre o empresa *
                  </Label>
                  <Input
                    id="qc-name"
                    placeholder="Ej. Ana Pérez · TechCorp"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="qc-contact" className="text-xs">
                    Tu email o WhatsApp *
                  </Label>
                  <Input
                    id="qc-contact"
                    placeholder="tu@email.com o +51 999..."
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="qc-message" className="text-xs">
                    Mensaje *
                  </Label>
                  <Textarea
                    id="qc-message"
                    placeholder="Cuéntame brevemente en qué puedo ayudarte…"
                    className="min-h-[90px]"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" disabled={status === 'submitting'} className="w-full">
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Enviando…
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Enviar solicitud
                    </>
                  )}
                </Button>

                {status === 'success' && (
                  <div className="flex items-center gap-2.5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 text-green-700 dark:text-green-400 text-xs px-3.5 py-2.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{feedback}</span>
                  </div>
                )}

                {status === 'error' && (
                  <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-red-700 dark:text-red-400 text-xs px-3.5 py-2.5 rounded-xl">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{feedback}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="hover:text-primary transition-colors truncate"
                  >
                    {PROFILE.email}
                  </a>
                  <a
                    href={PROFILE.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-medium hover:underline shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
