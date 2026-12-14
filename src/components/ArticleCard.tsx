import { Link } from 'react-router-dom';
import { Clock, Heart, MessageSquare } from 'lucide-react';
import { MASCOT_LOGO_URL } from '../data/articles';
import { FirestoreArticle } from '../types/blog';
import { ResilientImage } from './ResilientImage';

interface ArticleCardProps {
  article: FirestoreArticle;
  accent?: 'primary' | 'secondary';
}

export function ArticleCard({ article, accent }: ArticleCardProps) {
  const effectiveAccent =
    accent ||
    (article.category === 'Gaming' || article.category === 'Programming'
      ? 'secondary'
      : 'primary');

  const borderHover =
    effectiveAccent === 'primary'
      ? 'hover:border-primary'
      : 'hover:border-secondary';
  const kickerColor =
    effectiveAccent === 'primary' ? 'text-primary' : 'text-secondary';

  return (
    <article
      className={`bg-surface-container border border-outline-variant rounded-sm overflow-hidden ${borderHover} transition-colors duration-state-change flex flex-col justify-between group`}
    >
      <Link to={`/article/${article.id}`} className="block text-left">
        <div className="relative overflow-hidden border-b border-outline-variant">
          <ResilientImage
            src={article.coverImage}
            alt={article.title}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            fallbackLabel={article.title}
          />
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className={`font-label text-label-sm ${kickerColor} uppercase`}>
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant tabular-nums">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {article.readingTimeMinutes} min read
            </span>
          </div>
          <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors text-balance">
            {article.title}
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant mt-2 line-clamp-2">
            {article.description}
          </p>
        </div>
      </Link>

      <div className="px-5 py-3.5 border-t border-outline-variant flex items-center justify-between gap-3">
        <Link
          to={
            article.authorId === 'rextech_editorial_curated'
              ? '/about'
              : `/author/${article.authorId}`
          }
          className="flex items-center gap-2 min-w-0 hover:text-primary transition-colors"
        >
          <div className="w-6 h-6 rounded-sm overflow-hidden border border-primary/40 shrink-0">
            <ResilientImage
              src={article.authorAvatar || MASCOT_LOGO_URL}
              alt={article.authorName}
              className="w-full h-full object-cover"
              fallbackLabel={article.authorName}
            />
          </div>
          <span className="font-label text-label-sm text-on-surface-variant truncate">
            {article.authorName}
          </span>
        </Link>

        <div className="flex items-center gap-3 font-label text-label-sm text-on-surface-variant tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
            {article.likesCount ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            {article.commentsCount ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}
