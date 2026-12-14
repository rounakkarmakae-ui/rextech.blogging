import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Edit3,
  Eye,
  FileText,
  Heart,
  MessageSquare,
  PenSquare,
  Trash2,
} from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { useAuth } from '../context/AuthContext';
import {
  deleteArticleById,
  fetchAuthorArticles,
  fetchPublishedArticles,
  fetchUserLikesAndBookmarks,
} from '../services/blogService';
import { FirestoreArticle } from '../types/blog';

export function CreatorDashboardPage() {
  const { user, profile, authReady } = useAuth();
  const [myArticles, setMyArticles] = useState<FirestoreArticle[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<FirestoreArticle[]>([]);
  const [tab, setTab] = useState<'published' | 'drafts' | 'bookmarks'>('published');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetchAuthorArticles(user.uid, true),
      fetchUserLikesAndBookmarks(),
      fetchPublishedArticles(60),
    ]).then(([authored, { bookmarkedIds }, allPublished]) => {
      if (!active) return;
      setMyArticles(authored);
      setBookmarkedArticles(
        allPublished.filter((a) => bookmarkedIds.includes(a.id)),
      );
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user]);

  if (authReady && !user) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-container border border-outline rounded-sm p-8 text-center">
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            MY CREATOR SPACE
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            Sign in with Google to manage your published articles, drafts, and saved
            bookmarks.
          </p>
          <Link
            to="/login"
            state={{ from: '/dashboard' }}
            className="inline-flex px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase"
          >
            Continue with Google
          </Link>
        </div>
      </main>
    );
  }

  const published = myArticles.filter((a) => a.status === 'published');
  const drafts = myArticles.filter((a) => a.status === 'draft');
  const totalLikes = myArticles.reduce((sum, a) => sum + (a.likesCount ?? 0), 0);
  const totalComments = myArticles.reduce((sum, a) => sum + (a.commentsCount ?? 0), 0);

  const handleDelete = async (articleId: string) => {
    await deleteArticleById(articleId);
    setMyArticles((prev) => prev.filter((a) => a.id !== articleId));
  };

  const displayedList = tab === 'published' ? published : drafts;

  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-label text-label-sm text-primary uppercase block mb-1">
              CREATOR COMMAND CENTER
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              MY CREATOR SPACE
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Welcome back, {profile?.fullName || user?.displayName}. Manage your
              dispatches, drafts, and reader engagement.
            </p>
          </div>

          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider shrink-0"
          >
            <PenSquare className="w-4 h-4" />
            <span>New Article</span>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Published', value: published.length, icon: FileText, color: 'text-primary' },
            { label: 'Private Drafts', value: drafts.length, icon: Edit3, color: 'text-secondary' },
            { label: 'Total Likes', value: totalLikes, icon: Heart, color: 'text-secondary' },
            { label: 'Comments', value: totalComments, icon: MessageSquare, color: 'text-primary' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-surface-container border border-outline-variant rounded-sm p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  {stat.label}
                </span>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <span className="font-display text-headline-lg text-on-surface tabular-nums">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-8 pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setTab('published')}
            className={`px-4 py-2 min-h-[40px] shrink-0 whitespace-nowrap rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
              tab === 'published'
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface-container border-outline-variant text-on-surface-variant'
            }`}
          >
            Published ({published.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('drafts')}
            className={`px-4 py-2 min-h-[40px] shrink-0 whitespace-nowrap rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
              tab === 'drafts'
                ? 'bg-secondary text-on-secondary border-secondary'
                : 'bg-surface-container border-outline-variant text-on-surface-variant'
            }`}
          >
            Drafts ({drafts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] shrink-0 whitespace-nowrap rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
              tab === 'bookmarks'
                ? 'bg-primary-container text-primary border-primary'
                : 'bg-surface-container border-outline-variant text-on-surface-variant'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Bookmarks ({bookmarkedArticles.length})</span>
          </button>
        </div>

        {loading ? (
          <div className="h-48 rounded-sm bg-surface-container border border-outline-variant animate-pulse" />
        ) : tab === 'bookmarks' ? (
          bookmarkedArticles.length === 0 ? (
            <div className="border border-outline-variant rounded-sm bg-surface-container p-8 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                You haven&apos;t bookmarked any dispatches yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bookmarkedArticles.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          )
        ) : displayedList.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-surface-container p-8 text-center">
            <p className="font-body text-body-md text-on-surface-variant mb-4">
              No {tab} articles yet.
            </p>
            <Link
              to="/create"
              className="inline-flex px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
            >
              Create Your First Dispatch
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayedList.map((art) => (
              <div
                key={art.id}
                className="bg-surface-container border border-outline-variant rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-label text-label-sm text-primary uppercase">
                      {art.category}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      • {art.status} • {art.readingTimeMinutes} min read
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface truncate">
                    {art.title}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant line-clamp-1">
                    {art.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {art.status === 'published' && (
                    <Link
                      to={`/article/${art.id}`}
                      className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Read</span>
                    </Link>
                  )}
                  <Link
                    to={`/edit/${art.id}`}
                    className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(art.id)}
                    className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-error hover:border-error font-label text-label-sm uppercase cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
