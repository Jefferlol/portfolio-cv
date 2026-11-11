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
  return (
    <section id="skills" className="px-5 md:px-8 py-20 bg-background">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<Cpu className="w-6 h-6" />}
          title="Habilidades Técnicas"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SKILL_CATEGORIES.map((category, idx) => (
            <Reveal key={category.title} delay={idx * 0.04}>
              <Card className="h-full hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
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
          ))}
        </div>
      </div>
    </section>
  );
}
