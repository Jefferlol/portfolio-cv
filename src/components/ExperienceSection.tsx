import { useState } from 'react';
import { History, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { EXPERIENCES } from '@/data/portfolio';

export default function ExperienceSection() {
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});

  const toggleRole = (key: string) => {
    setExpandedRoles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="experience" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-background">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<History className="w-5 h-5 md:w-6 md:h-6" />}
          title="Experiencia"
        />

        <div className="relative pl-6 sm:pl-8 space-y-5 md:space-y-7">
          <div className="absolute left-[5px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary via-brand-400 to-brand-200 dark:to-brand-900/30 rounded-full" />

          {EXPERIENCES.map((exp, idx) => {
            const roleKey = exp.role + exp.period;
            const isExpanded = Boolean(expandedRoles[roleKey]);
            const extraCount = Math.max(0, exp.highlights.length - 3);

            return (
              <Reveal key={roleKey} delay={idx * 0.05} className="relative">
                <div className="tl-dot" />
                <Badge variant="brand" className="mb-2.5 font-semibold">
                  {exp.period}
                </Badge>
                <Card className="hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-4 sm:p-6">
                    <h3 className="font-headline font-semibold text-foreground text-sm sm:text-base mb-0.5">
                      {exp.role}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3.5">
                      {exp.company} · {exp.location}
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2 sm:gap-2.5">
                      {exp.highlights.map((item, hIdx) => {
                        const hiddenOnMobile = !isExpanded && hIdx >= 3;
                        return (
                          <div
                            key={item}
                            className={`flex items-start gap-2 text-xs sm:text-sm text-muted-foreground ${
                              hiddenOnMobile ? 'hidden sm:flex' : 'flex'
                            }`}
                          >
                            <span className="text-primary mt-0.5 shrink-0 text-xs">▸</span>
                            <span>{item}</span>
                          </div>
                        );
                      })}
                    </div>

                    {extraCount > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleRole(roleKey)}
                        className="sm:hidden mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        {isExpanded ? (
                          <>
                            Ver menos <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            Ver {extraCount} logros más <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    )}
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
