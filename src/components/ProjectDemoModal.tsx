import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Code2,
  BookOpen,
  PlayCircle,
  Image as ImageIcon,
  Network,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ProjectItem, ProjectMediaItem } from '@/data/portfolio';

interface ProjectDemoModalProps {
  project: ProjectItem | null;
  mediaItems: ProjectMediaItem[];
  onClose: () => void;
}

export default function ProjectDemoModal({
  project,
  mediaItems,
  onClose,
}: ProjectDemoModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageMode, setStageMode] = useState<'media' | 'architecture'>('media');

  useEffect(() => {
    if (!project) return;
    const primaryIdx = mediaItems.findIndex((m) => m.isPrimary);
    setActiveIndex(primaryIdx >= 0 ? primaryIdx : 0);
    setStageMode(mediaItems.length > 0 ? 'media' : 'architecture');
  }, [project?.id, mediaItems.length]);

  useEffect(() => {
    if (!project) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (stageMode === 'media' && mediaItems.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveIndex((prev) => (prev + 1) % mediaItems.length);
        } else if (e.key === 'ArrowLeft') {
          setActiveIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, stageMode, mediaItems.length, onClose]);

  const activeMedia = mediaItems[activeIndex] || null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4 shrink-0 bg-card/95">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant="brand">{project.date}</Badge>
                  {project.subtitle && (
                    <span className="text-xs font-medium text-primary truncate">
                      {project.subtitle}
                    </span>
                  )}
                </div>
                <h3
                  id="project-modal-title"
                  className="font-headline text-lg sm:text-xl font-bold text-foreground leading-snug"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar demostración"
                className="w-9 h-9 rounded-xl border border-border bg-secondary/60 hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Stage Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-secondary/70 p-1 border border-border">
                  <button
                    type="button"
                    onClick={() => setStageMode('media')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      stageMode === 'media'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-primary" />
                    Galería & Video ({mediaItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode('architecture')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      stageMode === 'architecture'
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Network className="w-3.5 h-3.5 text-primary" />
                    Flujo técnico
                  </button>
                </div>

                {mediaItems.length > 0 && stageMode === 'media' && (
                  <span className="text-xs text-muted-foreground">
                    {activeIndex + 1} / {mediaItems.length}
                  </span>
                )}
              </div>

              {/* Visual Stage */}
              {stageMode === 'media' && activeMedia ? (
                <div className="space-y-3">
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-border bg-secondary/40 flex items-center justify-center">
                    {activeMedia.type === 'image' && (
                      <img
                        src={activeMedia.url}
                        alt={activeMedia.caption || project.title}
                        className="w-full h-full object-contain bg-black/5 dark:bg-black/40"
                      />
                    )}
                    {activeMedia.type === 'video' && (
                      <video
                        key={activeMedia.url}
                        src={activeMedia.url}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-contain bg-black"
                      />
                    )}
                    {activeMedia.type === 'embed' && (
                      <iframe
                        src={activeMedia.url}
                        title={activeMedia.caption || project.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    )}

                    {mediaItems.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveIndex(
                              (prev) => (prev - 1 + mediaItems.length) % mediaItems.length
                            )
                          }
                          aria-label="Anterior"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/85 backdrop-blur border border-border flex items-center justify-center text-foreground hover:bg-background transition-colors shadow-md"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveIndex((prev) => (prev + 1) % mediaItems.length)
                          }
                          aria-label="Siguiente"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/85 backdrop-blur border border-border flex items-center justify-center text-foreground hover:bg-background transition-colors shadow-md"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {activeMedia.caption && (
                    <p className="text-xs text-muted-foreground text-center">
                      {activeMedia.caption}
                    </p>
                  )}

                  {mediaItems.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {mediaItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border transition-all flex items-center justify-center bg-secondary ${
                            idx === activeIndex
                              ? 'border-primary ring-2 ring-primary/30'
                              : 'border-border opacity-70 hover:opacity-100'
                          }`}
                        >
                          {item.type === 'image' ? (
                            <img
                              src={item.url}
                              alt={item.caption || `Vista ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-primary">
                              <PlayCircle className="w-4 h-4" />
                              <span>{item.type === 'video' ? 'Video' : 'Embed'}</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-brand-50/70 via-card to-secondary/50 dark:from-brand-900/20 dark:via-card dark:to-secondary/30 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="font-headline text-xs sm:text-sm font-semibold text-foreground">
                        Arquitectura & Flujo Operativo
                      </span>
                    </div>
                    {mediaItems.length === 0 && (
                      <span className="text-[11px] text-muted-foreground">
                        Capturas/videos gestionables desde /admin
                      </span>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-4 gap-2.5">
                    {project.architectureNodes.map((node, idx) => (
                      <div key={node.label} className="relative flex items-center">
                        <div className="w-full rounded-xl border border-border bg-background/90 p-3 shadow-sm">
                          <span className="text-[10px] font-mono text-primary font-semibold">
                            0{idx + 1}
                          </span>
                          <p className="font-headline text-xs font-semibold text-foreground mt-0.5">
                            {node.label}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                            {node.detail}
                          </p>
                        </div>
                        {idx < project.architectureNodes.length - 1 && (
                          <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-primary/60 shrink-0 mx-0.5" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metrics Strip */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-border bg-secondary/40 px-3 py-2.5"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {m.label}
                    </p>
                    <p className="font-headline text-xs sm:text-sm font-bold text-primary mt-0.5 truncate">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Semi-technical explanation */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-headline text-sm font-semibold text-foreground mb-1.5">
                    ¿Qué problema resuelve?
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {project.demoOverview}
                  </p>
                </div>

                <div>
                  <h4 className="font-headline text-sm font-semibold text-foreground mb-2.5">
                    Demostración semi-técnica paso a paso
                  </h4>
                  <ol className="space-y-2">
                    {project.howItWorks.map((stepText, idx) => (
                      <li
                        key={stepText}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-full bg-primary/15 text-primary font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h4 className="font-headline text-sm font-semibold text-foreground mb-2">
                    Puntos técnicos clave
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {project.bullets.map((bullet) => (
                      <div
                        key={bullet}
                        className="flex items-start gap-2 text-xs text-muted-foreground bg-secondary/35 border border-border/60 rounded-xl p-2.5 leading-relaxed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="brand">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-border bg-secondary/30 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                {project.caseStudySlug && (
                  <Button size="sm" asChild>
                    <a href={`/projects/${project.caseStudySlug}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      Caso de estudio completo
                    </a>
                  </Button>
                )}
                {project.liveUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live
                    </a>
                  </Button>
                )}
                {project.repoUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      <Code2 className="w-3.5 h-3.5" />
                      GitHub
                    </a>
                  </Button>
                )}
              </div>

              <Button variant="ghost" size="sm" onClick={onClose}>
                Cerrar
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
