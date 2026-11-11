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
  return (
    <section
      id="hero"
      className="pt-14 pb-20 md:pt-20 md:pb-28 px-5 md:px-8 bg-background border-b border-border/50"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 md:order-1"
          >
            <Badge
              variant="success"
              className="mb-6 px-3 py-1.5 gap-2 text-xs font-semibold"
            >
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse-green" />
              {PROFILE.status}
            </Badge>

            <h1 className="font-headline text-4xl md:text-5xl lg:text-[3.4rem] font-bold text-foreground leading-[1.12] tracking-tight mb-4">
              {PROFILE.name}
              <br />
              <span className="text-primary">{PROFILE.lastName}</span>
            </h1>

            <p className="text-base text-muted-foreground mb-8 leading-relaxed">
              {PROFILE.role}
              <br />
              <span className="text-foreground/90 font-medium">{PROFILE.tagline}</span>
            </p>

            {/* Stats */}
            <div className="flex gap-8 mb-10 pb-8 border-b border-border">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="font-headline text-3xl font-bold text-primary">
                    {stat.value}
                  </div>
                  <div className="text-[11px] text-muted-foreground uppercase tracking-widest mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <a href="#contact">
                  <Mail className="w-4 h-4" />
                  Contáctame
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="#projects">
                  <FolderGit2 className="w-4 h-4" />
                  Ver proyectos
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={PROFILE.cvPath} download>
                  <Download className="w-4 h-4" />
                  Descargar CV
                </a>
              </Button>
            </div>
          </motion.div>

          {/* Right column: Photo + social links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 md:order-2 flex flex-col items-center md:items-end gap-5"
          >
            <div className="relative">
              <img
                src={PROFILE.photoPath}
                alt={PROFILE.fullName}
                width={288}
                height={288}
                className="w-56 h-56 md:w-64 md:h-64 lg:w-72 lg:h-72 photo-frame"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.35 }}
                className="absolute -bottom-3 -left-3 bg-card border border-border rounded-xl px-3.5 py-2 shadow-lg flex items-center gap-2"
              >
                <BadgeCheck className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold text-foreground">
                  DevOps · Cloud
                </span>
              </motion.div>
            </div>

            {/* Social links */}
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
