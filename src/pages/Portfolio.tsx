import React, { useEffect, useState } from 'react';
import Section from '../components/ui/Section';
import { EmptyState, PageHero } from '../components/ui/Editorial';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { SEO } from '../components/SEO';
import { MPY_PROJECTS } from '../content/mpyContent';

export default function Portfolio() {
  const [projects, setProjects] = useState<any[]>(MPY_PROJECTS);
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'projects'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .filter((p: any) => p.status !== 'draft')
      .sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      if (projectsData.length > 0) setProjects(projectsData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const normalizeText = (text: string) => {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  };

  const displayProjects = projects;
  const categories = ['Tous', ...Array.from(new Set(displayProjects.map((p: any) => p.categoryId).filter(Boolean)))];

  const searchedProjects = displayProjects.filter(project => {
    if (!searchQuery) return true;
    const q = normalizeText(searchQuery);
    return (
      (project.title && normalizeText(project.title).includes(q)) ||
      (project.categoryId && normalizeText(project.categoryId).includes(q)) ||
      (project.description && normalizeText(project.description).includes(q)) ||
      (project.objectives && normalizeText(project.objectives).includes(q))
    );
  });

  const filteredProjects = activeCategory === 'Tous' ? searchedProjects : searchedProjects.filter((p: any) => p.categoryId === activeCategory);
  const [featured, ...rest] = filteredProjects;

  return (
    <div className="pt-24 lg:pt-32">
      <SEO
        title="Portfolio & Projets"
        description="Projets et réalisations publiés sur le portfolio de Mpy Nangkere Bertrand."
      />
      <Section bg="gray">
        <PageHero
          overtitle="Portfolio"
          title="Projets & réalisations"
          description="Sélection de projets documentés, classés par date et par catégorie."
          index={projects.length > 0 ? `${projects.length.toString().padStart(2, '0')} projets` : 'Projets'}
        />

        <div id="catalogue" className="mt-14 scroll-mt-32">
          <div className="flex flex-col gap-8 border-b border-white/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap gap-3">
              {categories.map((cat, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveCategory(cat as string)}
                  aria-pressed={activeCategory === cat}
                  className={`border px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
                    activeCategory === cat
                      ? 'border-gold bg-gold text-navy-dark'
                      : 'border-white/10 bg-transparent text-white/50 hover:border-gold/50 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <label htmlFor="project-search" className="sr-only">Rechercher un projet</label>
              <input
                id="project-search"
                type="search"
                placeholder="Rechercher un projet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-white/10 bg-navy py-3 pl-11 pr-4 font-light text-white transition-colors focus:border-gold focus:outline-none"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            </div>
          </div>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30">
            {isLoading ? 'Chargement…' : `${filteredProjects.length.toString().padStart(2, '0')} résultat(s)`}
          </p>

          {!isLoading && filteredProjects.length === 0 && (
            <div className="mt-10">
              <EmptyState
                title="Aucun projet à afficher"
                description={
                  projects.length === 0
                    ? "Les projets seront publiés ici dès qu'ils auront été renseignés et validés dans le CMS."
                    : "Aucun projet ne correspond à cette recherche ou à cette catégorie."
                }
              />
            </div>
          )}

          {featured && (
            <Link
              to={`/portfolio/${featured.id}`}
              className="group mt-10 grid overflow-hidden border border-white/5 bg-navy-dark transition-colors duration-300 hover:border-gold/30 lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-navy-light lg:aspect-auto lg:min-h-[420px]">
                {featured.coverImage ? (
                  <>
                    <div className="absolute inset-0 z-20 bg-navy/50 mix-blend-color transition-colors duration-700 group-hover:bg-transparent" />
                    <img
                      src={featured.coverImage}
                      alt={featured.title}
                      className="relative z-10 h-full w-full object-cover grayscale opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                    />
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">Visuel à venir</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-between p-8 lg:p-12">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                    {featured.categoryId || 'Projet'}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.3em] text-white/25">01</span>
                </div>
                <div className="mt-10">
                  <h2 className="font-serif text-3xl font-light leading-tight text-white lg:text-4xl">
                    {featured.title}
                  </h2>
                  {featured.description && (
                    <p className="mt-5 max-w-lg text-sm font-light leading-relaxed text-white/50 line-clamp-3">
                      {featured.description}
                    </p>
                  )}
                  <span className="mt-8 inline-flex items-center gap-2 border-b border-transparent pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 transition-colors group-hover:border-gold group-hover:text-gold">
                    Voir le détail <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          )}

          {rest.length > 0 && (
            <div className="mt-px grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((project) => (
                <Link
                  to={`/portfolio/${project.id}`}
                  key={project.id}
                  className="group block bg-navy-dark transition-colors duration-300 hover:bg-navy-light"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-navy-light">
                    {project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="h-full w-full object-cover grayscale opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">Visuel à venir</span>
                      </div>
                    )}
                  </div>
                  <div className="p-7">
                    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
                      {project.categoryId || 'Général'}
                    </span>
                    <h3 className="mt-4 font-serif text-2xl font-light leading-tight text-white">{project.title}</h3>
                    <span className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 transition-colors group-hover:text-gold">
                      Voir le détail <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
