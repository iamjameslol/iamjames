'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projectsData, Project } from '@/data/projects';
import { BookOpen, Laptop, Smartphone, Globe, Layers, ArrowUpRight, Guitar } from 'lucide-react';
import ProjectModal from './ProjectModal';
import { useWipe } from './PageTransition';

type CategoryFilter = 'All' | Project['category'];

export default function ProjectGallery() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);
  const wipe = useWipe();

  const categories: CategoryFilter[] = ['All', 'Android App', 'PWA', 'Windows App', 'Book', 'Website', 'Woodworking'];

  const filteredProjects = selectedCategory === 'All'
    ? projectsData
    : projectsData.filter(p => p.category === selectedCategory);

  const visibleProjects = showAll ? filteredProjects : filteredProjects.slice(0, 6);

  const getCategoryIcon = (category: Project['category']) => {
    switch (category) {
      case 'Android App':
        return <Smartphone className="w-3.5 h-3.5" />;
      case 'PWA':
        return <Layers className="w-3.5 h-3.5" />;
      case 'Windows App':
        return <Laptop className="w-3.5 h-3.5" />;
      case 'Book':
        return <BookOpen className="w-3.5 h-3.5" />;
      case 'Website':
        return <Globe className="w-3.5 h-3.5" />;
      case 'Woodworking':
        return <Guitar className="w-3.5 h-3.5" />;
    }
  };

  const handleTilt = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section id="projects" className="max-w-6xl mx-auto w-full px-6 py-20 border-t border-border/60">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="space-y-3">
          <span className="section-label">Projects</span>
          <h2 className="text-3xl md:text-4xl font-extrabold font-mono tracking-tight">
            Selected <span className="text-accent">work</span>
          </h2>
          <p className="text-muted-foreground max-w-xl text-sm font-mono leading-relaxed">
            Systems development, desktop diagnostics, creative literature, and interactive web tools.
          </p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setShowAll(false);
              }}
              className={`px-4 py-1.5 rounded-full text-[11px] font-mono border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-accent text-[#0f0e1a] border-accent font-bold'
                  : 'border-border text-muted-foreground hover:border-accent/50 hover:text-accent'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Projects Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {visibleProjects.map((project) => {
            const thumb = project.images.length > 0 ? project.images[0] : project.iconUrl;
            const isScreenshot = project.images.length > 0;
            return (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                onClick={() => wipe(() => setActiveProject(project))}
                onMouseMove={handleTilt}
                className="rounded-2xl overflow-hidden border border-border bg-card card-glow card-shadow hover:border-accent/40 hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col"
              >
                {/* Preview */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0a14] border-b border-border">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={project.title}
                      className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                        isScreenshot ? 'object-cover object-top' : 'object-contain p-10 opacity-90'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-accent">
                      {getCategoryIcon(project.category)}
                    </div>
                  )}
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono bg-background/80 backdrop-blur-md border border-border text-accent">
                    {getCategoryIcon(project.category)}
                    {project.category}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex flex-col flex-grow gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-lg font-bold font-mono tracking-tight group-hover:text-accent transition-colors line-clamp-1">
                      {project.title}
                    </h4>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-muted-foreground group-hover:text-accent group-hover:rotate-45 transition-all" />
                  </div>
                  <p className="text-[13px] font-mono text-muted-foreground leading-relaxed line-clamp-2 flex-grow">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.tech.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-border text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                    {project.tech.length > 3 && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-border text-muted-foreground">
                        +{project.tech.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Browse all / less pill */}
      {filteredProjects.length > 6 && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setShowAll((v) => !v)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border text-xs font-mono hover:border-accent hover:text-accent transition-colors cursor-pointer"
          >
            ✦ {showAll ? 'Show fewer projects' : `Browse all ${filteredProjects.length} projects`}
          </button>
        </div>
      )}

      {/* Project Details / Book Reader Modal */}
      <AnimatePresence>
        {activeProject && (
          <ProjectModal project={activeProject} onClose={() => wipe(() => setActiveProject(null))} />
        )}
      </AnimatePresence>
    </section>
  );
}
