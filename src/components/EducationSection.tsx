import { useState } from 'react';
import {
  GraduationCap,
  Network,
  Cloud,
  Server,
  ShieldCheck,
  Coffee,
  Webhook,
  Bug,
  Database,
  Bot,
  LayoutGrid,
  Terminal,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { ACADEMIC_EDUCATION, CERTIFICATIONS } from '@/data/portfolio';

function getCertIcon(icon: string) {
  const cls = 'w-5 h-5 sm:w-6 sm:h-6 text-primary mx-auto mb-2';
  switch (icon) {
    case 'graduation':
      return <GraduationCap className={cls} />;
    case 'network':
      return <Network className={cls} />;
    case 'cloud':
      return <Cloud className={cls} />;
    case 'server':
      return <Server className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'coffee':
      return <Coffee className={cls} />;
    case 'api':
      return <Webhook className={cls} />;
    case 'bug':
      return <Bug className={cls} />;
    case 'database':
      return <Database className={cls} />;
    case 'bot':
      return <Bot className={cls} />;
    case 'layout':
      return <LayoutGrid className={cls} />;
    case 'terminal':
      return <Terminal className={cls} />;
    default:
      return <Layers className={cls} />;
  }
}

export default function EducationSection() {
  const [showAllMobile, setShowAllMobile] = useState(false);

  return (
    <section id="education" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<GraduationCap className="w-5 h-5 md:w-6 md:h-6" />}
          title="Formación & Certificaciones"
        />

        {/* Formal Academic Education */}
        <div className="grid md:grid-cols-2 gap-3.5 md:gap-4 mb-5 md:mb-6">
          {ACADEMIC_EDUCATION.map((edu, idx) => (
            <Reveal key={edu.degree} delay={idx * 0.05}>
              <Card className="h-full border-brand-200 dark:border-brand-700/60 hover:shadow-md">
                <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge variant="brand">{edu.period}</Badge>
                      <Badge variant="success">{edu.status}</Badge>
                    </div>
                    <h3 className="font-headline font-semibold text-foreground text-sm sm:text-base">
                      {edu.degree}
                    </h3>
                    <p className="text-xs font-medium text-primary mt-0.5">{edu.institution}</p>
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                      {edu.highlight}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>

        {/* Certifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {CERTIFICATIONS.map((cert, idx) => {
            const hiddenOnMobile = !showAllMobile && idx >= 6;
            return (
              <Reveal
                key={cert.title}
                delay={Math.min(idx * 0.025, 0.25)}
                className={hiddenOnMobile ? 'hidden sm:block' : 'block'}
              >
                <Card className="h-full text-center hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-3.5 sm:p-4 flex flex-col items-center justify-between h-full">
                    <div className="w-full">
                      {getCertIcon(cert.icon)}
                      <h3 className="font-headline font-semibold text-foreground text-xs sm:text-sm mb-1 leading-snug">
                        {cert.title}
                      </h3>
                      <p className="text-[11px] text-muted-foreground min-h-[1rem] mb-2.5 line-clamp-2">
                        {cert.issuer || ''}
                      </p>
                    </div>
                    <Badge variant={cert.highlighted ? 'brand' : 'secondary'}>
                      {cert.badge}
                    </Badge>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>

        {CERTIFICATIONS.length > 6 && (
          <div className="mt-4 text-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobile((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary border border-primary/30 bg-card px-4 py-2 rounded-xl"
            >
              {showAllMobile ? (
                <>
                  Mostrar menos <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Ver todas ({CERTIFICATIONS.length}) <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
