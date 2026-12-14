import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Flag,
  Heart,
  MessageSquare,
  Reply,
  Share2,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { MASCOT_LOGO_URL } from '../data/articles';
import {
  checkIsFollowing,
  fetchArticleByIdOrSlug,
  fetchCommentsForArticle,
  fetchPublishedArticles,
  fetchUserLikesAndBookmarks,
  postComment,
  removeComment,
  reportArticle,
  sanitizeHtml,
  toggleArticleLike,
  toggleBookmark,
  toggleFollowAuthor,
} from '../services/blogService';
import { ArticleComment, FirestoreArticle } from '../types/blog';

export function ArticleReadingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useAuth();

  const [article, setArticle] = useState<FirestoreArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<FirestoreArticle[]>([]);
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [readProgress, setReadProgress] = useState(12);

  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [following, setFollowing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [commentBody, setCommentBody] = useState('');
  const [replyToId, setReplyToId] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    let active = true;
    if (!id) return;
    setLoading(true);
    setActionNotice(null);

    Promise.all([fetchArticleByIdOrSlug(id), fetchPublishedArticles(12)]).then(
      async ([found, all]) => {
        if (!active) return;
        setArticle(found);
        setRelatedArticles(
          all.filter((a) => a.id !== found?.id).slice(0, 3),
        );
        if (found) {
          const cmts = await fetchCommentsForArticle(found.id);
          if (active) setComments(cmts);
        }
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    if (!user || !article) {
      setLiked(false);
      setBookmarked(false);
      setFollowing(false);
      return;
    }
    fetchUserLikesAndBookmarks().then(({ likedIds, bookmarkedIds }) => {
      if (!active) return;
      setLiked(likedIds.includes(article.id));
      setBookmarked(bookmarkedIds.includes(article.id));
    });
    if (article.authorId && article.authorId !== 'rextech_editorial_curated') {
      checkIsFollowing(article.authorId).then((f) => {
        if (active) setFollowing(f);
      });
    }
    return () => {
      active = false;
    };
  }, [user, article]);

  useEffect(() => {
    const updateProgress = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docH > 0 ? Math.min(100, Math.max(8, (window.scrollY / docH) * 100)) : 33;
      setReadProgress(pct);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [id]);

  const requireAuth = () => {
    if (!user) {
      navigate('/login', { state: { from: `/article/${id}` } });
      return false;
    }
    return true;
  };

  const handleLike = async () => {
    if (!requireAuth() || !article) return;
    setActionNotice(null);
    try {
      const next = await toggleArticleLike(article, liked);
      setLiked(next);
      setArticle((prev) =>
        prev
          ? { ...prev, likesCount: Math.max(0, (prev.likesCount ?? 0) + (next ? 1 : -1)) }
          : prev,
      );
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to like article.');
    }
  };

  const handleBookmark = async () => {
    if (!requireAuth() || !article) return;
    setActionNotice(null);
    try {
      const next = await toggleBookmark(article.id, bookmarked);
      setBookmarked(next);
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to bookmark article.');
    }
  };

  const handleFollow = async () => {
    if (!requireAuth() || !article) return;
    setActionNotice(null);
    try {
      const next = await toggleFollowAuthor(
        article.authorId,
        following,
        profile?.fullName || user?.displayName || 'Creator',
      );
      setFollowing(next);
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to follow author.');
    }
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && article) {
        await navigator.share({
          title: article.title,
          text: article.description,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Ignore share cancellation or clipboard failure
    }
  };

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth() || !article || !commentBody.trim()) return;
    setSubmittingComment(true);
    setActionNotice(null);
    try {
      const created = await postComment(
        article,
        commentBody,
        replyToId,
        profile?.fullName || user?.displayName || 'Creator',
        profile?.photoURL || user?.photoURL || MASCOT_LOGO_URL,
      );
      setComments((prev) => [...prev, created]);
      setArticle((prev) =>
        prev ? { ...prev, commentsCount: (prev.commentsCount ?? 0) + 1 } : prev,
      );
      setCommentBody('');
      setReplyToId('');
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!article) return;
    try {
      await removeComment(commentId, article.id);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setArticle((prev) =>
        prev
          ? { ...prev, commentsCount: Math.max(0, (prev.commentsCount ?? 0) - 1) }
          : prev,
      );
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to delete comment.');
    }
  };

  const handleSubmitReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth() || !article || !reportReason.trim()) return;
    try {
      await reportArticle(article.id, article.title, reportReason);
      setReportOpen(false);
      setReportReason('');
      setActionNotice('Report submitted to REXTECH moderators.');
    } catch (err) {
      setActionNotice(err instanceof Error ? err.message : 'Unable to submit report.');
    }
  };

  if (loading) {
    return (
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-16">
        <div className="h-12 w-3/4 bg-surface-container rounded-sm animate-pulse mb-6" />
        <div className="h-80 w-full bg-surface-container rounded-sm animate-pulse" />
      </main>
    );
  }

  if (!article) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-surface-container border border-outline-variant rounded-sm p-8 text-center">
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            Dispatch Not Found
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            This article may have been moved to private drafts or removed.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </main>
    );
  }

  const topLevelComments = comments.filter((c) => !c.parentId);
  const repliesByParent = comments.reduce<Record<string, ArticleComment[]>>((acc, c) => {
    if (c.parentId) {
      acc[c.parentId] = acc[c.parentId] || [];
      acc[c.parentId].push(c);
    }
    return acc;
  }, {});

  return (
    <main className="flex-1">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-surface-container">
        <div
          className="h-full w-full origin-left bg-primary transition-transform duration-150"
          style={{ transform: `scaleX(${readProgress / 100})` }}
        />
      </div>

      {/* Header */}
      <section className="border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-label text-label-md text-primary uppercase px-3 py-1 rounded-sm bg-primary-container border border-primary/50">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant uppercase tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {article.dateLabel || 'LIVE DISPATCH'} • {article.readingTimeMinutes} MIN READ
              </span>
            </div>

            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant hover:text-primary uppercase"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Dispatches</span>
            </Link>
          </div>

          <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface uppercase tracking-tight text-balance max-w-4xl mb-4">
            {article.title}
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-3xl text-pretty mb-8">
            {article.description}
          </p>

          {/* Author & Actions Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 border border-outline-variant rounded-sm bg-surface-container">
            <div className="md:col-span-6 p-4 border-b md:border-b-0 md:border-r border-outline-variant flex items-center justify-between gap-4">
              <Link
                to={
                  article.authorId === 'rextech_editorial_curated'
                    ? '/about'
                    : `/author/${article.authorId}`
                }
                className="flex items-center gap-3 min-w-0"
              >
                <div className="w-11 h-11 rounded-sm border border-primary/40 bg-surface overflow-hidden shrink-0">
                  <ResilientImage
                    src={article.authorAvatar || MASCOT_LOGO_URL}
                    alt={article.authorName}
                    className="w-full h-full object-cover"
                    fallbackLabel={article.authorName}
                  />
                </div>
                <div className="min-w-0">
                  <span className="font-label text-label-md text-on-surface block truncate hover:text-primary">
                    {article.authorName}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant block">
                    REXTECH Contributor
                  </span>
                </div>
              </Link>

              {article.authorId !== 'rextech_editorial_curated' &&
                article.authorId !== user?.uid && (
                  <button
                    type="button"
                    onClick={handleFollow}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer shrink-0 ${
                      following
                        ? 'bg-primary-container border-primary text-primary'
                        : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    {following ? (
                      <UserCheck className="w-3.5 h-3.5" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    <span>{following ? 'Following' : 'Follow'}</span>
                  </button>
                )}
            </div>

            <div className="md:col-span-6 p-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLike}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase tabular-nums cursor-pointer ${
                    liked
                      ? 'bg-secondary-container border-secondary text-secondary'
                      : 'bg-surface border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} />
                  <span>{article.likesCount ?? 0}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBookmark}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                    bookmarked
                      ? 'bg-primary-container border-primary text-primary'
                      : 'bg-surface border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  <Bookmark
                    className="w-3.5 h-3.5"
                    fill={bookmarked ? 'currentColor' : 'none'}
                  />
                  <span>{bookmarked ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border bg-surface border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary font-label text-label-sm uppercase cursor-pointer"
                >
                  {copiedShare ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedShare ? 'Copied' : 'Share'}</span>
                </button>
              </div>

              {user && !article.isCurated && (
                <button
                  type="button"
                  onClick={() => setReportOpen((r) => !r)}
                  className="min-h-[40px] px-2 inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-error uppercase cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report</span>
                </button>
              )}
            </div>
          </div>

          {actionNotice && (
            <div className="mt-4 p-3 rounded-sm bg-primary-container/50 border border-primary/40 font-body text-body-sm text-on-surface">
              {actionNotice}
            </div>
          )}

          {reportOpen && (
            <form
              onSubmit={handleSubmitReport}
              className="mt-4 p-4 rounded-sm bg-surface-container border border-error/50 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Describe why this article should be reviewed..."
                required
                className="flex-1 px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-error text-on-error font-label text-label-sm uppercase cursor-pointer"
              >
                Submit Report
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Cover Image */}
      {article.coverImage && (
        <section className="border-b border-outline-variant bg-surface-container/30">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
            <figure className="border border-outline-variant rounded-sm overflow-hidden bg-surface p-1.5 md:p-2">
              <ResilientImage
                src={article.coverImage}
                alt={article.title}
                className="w-full h-56 sm:h-72 md:h-[440px] object-cover rounded-sm"
                fallbackLabel={article.title}
              />
            </figure>
          </div>
        </section>
      )}

      {/* Article Body */}
      <section className="border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 md:py-14">
          <article
            className="rex-prose"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(article.contentHtml) }}
          />

          {/* Gallery Images */}
          {article.galleryImages && article.galleryImages.length > 0 && (
            <div className="mt-10 pt-8 border-t border-outline-variant">
              <span className="font-label text-label-md text-primary uppercase block mb-4">
                VISUAL GALLERY
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {article.galleryImages.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}_${idx}`}
                    className="border border-outline-variant rounded-sm overflow-hidden bg-surface-container p-1.5"
                  >
                    <ResilientImage
                      src={imgUrl}
                      alt={`${article.title} visual ${idx + 1}`}
                      className="w-full h-56 object-cover rounded-sm"
                      fallbackLabel={`Visual ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-outline-variant flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-on-surface-variant uppercase mr-2">
                Topics:
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-label text-label-sm text-primary uppercase"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Community Comments & Replies */}
      <section className="border-b border-outline-variant bg-surface-container/20">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-14">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Community Discussion ({comments.length})
            </h2>
          </div>

          {user ? (
            <form onSubmit={handlePostComment} className="mb-8 flex flex-col gap-3">
              {replyToId && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-sm bg-primary-container/40 border border-primary/40 font-label text-label-sm text-primary">
                  <span>Replying to comment</span>
                  <button
                    type="button"
                    onClick={() => setReplyToId('')}
                    className="underline cursor-pointer"
                  >
                    Cancel Reply
                  </button>
                </div>
              )}
              <textarea
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Share technical insights or ask the author a question..."
                required
                className="w-full p-3.5 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={submittingComment}
                className="self-start px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {submittingComment
                  ? 'Posting...'
                  : replyToId
                    ? 'Post Reply'
                    : 'Post Comment'}
              </button>
            </form>
          ) : (
            <div className="mb-8 p-5 rounded-sm bg-surface-container border border-outline-variant flex flex-wrap items-center justify-between gap-4">
              <p className="font-body text-body-sm text-on-surface-variant">
                Sign in with Google to join the discussion, like, or bookmark this dispatch.
              </p>
              <Link
                to="/login"
                state={{ from: `/article/${id}` }}
                className="px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
              >
                Sign In to Comment
              </Link>
            </div>
          )}

          {topLevelComments.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">
              No comments yet. Start the conversation above.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {topLevelComments.map((cmt) => {
                const replies = repliesByParent[cmt.id] || [];
                const canDelete = isAdmin || user?.uid === cmt.authorId;
                return (
                  <div
                    key={cmt.id}
                    className="bg-surface-container border border-outline-variant rounded-sm p-4"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-sm overflow-hidden border border-primary/40">
                          <ResilientImage
                            src={cmt.authorAvatar || MASCOT_LOGO_URL}
                            alt={cmt.authorName}
                            className="w-full h-full object-cover"
                            fallbackLabel={cmt.authorName}
                          />
                        </div>
                        <span className="font-label text-label-sm text-on-surface">
                          {cmt.authorName}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {user && (
                          <button
                            type="button"
                            onClick={() => setReplyToId(cmt.id)}
                            className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline cursor-pointer"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(cmt.id)}
                            aria-label="Delete comment"
                            className="text-on-surface-variant hover:text-error cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="font-body text-body-sm text-on-surface-variant">
                      {cmt.body}
                    </p>

                    {replies.length > 0 && (
                      <div className="mt-3 pl-4 border-l border-outline-variant flex flex-col gap-3">
                        {replies.map((rep) => (
                          <div key={rep.id} className="bg-surface p-3 rounded-sm border border-outline-variant">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-label text-label-sm text-primary">
                                {rep.authorName}
                              </span>
                              {(isAdmin || user?.uid === rep.authorId) && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(rep.id)}
                                  className="text-on-surface-variant hover:text-error cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {rep.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Related Dispatches */}
      {relatedArticles.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-headline text-headline-md text-on-surface uppercase">
              Continue Exploring
            </h2>
            <Link
              to="/explore"
              className="font-label text-label-sm text-primary uppercase hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <ArticleCard key={rel.id} article={rel} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
