import {
  Boxes,
  Globe,
  Activity,
  Cloud,
  Bot,
  Terminal,
  Server,
  ExternalLink,
  BookOpen,
  Code2,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import { PROJECTS, type ProjectItem } from '@/data/portfolio';

const ICON_MAP: Record<ProjectItem['icon'], React.ReactNode> = {
  globe: <Globe className="w-5 h-5 text-primary" />,
  activity: <Activity className="w-5 h-5 text-primary" />,
  cloud: <Cloud className="w-5 h-5 text-primary" />,
  bot: <Bot className="w-5 h-5 text-primary" />,
  terminal: <Terminal className="w-5 h-5 text-primary" />,
  server: <Server className="w-5 h-5 text-primary" />,
};

export default function ProjectsSection() {
  return (
    <section id="projects" className="px-5 md:px-8 py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<Boxes className="w-6 h-6" />}
          title="Proyectos"
          subtitle="Arquitecturas web, dashboards de telemetría en tiempo real e infraestructura cloud + on-premise desplegada en servidor físico local (i3 3110M, 8 GB RAM)."
        />

        <div className="space-y-5">
          {PROJECTS.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 0.04}>
              <Card
                className={
                  project.featured
                    ? 'border-brand-200 dark:border-brand-700/60 hover:shadow-lg hover:-translate-y-0.5'
                    : 'hover:shadow-md hover:-translate-y-0.5'
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        project.featured
                          ? 'bg-brand-50 dark:bg-brand-900/30'
                          : 'bg-secondary'
                      }`}
                    >
                      {ICON_MAP[project.icon]}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 mb-1">
                        <h3 className="font-headline font-semibold text-foreground text-base">
                          {project.title}
                        </h3>
                        {project.featured && <Badge>Destacado</Badge>}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        {project.subtitle && (
                          <span className="text-xs font-medium text-primary">
                            {project.subtitle}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {project.date}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        {project.bullets.map((bullet) => (
                          <div
                            key={bullet}
                            className="flex items-start gap-2 text-sm text-muted-foreground leading-relaxed"
                          >
                            <span className="text-primary shrink-0 text-xs mt-1">
                              ▸
                            </span>
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant={project.featured ? 'brand' : 'secondary'}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        {(project.caseStudySlug || project.liveUrl || project.repoUrl) && (
                          <div className="flex flex-wrap items-center gap-2">
                            {project.caseStudySlug && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={`/projects/${project.caseStudySlug}`}>
                                  <BookOpen className="w-3.5 h-3.5" />
                                  Caso de estudio
                                </a>
                              </Button>
                            )}
                            {project.liveUrl && (
                              <Button variant="ghost" size="sm" asChild>
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  Live
                                </a>
                              </Button>
                            )}
                            {project.repoUrl && (
                              <Button variant="ghost" size="sm" asChild>
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Code2 className="w-3.5 h-3.5" />
                                  Repo
                                </a>
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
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
