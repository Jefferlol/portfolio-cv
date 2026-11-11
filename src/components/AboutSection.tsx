import { User, MapPin, Mail, Globe, Languages } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { ABOUT_HASHTAGS, ABOUT_PARAGRAPHS, PROFILE } from '@/data/portfolio';

export default function AboutSection() {
  return (
    <section id="about" className="px-5 md:px-8 py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader icon={<User className="w-6 h-6" />} title="Sobre mí" />

        <div className="grid md:grid-cols-3 gap-8">
          <Reveal className="md:col-span-2 space-y-4 text-[0.94rem] text-muted-foreground leading-relaxed">
            {ABOUT_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}

            <div className="flex flex-wrap gap-2 pt-2">
              {ABOUT_HASHTAGS.map((tag) => (
                <Badge key={tag} variant="brand">
                  {tag}
                </Badge>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <Card className="h-full hover:shadow-md">
              <CardHeader className="pb-4">
                <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                  Datos rápidos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span>{PROFILE.location}</span>
                </div>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>
                <a
                  href={PROFILE.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Globe className="w-4 h-4 text-primary shrink-0" />
                  <span>jefferlol.online</span>
                </a>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Languages className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    Español <span className="font-mono text-primary text-xs ml-1">nativo</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Languages className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    Inglés <span className="font-mono text-primary text-xs ml-1">intermedio</span>
                  </span>
                </div>

                {/* Language progress */}
                <div className="mt-5 pt-5 border-t border-border space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>Español</span>
                      <span>100%</span>
                    </div>
                    <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-full" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>Inglés</span>
                      <span>55%</span>
                    </div>
                    <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-brand-400 rounded-full w-[55%]" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
