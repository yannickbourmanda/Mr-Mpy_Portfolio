import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';
import Section, { SectionHeader } from '../components/ui/Section';
import Button from '../components/ui/Button';
import { collection, query, onSnapshot, where, doc, limit } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { SEO } from '../components/SEO';
import { MPY_HOMEPAGE, MPY_EXPERTISE, MPY_PROJECTS } from '../content/mpyContent';

export default function Home() {
  const [featuredProjects, setFeaturedProjects] = useState<any[]>(() => MPY_PROJECTS.slice(0, 2));
  const [homeServices, setHomeServices] = useState<any[]>(MPY_EXPERTISE);
  const [homeData, setHomeData] = useState<any>(MPY_HOMEPAGE);

  useEffect(() => {
    // Projects
    const q = query(collection(db, 'projects'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribeProjects = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .filter((p: any) => p.status !== 'draft')
      .sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)).slice(0, 2);
      // Keep the reviewed local content when the CMS collection is empty.
      if (projectsData.length > 0) setFeaturedProjects(projectsData);
    });

    // Home data
    const docRef = doc(db, 'homepage', PLATFORM_CONFIG.id);
    const unsubscribeHome = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setHomeData((prev: any) => ({
          ...prev,
          ...data,
          hero: { ...prev.hero, ...(data.hero || {}) },
          aboutPreview: { ...prev.aboutPreview, ...(data.aboutPreview || {}) },
          servicesPreview: { ...prev.servicesPreview, ...(data.servicesPreview || {}) },
          portfolioPreview: { ...prev.portfolioPreview, ...(data.portfolioPreview || {}) },
          statistics: data.statistics || prev.statistics
        }));
      }
    });

    // Services
    const sQuery = query(collection(db, 'services'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribeServices = onSnapshot(sQuery, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter((s: any) => s.status === 'active');
        if (data.length > 0) {
          setHomeServices(data.sort((a: any, b: any) => (a.order || 0) - (b.order || 0)).slice(0, 8));
        }
    });

    return () => {
      unsubscribeProjects();
      unsubscribeHome();
      unsubscribeServices();
    };
  }, []);

  const displayProjects = featuredProjects.map(p => ({ 
    id: p.id, 
    tag: p.categoryId || 'Projet', 
    title: p.title, 
    img: p.coverImage || '' 
  }));

  return (
    <>
      <SEO 
        title="Accueil" 
        description="Portfolio professionnel de Mpy Nangkere Bertrand." 
      />
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center bg-navy overflow-hidden">
        {/* Geometric central line */}
        <div className="absolute top-0 left-1/2 w-[1px] h-full bg-white/5 hidden lg:block pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full py-32 lg:py-0">
          <div className="grid lg:grid-cols-12 gap-16 lg:gap-8 items-center">
            
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-7 relative z-10 order-2 lg:order-1"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-[1px] bg-gold hidden md:block"></div>
                <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold">
                  {homeData.hero.overtitle}
                </span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-serif text-white font-light mb-8 leading-[0.95] tracking-tight">
                {homeData.hero.title} <br />
                <span className="text-gold italic pr-2">
                  {homeData.hero.subtitle}
                </span>
              </h1>

              {Array.isArray(homeData.hero.roles) && homeData.hero.roles.length > 0 && (
                <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-3">
                  {homeData.hero.roles.map((role: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                      <span className="h-1 w-1 bg-gold" aria-hidden="true" />
                      {role}
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-lg text-white/50 font-light mb-12 max-w-xl leading-relaxed whitespace-pre-wrap">
                {homeData.hero.description}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <Button href={homeData.hero.primaryButtonLink} variant="primary" size="lg">
                  {homeData.hero.primaryButtonText}
                </Button>
                <Button href={homeData.hero.secondaryButtonLink} variant="ghost" className="flex items-center gap-4">
                  <span className="text-white/60 group-hover:text-gold tracking-[0.2em] uppercase text-xs font-bold">{homeData.hero.secondaryButtonText}</span>
                  <span className="text-gold">→</span>
                </Button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="lg:col-span-5 h-full flex items-center justify-end relative order-1 lg:order-2"
            >
              <div className="relative w-full max-w-[340px] h-[480px] mx-auto lg:mr-0 lg:ml-auto">
                <div className="absolute -top-6 -right-6 w-full h-full border border-gold/20 z-0"></div>
                <div className="absolute inset-0 bg-navy-light z-10 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-gold/30 via-transparent to-navy/60 z-20 mix-blend-overlay"></div>
                  <div className="text-gold/10 text-[6rem] sm:text-[8rem] font-serif select-none leading-[0.8] absolute flex flex-col items-center">
                    <span>MPY</span>
                    <span className="text-[2.5rem] sm:text-[3rem] tracking-[0.3em]">PORTFOLIO</span>
                  </div>
                  {homeData.hero.image && (
                    <img 
                      src={homeData.hero.image}
                      alt="Portrait" 
                      className="w-full h-full object-cover relative z-10 opacity-90 hover:opacity-100 transition-all duration-700"
                    />
                  )}
                  <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-navy via-navy/80 to-transparent z-20"></div>
                </div>
                
                {/* Expertise floating geometric card */}
                <div className="absolute -bottom-8 -left-8 md:-left-12 z-30 bg-navy border border-gold/30 p-6 md:p-8 shadow-2xl">
                  <p className="text-[10px] text-gold font-bold uppercase tracking-[0.3em] mb-2">Expertise</p>
                  <p className="text-xs text-white/80 leading-relaxed max-w-[200px] whitespace-pre-wrap">
                    {homeData.hero.expertiseText}
                  </p>
                </div>
                
                {/* Side geometric line */}
                <div className="absolute top-1/2 -right-12 -translate-y-1/2 flex-col gap-12 z-20 hidden lg:flex">
                  <div className="w-[1px] h-24 bg-gradient-to-b from-transparent via-gold to-transparent"></div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics — displayed only when verified figures exist in the CMS. */}
      {homeData.statistics.length > 0 && (
      <section className="bg-navy border-t border-white/5 py-16 px-6 lg:px-12 relative z-20">
        <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap justify-between items-center gap-8 md:gap-16">
          {homeData.statistics.map((stat: any, i: number) => (
            <React.Fragment key={i}>
              <div className="flex flex-col flex-1 text-center lg:text-left">
                <span className="text-4xl lg:text-5xl font-light text-gold font-serif mb-2">{stat.num}</span>
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">{stat.label}</span>
              </div>
              {i < homeData.statistics.length - 1 && <div className="hidden lg:block w-[1px] h-16 bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>}
            </React.Fragment>
          ))}
        </div>
      </section>
      )}

      {/* About Preview */}
      <section className="bg-navy-light py-24 px-6 lg:px-12 border-t border-white/5 relative z-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-[1px] bg-gold"></div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">{homeData.aboutPreview?.overtitle || "Introduction"}</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-light text-white mb-8 leading-tight">
              {homeData.aboutPreview?.titlePart1 || "Une vision portée par "} <span className="font-semibold text-gold">{homeData.aboutPreview?.titleHighlight || "l'action et l'engagement"}</span>
            </h2>
            {homeData.aboutPreview?.quote && (
              <p className="text-white/80 leading-relaxed text-lg font-light mb-6 italic">
                {homeData.aboutPreview.quote}
              </p>
            )}
            <p className="text-white/60 leading-relaxed mb-8 whitespace-pre-wrap">
              {homeData.aboutPreview?.text}
            </p>
            <Button href={homeData.aboutPreview?.buttonLink || "/a-propos"} variant="outline">{homeData.aboutPreview?.buttonText || "Lire mon parcours"}</Button>
          </div>
          <div className="relative">
            {homeData.aboutPreview?.image ? (
              <img src={homeData.aboutPreview.image} alt="Mpy Nangkere Bertrand" className="w-full aspect-square object-cover opacity-80" />
            ) : (
              <div className="w-full aspect-square border border-white/10 bg-navy flex items-center justify-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">Visuel à venir</span>
              </div>
            )}
            <div className="absolute -inset-4 border border-gold/30 -z-10 translate-x-4 translate-y-4 hidden md:block" />
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <Section bg="gray">
        <SectionHeader title={homeData.servicesPreview?.title || "Domaines d'Expertise"} subtitle={homeData.servicesPreview?.overtitle || "Services"} centered />
        <div className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {homeServices.slice(0, 8).map((service, i) => {
             const Icon = (LucideIcons as any)[service.iconName || 'Target'] || LucideIcons.Target;
             return (
             <div key={i} className="bg-navy-dark p-8 transition-colors duration-300 hover:bg-navy-light relative group overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
                <div className="flex items-start justify-between mb-10">
                  <Icon className="w-8 h-8 text-gold opacity-80 group-hover:opacity-100 transition-opacity" strokeWidth={1} />
                  <span className="text-[10px] font-mono tracking-[0.3em] text-white/25 group-hover:text-gold/60 transition-colors">
                    {(i + 1).toString().padStart(2, '0')}
                  </span>
                </div>
                <h3 className="text-xl font-serif text-white mb-4 leading-snug">{service.title}</h3>
                <p className="text-white/50 leading-relaxed mb-6 font-light text-sm line-clamp-3">{service.description}</p>
                <Link to="/services" className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase hover:text-gold flex items-center transition-colors pb-1 border-b border-transparent hover:border-gold w-fit inline-flex mt-auto">
                  Découvrir
                </Link>
             </div>
             );
          })}
        </div>
        {homeServices.length === 0 && (
          <div className="border border-dashed border-white/15 px-8 py-12 text-center">
            <p className="font-serif text-xl font-light text-white/60">Domaines d'expertise à publier</p>
            <p className="mt-3 text-sm font-light text-white/40">Les domaines seront affichés dès qu'ils auront été renseignés dans le CMS.</p>
          </div>
        )}
        <div className="text-center mt-16">
           <Button href={homeData.servicesPreview?.buttonLink || "/services"} variant="outline">{homeData.servicesPreview?.buttonText || "Voir toutes mes expertises"}</Button>
        </div>
      </Section>

      {/* Portfolio Preview */}
      <Section bg="navy">
        <SectionHeader title={homeData.portfolioPreview?.title || "Mes Projets Principaux"} subtitle={homeData.portfolioPreview?.overtitle || "Portfolio"} />
        {displayProjects.length === 0 ? (
           <p className="text-white/50 italic mb-16">Aucun projet à afficher pour le moment.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {displayProjects.map((project, i) => (
              <Link to={`/portfolio/${project.id || ''}`} key={i} className="group relative overflow-hidden block aspect-[4/3] border border-white/5">
                <div className="absolute inset-0 bg-navy/60 group-hover:bg-navy/20 mix-blend-multiply z-10 transition-colors duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/40 to-transparent z-10" />
                {project.img ? (
                  <img src={project.img} alt={project.title} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-navy-light">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">Visuel à venir</span>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 p-8 md:p-12 z-20">
                  <span className="text-gold text-[10px] font-bold tracking-[0.3em] uppercase mb-4 block">{project.tag}</span>
                  <h3 className="text-3xl font-serif text-white leading-tight">{project.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
        <div className="flex justify-start">
          <Button href={homeData.portfolioPreview?.buttonLink || "/portfolio"} variant="secondary">{homeData.portfolioPreview?.buttonText || "Voir Tous Les Projets"}</Button>
        </div>
      </Section>

    </>
  );
}
