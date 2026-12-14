import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PenSquare } from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { fetchPublishedArticles } from '../services/blogService';
import { BlogCategory, FirestoreArticle } from '../types/blog';

interface CategoryPageProps {
  category: BlogCategory;
  title: string;
  subtitle: string;
  accent?: 'primary' | 'secondary';
}

export function CategoryPage({
  category,
  title,
  subtitle,
  accent = 'primary',
}: CategoryPageProps) {
  const [articles, setArticles] = useState<FirestoreArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedArticles(60).then((all) => {
      if (!active) return;
      const matched = all.filter(
        (a) =>
          a.category === category ||
          (category === 'Artificial Intelligence' && a.category === 'AI & Robotics'),
      );
      setArticles(matched);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span
              className={`font-label text-label-md uppercase block mb-2 ${
                accent === 'primary' ? 'text-primary' : 'text-secondary'
              }`}
            >
              CATEGORY CHANNEL // {category}
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase mb-3">
              {title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
              {subtitle}
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider shrink-0"
          >
            <PenSquare className="w-4 h-4" />
            <span>Write in {title}</span>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-80 rounded-sm bg-surface-container border border-outline-variant animate-pulse"
              />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-surface-container p-10 text-center">
            <h2 className="font-headline text-headline-md text-on-surface mb-2">
              No Dispatches in {title} Yet
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mb-4">
              Be the first creator to publish an article in this sector.
            </p>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
            >
              Publish First Article
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {articles.map((art) => (
              <ArticleCard key={art.id} article={art} accent={accent} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
