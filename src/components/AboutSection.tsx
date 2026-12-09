import { useState } from 'react';
import { User, MapPin, Mail, Globe, Languages, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import {
  ABOUT_HASHTAGS,
  ABOUT_PARAGRAPHS,
  PROFILE,
  WORK_METHODOLOGY,
} from '@/data/portfolio';

export default function AboutSection() {
  const [expandedMobile, setExpandedMobile] = useState(false);

  return (
    <section id="about" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader icon={<User className="w-5 h-5 md:w-6 md:h-6" />} title="Sobre mí" />

        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          <Reveal className="md:col-span-2 min-w-0 space-y-4 text-sm md:text-[0.94rem] text-muted-foreground leading-relaxed">
            <p>{ABOUT_PARAGRAPHS[0]}</p>

            <div className={expandedMobile ? 'space-y-3' : 'hidden md:block space-y-3'}>
              {ABOUT_PARAGRAPHS.slice(1).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setExpandedMobile((v) => !v)}
              className="md:hidden inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              {expandedMobile ? (
                <>
                  Mostrar menos <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Leer enfoque técnico completo <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            {/* Modelo de trabajo con IA (from Notion) */}
            <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
              {WORK_METHODOLOGY.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-card/80 p-3 shadow-sm"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="font-mono text-[11px] font-bold text-primary">
                      {item.step}
                    </span>
                    <span className="font-headline text-xs font-semibold text-foreground">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {ABOUT_HASHTAGS.map((tag) => (
                <Badge key={tag} variant="brand">
                  {tag}
                </Badge>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="min-w-0">
            <Card className="h-full hover:shadow-md overflow-hidden">
              <CardHeader className="p-4 sm:p-6 pb-3">
                <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                  Datos rápidos
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 pt-0 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-3 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{PROFILE.location}</span>
                </div>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-2.5 hover:text-primary transition-colors min-w-0"
                >
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>
                <a
                  href={PROFILE.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-primary transition-colors"
                >
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  <span>jefferlol.online</span>
                </a>
                <div className="flex items-center gap-2.5">
                  <Languages className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    ES nativo · EN <span className="font-mono text-primary text-xs">B1</span>
                  </span>
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
