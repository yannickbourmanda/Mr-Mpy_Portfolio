import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import Section from '../components/ui/Section';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ChevronLeft, ChevronRight, X, ExternalLink } from 'lucide-react';
import { findLocalProject } from '../content/mpyContent';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [openImageIndex, setOpenImageIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      const localProject = findLocalProject(id);

      try {
        const docRef = doc(db, 'projects', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.platformId === PLATFORM_CONFIG.id) {
            setProject({ id: docSnap.id, ...data });
          } else if (localProject) {
            setProject({ ...localProject });
          }
        } else if (localProject) {
          setProject({ ...localProject });
        }
      } catch (error) {
        console.error("Error fetching project:", error);
        if (localProject) setProject({ ...localProject });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  if (isLoading) {
    return (
      <div className="pt-24 lg:pt-32 min-h-screen bg-navy text-white flex items-center justify-center">
        Chargement...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="pt-24 lg:pt-32 min-h-screen bg-navy text-white flex items-center justify-center flex-col">
        <h2 className="text-2xl mb-4">Projet introuvable</h2>
        <Link to="/portfolio" className="text-gold flex items-center hover:text-white transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Retour au portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 lg:pt-32 pb-20 bg-navy min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
        <Link to="/portfolio" className="inline-flex items-center text-sm text-gold hover:text-white transition-colors mb-12">
          <ArrowLeft size={16} className="mr-2" /> Retour au portfolio
        </Link>
        
        <div className="mb-12">
          {project.categoryId && (
            <span className="text-gold text-[10px] font-bold tracking-[0.3em] uppercase block mb-4">
              {project.categoryId}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-serif text-white leading-tight font-light mb-6">
            {project.title}
          </h1>
          {(project.stage || project.period || project.location) && (
            <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6">
              {project.stage && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">Statut</dt>
                  <dd className="mt-1 text-sm font-light text-white/70">{project.stage}</dd>
                </div>
              )}
              {project.period && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">Période</dt>
                  <dd className="mt-1 text-sm font-light text-white/70">{project.period}</dd>
                </div>
              )}
              {project.location && (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">Lieu</dt>
                  <dd className="mt-1 text-sm font-light text-white/70">{project.location}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        {project.coverImage && (
          <div className="w-full aspect-video md:aspect-[21/9] overflow-hidden mb-16 border border-white/10 relative bg-navy-light">
            <div className="absolute inset-0 bg-navy-dark animate-pulse" /> {/* Placeholder */}
            <img src={project.coverImage} alt={project.title} className="w-full h-full object-cover relative z-10" loading="eager" />
          </div>
        )}

        <div className="max-w-3xl mx-auto text-white/70 prose prose-invert prose-lg prose-gold">
          {project.description && (
            <p className="text-xl md:text-2xl font-serif text-white/90 leading-relaxed mb-12 italic border-l-2 border-gold pl-6">
              {project.description}
            </p>
          )}

          {project.objectives && (
            <div className="mb-12">
              <h3 className="text-2xl font-serif text-white mb-4">Objectifs</h3>
              <p className="text-white/80 font-light leading-relaxed whitespace-pre-wrap">{project.objectives}</p>
            </div>
          )}

          {project.methodology && (
            <div className="mb-12">
              <h3 className="text-2xl font-serif text-white mb-4">Méthodologie</h3>
              <p className="text-white/80 font-light leading-relaxed whitespace-pre-wrap">{project.methodology}</p>
            </div>
          )}

          {project.results && (
            <div className="mb-12">
              <h3 className="text-2xl font-serif text-white mb-4">Résultats</h3>
              <p className="text-white/80 font-light leading-relaxed whitespace-pre-wrap">{project.results}</p>
            </div>
          )}
          
          {project.content && (
            <div 
              className="markdown-body text-white/80 font-light leading-relaxed text-lg"
              dangerouslySetInnerHTML={{ __html: project.content || '' }}
            />
          )}

          {project.sourceUrl && (
            <p className="mt-12 border-t border-white/10 pt-6 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/30">
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-gold"
              >
                Source documentaire <ExternalLink size={12} />
              </a>
            </p>
          )}
        </div>

        {project.galleryImages && project.galleryImages.length > 0 && (
          <div className="max-w-7xl mx-auto mt-24 border-t border-white/10 pt-16">
            <h3 className="text-2xl font-serif text-white mb-8 border-l-2 border-gold pl-4">Galerie</h3>
            
            <div className="flex gap-4 overflow-x-auto pb-8 custom-scrollbar snap-x">
              {project.galleryImages.map((img: string, idx: number) => (
                <div key={idx} className="shrink-0 w-[200px] sm:w-[280px] aspect-square border border-white/10 bg-navy-light overflow-hidden group relative snap-center rounded">
                  <div className="absolute inset-0 bg-navy-dark animate-pulse" /> {/* Placeholder while loading */}
                  <img src={img} alt={`Galerie ${idx + 1}`} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-transform duration-700 group-hover:scale-105 relative z-10" loading="lazy" />
                  
                  <div className="absolute inset-0 bg-navy-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center">
                    <button onClick={() => setOpenImageIndex(idx)} className="bg-navy-dark/80 text-white px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase border border-white/20 hover:border-gold hover:text-gold transition-all backdrop-blur-sm">
                      Voir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Overlay for Images */}
        {openImageIndex !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/95 backdrop-blur-md">
            <button 
              onClick={() => setOpenImageIndex(null)}
              className="absolute top-6 right-6 lg:top-10 lg:right-10 text-white/50 hover:text-white transition-colors z-[110]"
            >
              <X size={32} />
            </button>
            
            {project.galleryImages.length > 1 && (
              <button 
                onClick={() => setOpenImageIndex((prev) => (prev! - 1 + project.galleryImages.length) % project.galleryImages.length)}
                className="absolute left-4 lg:left-10 text-white/50 hover:text-white transition-colors z-[110]"
              >
                <ChevronLeft size={48} />
              </button>
            )}

            <div className="max-w-[90vw] max-h-[85vh] z-[105]">
              <img 
                src={project.galleryImages[openImageIndex]} 
                alt={`Viewer ${openImageIndex + 1}`} 
                className="max-w-full max-h-[85vh] object-contain shadow-2xl"
              />
            </div>

            {project.galleryImages.length > 1 && (
              <button 
                onClick={() => setOpenImageIndex((prev) => (prev! + 1) % project.galleryImages.length)}
                className="absolute right-4 lg:right-10 text-white/50 hover:text-white transition-colors z-[110]"
              >
                <ChevronRight size={48} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
