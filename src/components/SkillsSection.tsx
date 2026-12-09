import { useState } from 'react';
import {
  Cpu,
  Code2,
  Layers,
  Database,
  Repeat,
  Cloud,
  Sparkles,
  Network,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { SKILL_CATEGORIES, type SkillCategory } from '@/data/portfolio';

const ICON_MAP: Record<SkillCategory['icon'], React.ReactNode> = {
  code: <Code2 className="w-[18px] h-[18px] text-primary" />,
  layers: <Layers className="w-[18px] h-[18px] text-primary" />,
  database: <Database className="w-[18px] h-[18px] text-primary" />,
  repeat: <Repeat className="w-[18px] h-[18px] text-primary" />,
  cloud: <Cloud className="w-[18px] h-[18px] text-primary" />,
  sparkles: <Sparkles className="w-[18px] h-[18px] text-primary" />,
  network: <Network className="w-[18px] h-[18px] text-primary" />,
  check: <CheckCircle2 className="w-[18px] h-[18px] text-primary" />,
};

export default function SkillsSection() {
  const [activeId, setActiveId] = useState<string>(SKILL_CATEGORIES[0].id);

  return (
    <section id="skills" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-background">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<Cpu className="w-5 h-5 md:w-6 md:h-6" />}
          title="Habilidades Técnicas"
        />

        {/* Mobile category selector tabs (avoids 6 stacked cards on small screens) */}
        <div className="flex sm:hidden gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar max-w-full">
          {SKILL_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveId(category.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                activeId === category.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border'
              }`}
            >
              {category.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveId('all')}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              activeId === 'all'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-muted-foreground border-border'
            }`}
          >
            Ver todas
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {SKILL_CATEGORIES.map((category, idx) => {
            const visibleOnMobile = activeId === 'all' || activeId === category.id;
            return (
              <Reveal
                key={category.id}
                delay={idx * 0.04}
                className={visibleOnMobile ? 'block' : 'hidden sm:block'}
              >
                <Card className="h-full hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center gap-2 mb-3.5">
                      {ICON_MAP[category.icon]}
                      <h3 className="font-headline font-semibold text-foreground text-sm">
                        {category.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {category.skills.map((skill) => (
                        <span
                          key={skill.name}
                          className={skill.highlighted ? 'skill-brand' : 'skill-muted'}
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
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
