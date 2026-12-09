import React, { useEffect, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { Link } from 'react-router-dom';
import Section, { SectionHeader } from '../components/ui/Section';
import { EmptyState, PageHero } from '../components/ui/Editorial';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { SEO } from '../components/SEO';
import { MPY_EXPERTISE } from '../content/mpyContent';

const IconRenderer = ({ name, size = 48, className = "", strokeWidth = 1 }: { name: string, size?: number, className?: string, strokeWidth?: number }) => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.Target;
  return <IconComponent size={size} className={className} strokeWidth={strokeWidth} />;
};

export default function Services() {
  const [services, setServices] = useState<any[]>(MPY_EXPERTISE);
  const [publications, setPublications] = useState<any[]>([]);

  useEffect(() => {
    const qServices = query(collection(db, 'services'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubServices = onSnapshot(qServices, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const active = data.filter((s: any) => s.status !== 'inactive').sort((a: any, b: any) => (a.order || 0) - (b.order || 0));
      if (active.length > 0) setServices(active);
    });

    const qPubs = query(collection(db, 'publications'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubPubs = onSnapshot(qPubs, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPublications(data.filter((p: any) => p.status === 'published').sort((a: any, b: any) => (a.order || 0) - (b.order || 0)));
    });

    return () => {
      unsubServices();
      unsubPubs();
    };
  }, []);

  return (
    <div className="pt-24 lg:pt-32">
      <SEO
        title="Expertise"
        description="Domaines d'expertise publiés sur le portfolio de Mpy Nangkere Bertrand."
      />
      <Section bg="navy">
        <PageHero
          overtitle="Domaines d'expertise"
          title="Expertise"
          description="Domaines de pratique renseignés et vérifiés dans le portfolio."
          index={services.length > 0 ? `${services.length.toString().padStart(2, '0')} domaines` : 'Expertise'}
        />

        <div className="mt-16">
          {services.length > 0 ? (
            <div className="grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-2">
              {services.map((service, i) => (
                <article
                  key={service.id || i}
                  className="group relative flex flex-col gap-8 bg-navy p-8 transition-colors duration-300 hover:bg-navy-light sm:p-10"
                >
                  <div className="absolute left-0 top-0 h-full w-[1px] origin-top scale-y-0 bg-gold transition-transform duration-500 group-hover:scale-y-100" />
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[10px] tracking-[0.3em] text-gold/40 transition-colors group-hover:text-gold">
                      {(i + 1).toString().padStart(2, '0')}
                    </span>
                    <div className="text-gold/40 transition-colors duration-500 group-hover:text-gold">
                      <IconRenderer name={service.iconName || 'Target'} size={40} strokeWidth={1} />
                    </div>
                  </div>
                  <div>
                    {service.kicker && (
                      <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.25em] text-gold/70">
                        {service.kicker}
                      </span>
                    )}
                    <h2 className="font-serif text-2xl font-light text-white lg:text-3xl">{service.title}</h2>
                    <p className="mt-4 text-sm font-light leading-relaxed text-white/55 whitespace-pre-wrap md:text-base">
                      {service.desc || service.description}
                    </p>
                    {service.reference && (
                      <p className="mt-6 border-t border-white/5 pt-4 text-[10px] uppercase leading-relaxed tracking-[0.15em] text-white/30">
                        {service.referenceUrl ? (
                          <a
                            href={service.referenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="transition-colors hover:text-gold"
                          >
                            {service.reference}
                          </a>
                        ) : (
                          service.reference
                        )}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucun domaine publié"
              description="Les domaines d'expertise seront affichés dès qu'ils auront été renseignés dans le CMS."
              note="Contenu non vérifié : aucune expertise n'est inventée."
            />
          )}
        </div>
      </Section>

      <Section bg="gray">
        <SectionHeader
          title="Publications"
          subtitle="Dernières parutions"
          description="Articles, notes et travaux publiés, classés par date."
          index="Documents"
        />
        <div>
          {publications.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {publications.map((pub, i) => (
                <article key={pub.id} className="group flex flex-col overflow-hidden border border-white/5 bg-navy transition-colors duration-500 hover:border-gold/30">
                  <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
                    <span className="font-mono text-[10px] tracking-[0.3em] text-gold/60">
                      {(i + 1).toString().padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">{pub.date}</span>
                  </div>
                  {pub.image && (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={pub.image}
                        alt={pub.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{pub.category}</span>
                    <h3 className="mt-4 font-serif text-xl leading-snug text-white line-clamp-2">{pub.title}</h3>
                    <p className="mt-3 flex-1 text-sm font-light leading-relaxed text-white/55 line-clamp-3">{pub.shortDescription}</p>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <span className="text-xs font-light text-white/35">{pub.author}</span>
                      <Link
                        to={`/publications/${pub.id}`}
                        className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition-colors hover:text-white"
                      >
                        Consulter
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucune publication"
              description="Les publications seront affichées ici dès leur publication dans le CMS."
            />
          )}
        </div>
      </Section>
    </div>
  );
}
