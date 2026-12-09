import { motion } from 'framer-motion';
import {
  Mail,
  FolderGit2,
  Download,
  BadgeCheck,
  Code2,
  Briefcase,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PROFILE, STATS } from '@/data/portfolio';

export default function HeroSection() {
  const openQuickContact = () => {
    window.dispatchEvent(new CustomEvent('open-quick-contact'));
  };

  return (
    <section
      id="hero"
      className="hero-glow overflow-x-clip pt-7 pb-10 md:pt-20 md:pb-24 px-4 sm:px-5 md:px-8 bg-background border-b border-border/50"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 min-w-0"
          >
            {/* Mobile compact identity header */}
            <div className="flex items-center gap-4 md:block mb-4 md:mb-0">
              <img
                src={PROFILE.photoPath}
                alt={PROFILE.fullName}
                width={84}
                height={84}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-primary/60 shadow-md shrink-0 md:hidden"
              />
              <div className="min-w-0">
                <Badge
                  variant="success"
                  className="mb-2 md:mb-6 px-2.5 py-1 gap-1.5 text-[11px] font-semibold"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-green" />
                  {PROFILE.status}
                </Badge>

                <h1 className="font-headline text-2xl sm:text-3xl md:text-5xl lg:text-[3.4rem] font-bold text-foreground leading-[1.12] tracking-tight md:mb-4">
                  {PROFILE.name}{' '}
                  <br className="hidden md:block" />
                  <span className="text-primary">{PROFILE.lastName}</span>
                </h1>
              </div>
            </div>

            <p className="text-sm md:text-base text-muted-foreground mb-5 md:mb-8 leading-relaxed">
              {PROFILE.role}
              <br />
              <span className="text-foreground/90 font-medium">{PROFILE.tagline}</span>
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6 md:mb-10 pb-5 md:pb-8 border-b border-border max-w-md">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="font-headline text-2xl md:text-3xl font-bold text-primary">
                    {stat.value}
                  </div>
                  <div className="text-[10px] md:text-[11px] text-muted-foreground uppercase tracking-wider mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-2.5">
              <Button size="sm" className="md:h-10 md:px-5 md:text-sm" onClick={openQuickContact}>
                <Mail className="w-4 h-4" />
                Contáctame
              </Button>
              <Button variant="outline" size="sm" className="md:h-10 md:px-5 md:text-sm" asChild>
                <a href="#projects">
                  <FolderGit2 className="w-4 h-4" />
                  Proyectos
                </a>
              </Button>
              <Button variant="outline" size="sm" className="md:h-10 md:px-5 md:text-sm" asChild>
                <a href={PROFILE.cvPath} download>
                  <Download className="w-4 h-4" />
                  CV
                </a>
              </Button>
            </div>

            {/* Mobile quick social row */}
            <div className="flex md:hidden flex-wrap gap-2 mt-4">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary border border-border rounded-lg px-2.5 py-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                GitHub
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary border border-border rounded-lg px-2.5 py-1.5"
              >
                <Briefcase className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            </div>
          </motion.div>

          {/* Right column (desktop showcase) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex order-2 flex-col items-end gap-5"
          >
            <div className="relative">
              <img
                src={PROFILE.photoPath}
                alt={PROFILE.fullName}
                width={288}
                height={288}
                className="w-64 h-64 lg:w-72 lg:h-72 photo-frame"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.35 }}
                className="absolute -bottom-3 -left-3 bg-card border border-border rounded-xl px-3.5 py-2 shadow-lg flex items-center gap-2"
              >
                <BadgeCheck className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold text-foreground">
                  DevOps · Cloud Híbrida
                </span>
              </motion.div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              <Button variant="outline" size="sm" asChild>
                <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Code2 className="w-3.5 h-3.5" />
                  GitHub
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  <Briefcase className="w-3.5 h-3.5" />
                  LinkedIn
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={PROFILE.websiteUrl} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-3.5 h-3.5" />
                  Web
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
