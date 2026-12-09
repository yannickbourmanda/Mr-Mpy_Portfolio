import React, { useEffect, useState } from 'react';
import Section from '../components/ui/Section';
import { EmptyState, PageHero } from '../components/ui/Editorial';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PLATFORM_CONFIG } from '../config/platform';
import { SEO } from '../components/SEO';
import { isPublishedArticle, PUBLISHED_ARTICLE_STATUSES } from '../content/publication';

const plainText = (html?: string) => (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const readingTime = (html?: string) => {
  const words = plainText(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

const formatDate = (value: any) => {
  try {
    return value?.toDate?.().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) || 'Date à confirmer';
  } catch {
    return 'Date à confirmer';
  }
};

export default function Blog() {
  const [articles, setArticles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');

  useEffect(() => {
    const q = query(
      collection(db, 'articles'),
      where('platformId', '==', PLATFORM_CONFIG.id),
      where('status', 'in', [...PUBLISHED_ARTICLE_STATUSES]),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const articlesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setArticles(articlesData);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const normalizeText = (text: string) => {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  };

  const publishedArticles = articles.filter((article) => isPublishedArticle(article, PLATFORM_CONFIG.id));
  const categories = ['Tous', ...Array.from(new Set(publishedArticles.map((p: any) => p.categoryId).filter(Boolean)))];

  const searchedArticles = publishedArticles.filter(article => {
    if (!searchQuery) return true;
    const q = normalizeText(searchQuery);
    return (
      (article.title && normalizeText(article.title).includes(q)) ||
      (article.categoryId && normalizeText(article.categoryId).includes(q)) ||
      (article.author && normalizeText(article.author).includes(q)) ||
      (article.content && normalizeText(article.content).includes(q))
    );
  });

  const filteredArticles = activeCategory === 'Tous'
    ? searchedArticles
    : searchedArticles.filter((a: any) => a.categoryId === activeCategory);

  const [featured, ...rest] = filteredArticles;

  return (
    <div className="pt-24 lg:pt-32">
      <SEO
        title="Blog & Actualités"
        description="Articles et actualités publiés sur le portfolio de Mpy Nangkere Bertrand."
      />
      <Section bg="navy">
        <PageHero
          overtitle="Blog"
          title="Actualités & publications"
          description="Articles, analyses et prises de parole. Les brouillons en préparation ne sont pas publiés."
          index={publishedArticles.length > 0 ? `${publishedArticles.length.toString().padStart(2, '0')} articles` : 'Articles'}
        />

        <div id="articles" className="mt-14 scroll-mt-32">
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
              <label htmlFor="article-search" className="sr-only">Rechercher un article</label>
              <input
                id="article-search"
                type="search"
                placeholder="Rechercher un article..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-white/10 bg-navy-dark/50 py-3 pl-11 pr-4 font-light text-white transition-colors focus:border-gold focus:outline-none"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            </div>
          </div>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30">
            {isLoading ? 'Chargement…' : `${filteredArticles.length.toString().padStart(2, '0')} article(s)`}
          </p>

          {!isLoading && filteredArticles.length === 0 && (
            <div className="mt-10">
              <EmptyState
                title="Aucun article à afficher"
                description={
                  publishedArticles.length === 0
                    ? "Les articles en préparation restent en brouillon et ne sont pas publiés tant que leur contenu n'a pas été rédigé et validé."
                    : "Aucun article ne correspond à cette recherche ou à cette catégorie."
                }
              />
            </div>
          )}

          {featured && (
            <Link
              to={`/blog/${featured.id}`}
              className="group mt-10 grid overflow-hidden border border-white/5 bg-navy-dark transition-colors duration-300 hover:border-gold/30 lg:grid-cols-2"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-navy-light lg:aspect-auto lg:min-h-[400px]">
                {featured.coverImage ? (
                  <>
                    <div className="absolute inset-0 z-20 bg-navy/50 mix-blend-multiply transition-colors duration-700 group-hover:bg-transparent" />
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
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                  <span className="text-gold">{featured.categoryId || 'Général'}</span>
                  <span className="h-1 w-1 rounded-full bg-white/20" aria-hidden="true" />
                  <span>{formatDate(featured.createdAt)}</span>
                  <span className="h-1 w-1 rounded-full bg-white/20" aria-hidden="true" />
                  <span>{readingTime(featured.content)} min</span>
                </div>
                <div className="mt-10">
                  <h2 className="font-serif text-3xl font-light leading-tight text-white lg:text-4xl">
                    {featured.title}
                  </h2>
                  <p className="mt-5 max-w-lg text-sm font-light leading-relaxed text-white/50 line-clamp-3">
                    {plainText(featured.content).substring(0, 220)}
                  </p>
                  <span className="mt-8 inline-flex items-center gap-2 border-b border-transparent pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 transition-colors group-hover:border-gold group-hover:text-gold">
                    Lire la suite <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          )}

          {rest.length > 0 && (
            <div className="mt-px grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-2">
              {rest.map((article) => (
                <Link
                  to={`/blog/${article.id}`}
                  key={article.id}
                  className="group flex flex-col bg-navy-dark transition-colors duration-300 hover:bg-navy-light"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-navy-light">
                    {article.coverImage ? (
                      <img
                        src={article.coverImage}
                        alt={article.title}
                        className="h-full w-full object-cover grayscale opacity-80 transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">Visuel à venir</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-7 lg:p-8">
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                      <span className="text-gold">{article.categoryId || 'Général'}</span>
                      <span className="h-1 w-1 rounded-full bg-white/20" aria-hidden="true" />
                      <span>{formatDate(article.createdAt)}</span>
                      <span className="h-1 w-1 rounded-full bg-white/20" aria-hidden="true" />
                      <span>{readingTime(article.content)} min</span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-light leading-snug text-white transition-colors group-hover:text-gold">
                      {article.title}
                    </h3>
                    <p className="mt-4 flex-1 text-sm font-light leading-relaxed text-white/50 line-clamp-2">
                      {plainText(article.content).substring(0, 140)}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 transition-colors group-hover:text-gold">
                      Lire la suite <ArrowRight size={14} />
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
