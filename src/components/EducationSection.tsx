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
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { CERTIFICATIONS } from '@/data/portfolio';

function getCertIcon(icon: string) {
  const cls = 'w-7 h-7 text-primary mx-auto mb-3';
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
  return (
    <section id="education" className="px-5 md:px-8 py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<GraduationCap className="w-6 h-6" />}
          title="Formación & Certificaciones"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {CERTIFICATIONS.map((cert, idx) => (
            <Reveal key={cert.title} delay={Math.min(idx * 0.03, 0.3)}>
              <Card className="h-full text-center hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5 flex flex-col items-center justify-between h-full">
                  <div className="w-full">
                    {getCertIcon(cert.icon)}
                    <h3 className="font-headline font-semibold text-foreground text-sm mb-1">
                      {cert.title}
                    </h3>
                    <p className="text-xs text-muted-foreground min-h-[1rem] mb-3">
                      {cert.issuer || ''}
                    </p>
                  </div>
                  <Badge variant={cert.highlighted ? 'brand' : 'secondary'}>
                    {cert.badge}
                  </Badge>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
