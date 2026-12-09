import React, { useEffect, useState } from 'react';
import Section from '../components/ui/Section';
import { EmptyState, PageHero, SectionIndex, SectionLabel } from '../components/ui/Editorial';
import { collection, query, onSnapshot, doc, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { Button } from '@/components/ui/button';
import { CVModal } from '../components/CVModal';
import { FileText } from 'lucide-react';
import { MPY_ABOUT, MPY_TIMELINE, MPY_SKILLS, MPY_LANGUAGES } from '../content/mpyContent';

export default function About() {
  const [data, setData] = useState<any>(MPY_ABOUT);
  const [timeline, setTimeline] = useState<any[]>(MPY_TIMELINE);
  const [skills, setSkills] = useState<any[]>(
    MPY_SKILLS.map((name, i) => ({ id: `local-skill-${i}`, name, order: i }))
  );
  const [languages, setLanguages] = useState<any[]>(
    MPY_LANGUAGES.map((name, i) => ({ id: `local-language-${i}`, name, order: i }))
  );
  const [cvData, setCvData] = useState<any>(null);
  const [isCVModalOpen, setIsCVModalOpen] = useState(false);

  useEffect(() => {
    // Fetch CV
    const unsubCV = onSnapshot(doc(db, 'settings', 'cv'), (docSnap) => {
      if (docSnap.exists()) {
        const cv = docSnap.data();
        // Only the CV explicitly attached to this platform may be published.
        setCvData(cv.platformId === PLATFORM_CONFIG.id ? cv : null);
      } else {
        setCvData(null);
      }
    });

    // Fetch About
    const docRef = doc(db, 'about', PLATFORM_CONFIG.id);
    const unsubscribeAbout = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setData((prev: any) => ({ ...prev, ...docSnap.data() }));
      }
    });

    // Fetch Timeline
    const qTimeline = query(collection(db, 'timeline'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribeTimeline = onSnapshot(qTimeline, (snapshot) => {
      if (!snapshot.empty) {
        const tData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
          .sort((a: any, b: any) => a.order - b.order);
        setTimeline(tData);
      }
    });

    // Fetch Skills
    const qSkills = query(collection(db, 'skills'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribeSkills = onSnapshot(qSkills, (snapshot) => {
      const sData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a: any, b: any) => a.order - b.order);
      if (sData.length > 0) setSkills(sData);
    });

    // Fetch Languages
    const qLanguages = query(collection(db, 'languages'), where('platformId', '==', PLATFORM_CONFIG.id));
    const unsubscribeLanguages = onSnapshot(qLanguages, (snapshot) => {
      const lData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a: any, b: any) => a.order - b.order);
      if (lData.length > 0) setLanguages(lData);
    });

    return () => {
      unsubCV();
      unsubscribeAbout();
      unsubscribeTimeline();
      unsubscribeSkills();
      unsubscribeLanguages();
    };
  }, []);

  const experiences = timeline.filter(item => !item.type || item.type === 'experience');
  const education = timeline.filter(item => item.type === 'education');
  const leadership = timeline.filter(item => item.type === 'leadership');
  const hasProfileContent = Boolean(data.biography || data.description);

  const sectionItems = [
    experiences.length > 0 && { id: 'parcours', label: 'Parcours', index: '01' },
    education.length > 0 && { id: 'formation', label: 'Formation', index: '02' },
    leadership.length > 0 && { id: 'engagement', label: 'Engagement', index: '03' },
    skills.length > 0 && { id: 'competences', label: 'Compétences', index: '04' },
    languages.length > 0 && { id: 'langues', label: 'Langues', index: '05' },
  ].filter(Boolean) as Array<{ id: string; label: string; index: string }>;

  return (
    <div className="pt-24 lg:pt-32">
      <Section bg="navy">
        <PageHero
          overtitle="À propos"
          title={data.headline || 'Qui suis-je ?'}
          description={data.title || undefined}
          index="Profil"
        />

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="relative">
              {data.profileImage ? (
                <img
                  src={data.profileImage}
                  alt="Portrait de Mpy Nangkere Bertrand"
                  className="w-full aspect-[4/5] object-cover"
                />
              ) : (
                <div className="flex aspect-[4/5] w-full flex-col items-center justify-center border border-white/10 bg-navy-light">
                  <span className="text-[10px] uppercase tracking-[0.35em] text-white/25">Portrait</span>
                  <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-white/15">à venir</span>
                </div>
              )}
              <div className="absolute -inset-4 -z-10 hidden translate-x-4 translate-y-4 border border-gold/25 md:block" />
            </div>

            {data.signatureImage ? (
              <img src={data.signatureImage} alt="Signature" className="mt-10 h-16 object-contain opacity-70" />
            ) : (
              <span className="mt-10 block font-serif text-3xl italic text-white/15">
                {data.signatureText || 'Mpy Nangkere Bertrand'}
              </span>
            )}
          </div>

          <div className="lg:col-span-8">
            {hasProfileContent ? (
              <>
                {data.biography && (
                  <p className="text-lg font-light leading-relaxed text-white/65 whitespace-pre-wrap">
                    {data.biography}
                  </p>
                )}
                {data.description && (
                  <p className="mt-6 leading-relaxed font-light text-white/50 whitespace-pre-wrap">
                    {data.description}
                  </p>
                )}
              </>
            ) : (
              <EmptyState
                title="Biographie en cours de validation"
                description="Aucun contenu biographique n'est publié pour le moment. Cette section sera renseignée depuis le CMS après vérification des informations."
                note="Aucune information non vérifiée n'est publiée."
              />
            )}

            {(data.vision || data.mission) && (
              <div className="mt-10 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2">
                {data.vision && (
                  <div className="bg-navy p-6">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold/70">Vision</span>
                    <p className="mt-3 text-sm font-light leading-relaxed text-white/55">{data.vision}</p>
                  </div>
                )}
                {data.mission && (
                  <div className="bg-navy p-6">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold/70">Mission</span>
                    <p className="mt-3 text-sm font-light leading-relaxed text-white/55">{data.mission}</p>
                  </div>
                )}
              </div>
            )}

            {cvData?.url && (
              <div className="mt-12 border-t border-white/10 pt-8">
                <Button
                  onClick={() => setIsCVModalOpen(true)}
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-full border-white/10 bg-navy-light px-8 text-xs text-white/70 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:bg-gold/10 hover:text-gold"
                >
                  <FileText className="mr-3 h-5 w-5" />
                  Consulter mon CV
                </Button>
              </div>
            )}
          </div>
        </div>
      </Section>

      <CVModal
        isOpen={isCVModalOpen}
        onClose={() => setIsCVModalOpen(false)}
        cvUrl={cvData?.url}
      />

      {sectionItems.length > 0 && (
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <SectionIndex items={sectionItems} />
        </div>
      )}

      <Section bg="gray">
        <div className="space-y-20">
          <section id="parcours" className="scroll-mt-32">
            <SectionLabel index="01">Chronologie professionnelle</SectionLabel>
            {experiences.length > 0 ? (
              <ol className="relative space-y-10 before:absolute before:left-[5px] before:top-0 before:h-full before:w-[1px] before:bg-gradient-to-b before:from-transparent before:via-white/20 before:to-transparent md:before:left-1/2">
                {experiences.map((item, i) => (
                  <li key={item.id || i} className="relative md:grid md:grid-cols-2 md:gap-16">
                    <div className="absolute left-0 top-6 z-10 h-3 w-3 rounded-full border border-gold bg-navy md:left-1/2 md:-translate-x-1/2" />
                    <div className={`pl-8 md:pl-0 ${i % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:col-start-2 md:pl-16'}`}>
                      <div className={`bg-navy-light p-8 ${i % 2 === 0 ? 'md:ml-auto' : ''} max-w-xl border border-white/5`}>
                        <span className="text-[10px] font-bold tracking-[0.2em] text-gold">
                          {item.startDate} {item.endDate ? `— ${item.endDate}` : '— Présent'}
                        </span>
                        <h3 className="mt-3 font-serif text-2xl font-light text-white">{item.title}</h3>
                        {(item.company || item.status) && (
                          <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-gold/70">
                            {item.company} {item.company && item.status && '·'} {item.status}
                          </div>
                        )}
                        {item.description && (
                          <p className="mt-4 text-sm font-light leading-relaxed text-white/50 whitespace-pre-wrap">
                            {item.description}
                          </p>
                        )}
                        {item.result && (
                          <div className="mt-5 border-t border-white/5 pt-4">
                            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Résultat</span>
                            <p className="text-sm font-light leading-relaxed text-white/65">{item.result}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState
                title="Parcours non publié"
                description="Les expériences professionnelles seront publiées depuis le CMS après vérification des titres, organismes et dates."
              />
            )}
          </section>

          <section id="formation" className="scroll-mt-32">
            <SectionLabel index="02">Formation</SectionLabel>
            {education.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {education.map((item, i) => (
                  <article key={item.id || i} className="group border border-white/5 bg-navy p-8 transition-colors hover:border-gold/30">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[10px] tracking-[0.3em] text-gold/60">
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-bold tracking-[0.2em] text-white/35">
                        {item.startDate} {item.endDate ? `— ${item.endDate}` : ''}
                      </span>
                    </div>
                    <h3 className="mt-6 font-serif text-2xl font-light text-white group-hover:text-gold transition-colors">{item.title}</h3>
                    {(item.company || item.status) && (
                      <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-gold/70">
                        {item.company} {item.company && item.status && '·'} {item.status}
                      </div>
                    )}
                    {item.description && (
                      <p className="mt-4 text-sm font-light leading-relaxed text-white/50 whitespace-pre-wrap">{item.description}</p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Formation non publiée"
                description="Les diplômes et formations seront publiés après vérification des établissements et des dates."
              />
            )}
          </section>

          <section id="engagement" className="scroll-mt-32">
            <SectionLabel index="03">Engagement & responsabilités</SectionLabel>
            {leadership.length > 0 ? (
              <div className="grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-2">
                {leadership.map((item, i) => (
                  <article key={item.id || i} className="group flex flex-col bg-navy p-8 transition-colors hover:bg-navy-light">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[10px] tracking-[0.3em] text-gold/60">
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold/70">{item.status}</span>
                    </div>
                    <h3 className="mt-6 font-serif text-2xl font-light text-white transition-colors group-hover:text-gold">
                      {item.title}
                    </h3>
                    <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
                      {item.company}
                    </div>
                    {item.description && (
                      <p className="mt-4 text-sm font-light leading-relaxed text-white/50">{item.description}</p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Responsabilités non publiées"
                description="Les fonctions et engagements seront publiés après vérification des organismes et des dates."
              />
            )}
          </section>

          <section id="competences" className="scroll-mt-32">
            <SectionLabel index="04">Compétences clés</SectionLabel>
            {skills.length > 0 ? (
              <>
                {data.skillsIntroduction && (
                  <p className="mb-8 max-w-2xl text-sm font-light italic leading-relaxed text-white/50">
                    {data.skillsIntroduction}
                  </p>
                )}
                <ul className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
                  {skills.map((skill: any, i: number) => (
                    <li key={skill.id} className="group flex items-center gap-4 bg-navy p-6 transition-colors hover:bg-navy-light">
                      <span className="font-mono text-[10px] text-gold/50 group-hover:text-gold">
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-white/75 group-hover:text-gold transition-colors">
                        {skill.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState
                title="Compétences non publiées"
                description="La liste des compétences sera renseignée depuis le CMS."
              />
            )}
          </section>

          <section id="langues" className="scroll-mt-32">
            <SectionLabel index="05">Langues</SectionLabel>
            {languages.length > 0 ? (
              <ul className="flex flex-wrap gap-3">
                {languages.map((lang: any, i: number) => (
                  <li key={lang.id || i} className="border border-white/10 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-white/70">
                    {lang.name}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="Langues non publiées"
                description="Les langues pratiquées seront renseignées depuis le CMS."
              />
            )}
          </section>
        </div>
      </Section>
    </div>
  );
}
