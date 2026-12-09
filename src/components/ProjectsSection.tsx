import { useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  Globe,
  Activity,
  Cloud,
  Bot,
  Terminal,
  Server,
  ShieldCheck,
  GitBranch,
  Play,
  Image as ImageIcon,
  ArrowUpRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, SectionHeader } from '@/components/MotionPrimitives';
import ProjectDemoModal from '@/components/ProjectDemoModal';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
  type ProjectMediaItem,
} from '@/data/portfolio';

const ICON_MAP: Record<ProjectItem['icon'], React.ReactNode> = {
  globe: <Globe className="w-5 h-5 text-primary" />,
  activity: <Activity className="w-5 h-5 text-primary" />,
  cloud: <Cloud className="w-5 h-5 text-primary" />,
  bot: <Bot className="w-5 h-5 text-primary" />,
  terminal: <Terminal className="w-5 h-5 text-primary" />,
  server: <Server className="w-5 h-5 text-primary" />,
  shield: <ShieldCheck className="w-5 h-5 text-primary" />,
  git: <GitBranch className="w-5 h-5 text-primary" />,
};

export default function ProjectsSection() {
  const [filter, setFilter] = useState<'all' | 'featured' | ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [remoteMedia, setRemoteMedia] = useState<Record<string, ProjectMediaItem[]>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/projects-media')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { projects?: Record<string, ProjectMediaItem[]> } | null) => {
        if (active && data?.projects) {
          setRemoteMedia(data.projects);
        }
      })
      .catch(() => {
        // En desarrollo local sin Wrangler R2 funciona con los diagramas y media estática
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PROJECTS;
    if (filter === 'featured') return PROJECTS.filter((p) => p.featured);
    return PROJECTS.filter((p) => p.category === filter);
  }, [filter]);

  const getProjectMedia = (project: ProjectItem): ProjectMediaItem[] => {
    const uploaded = remoteMedia[project.id] || [];
    const defaults = project.defaultMedia || [];
    return [...uploaded, ...defaults];
  };

  return (
    <section id="projects" className="overflow-x-clip px-4 sm:px-5 md:px-8 py-11 md:py-20 bg-secondary/40">
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          icon={<Boxes className="w-5 h-5 md:w-6 md:h-6" />}
          title="Proyectos"
          subtitle="Toca cualquier proyecto para abrir su demostración interactiva, flujo técnico y capturas/videos."
        />

        {/* Category Filter Pills (horizontal scroll on mobile) */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 md:mb-7 no-scrollbar max-w-full">
          {PROJECT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                filter === cat.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 gap-4 md:gap-5">
          {filteredProjects.map((project, idx) => {
            const media = getProjectMedia(project);
            const coverImage =
              media.find((m) => m.isPrimary && m.type === 'image') ||
              media.find((m) => m.type === 'image');
            const hasVideo = media.some((m) => m.type === 'video' || m.type === 'embed');

            return (
              <Reveal key={project.id} delay={idx * 0.04} className="min-w-0">
                <Card
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`h-full min-w-0 overflow-hidden cursor-pointer group flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    project.featured
                      ? 'border-brand-200 dark:border-brand-700/60'
                      : 'hover:border-primary/40'
                  }`}
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col h-full justify-between gap-4">
                    <div>
                      {coverImage && (
                        <div className="mb-3.5 aspect-[16/9] w-full rounded-xl overflow-hidden border border-border bg-secondary/50">
                          <img
                            src={coverImage.url}
                            alt={project.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </div>
                      )}

                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            project.featured
                              ? 'bg-brand-50 dark:bg-brand-900/30'
                              : 'bg-secondary'
                          }`}
                        >
                          {ICON_MAP[project.icon]}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            {project.featured && <Badge>Destacado</Badge>}
                            <span className="text-[11px] text-muted-foreground">
                              {project.date}
                            </span>
                            {media.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                {hasVideo ? (
                                  <Play className="w-2.5 h-2.5" />
                                ) : (
                                  <ImageIcon className="w-2.5 h-2.5" />
                                )}
                                {media.length}
                              </span>
                            )}
                          </div>

                          <h3 className="font-headline font-semibold text-foreground text-sm sm:text-base leading-snug group-hover:text-primary transition-colors">
                            {project.title}
                          </h3>

                          {project.subtitle && (
                            <p className="text-xs font-medium text-primary/90 mt-0.5 truncate">
                              {project.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {project.shortSummary}
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 4).map((tag) => (
                          <Badge
                            key={tag}
                            variant={project.featured ? 'brand' : 'secondary'}
                          >
                            {tag}
                          </Badge>
                        ))}
                        {project.tags.length > 4 && (
                          <Badge variant="outline">+{project.tags.length - 4}</Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-border/70">
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {project.metrics[0]?.label}:{' '}
                          <strong className="text-foreground">{project.metrics[0]?.value}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                          Abrir demo
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>

      <ProjectDemoModal
        project={selectedProject}
        mediaItems={selectedProject ? getProjectMedia(selectedProject) : []}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
