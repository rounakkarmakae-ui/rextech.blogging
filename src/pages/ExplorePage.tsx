import { useEffect, useMemo, useState } from 'react';
import { Flame, Search, Sparkles } from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { fetchPublishedArticles } from '../services/blogService';
import { BlogCategory, FirestoreArticle } from '../types/blog';

const ALL_CATEGORIES: ('All' | BlogCategory)[] = [
  'All',
  'Technology',
  'Artificial Intelligence',
  'Gaming',
  'Space & Science',
  'Programming',
];

export function ExplorePage() {
  const [articles, setArticles] = useState<FirestoreArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'All' | BlogCategory>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'trending'>('recent');

  useEffect(() => {
    let active = true;
    fetchPublishedArticles(60).then((list) => {
      if (active) {
        setArticles(list);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((art) => {
      const catMatch =
        category === 'All' ||
        art.category === category ||
        (category === 'Artificial Intelligence' && art.category === 'AI & Robotics');
      const queryMatch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.description.toLowerCase().includes(q) ||
        art.authorName.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && queryMatch;
    });

    if (sortBy === 'trending') {
      return [...list].sort((a, b) => (b.likesCount ?? 0) - (a.likesCount ?? 0));
    }
    return list;
  }, [articles, category, searchQuery, sortBy]);

  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
          <span className="font-label text-label-md text-primary uppercase block mb-2">
            DISPATCH ARCHIVE
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase mb-3">
            Explore the REXTECH Universe
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-2xl">
            Discover trending breakthroughs, tutorials, and deep-dive research published by
            our global creator community.
          </p>

          <div className="mt-6 md:mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-1 sm:pb-0">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 min-h-[40px] shrink-0 rounded-sm border font-label text-label-sm uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    category === cat
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex items-center w-full sm:w-auto">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, tags, authors..."
                  className="w-full sm:w-64 pl-9 pr-3 py-2 min-h-[44px] rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="inline-flex self-start rounded-sm border border-outline-variant bg-surface-container p-0.5">
                <button
                  type="button"
                  onClick={() => setSortBy('recent')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-sm font-label text-label-sm uppercase cursor-pointer ${
                    sortBy === 'recent'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Latest</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('trending')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-sm font-label text-label-sm uppercase cursor-pointer ${
                    sortBy === 'trending'
                      ? 'bg-secondary text-on-secondary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Trending</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-80 rounded-sm bg-surface-container border border-outline-variant animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-surface-container p-10 text-center">
            <h2 className="font-headline text-headline-md text-on-surface mb-2">
              No Matching Dispatches Found
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mb-4">
              Try a different search keyword or switch categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filtered.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
