import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  GraduationCap,
  PenSquare,
  Settings,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { MASCOT_LOGO_URL } from '../data/articles';
import {
  checkIsFollowing,
  fetchAuthorArticles,
  fetchPublicProfile,
  toggleFollowAuthor,
} from '../services/blogService';
import { BRAND_INFO, FirestoreArticle, PublicProfile } from '../types/blog';

export function ProfilePage() {
  const { uid: paramUid } = useParams<{ uid?: string }>();
  const { user, profile: ownProfile, authReady } = useAuth();

  const targetUid = paramUid || user?.uid || '';
  const isOwner = Boolean(user && targetUid && user.uid === targetUid);

  const [viewedProfile, setViewedProfile] = useState<PublicProfile | null>(null);
  const [articles, setArticles] = useState<FirestoreArticle[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    if (!targetUid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setStatusMessage('');

    const load = async () => {
      try {
        const [prof, authored, following] = await Promise.all([
          isOwner && ownProfile
            ? Promise.resolve(ownProfile)
            : fetchPublicProfile(targetUid),
          fetchAuthorArticles(targetUid, false),
          user && !isOwner ? checkIsFollowing(targetUid) : Promise.resolve(false),
        ]);

        if (!active) return;
        setViewedProfile(prof);
        setArticles(authored);
        setIsFollowing(following);
      } catch (err) {
        if (!active) return;
        setStatusMessage(
          err instanceof Error ? err.message : 'Unable to load creator profile.',
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [targetUid, isOwner, ownProfile, user]);

  const handleToggleFollow = async () => {
    if (!user || !targetUid || isOwner) return;
    setFollowBusy(true);
    setStatusMessage('');
    try {
      const next = await toggleFollowAuthor(
        targetUid,
        isFollowing,
        ownProfile?.fullName || user.displayName || 'REXTECH Reader',
      );
      setIsFollowing(next);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Could not update follow status.',
      );
    } finally {
      setFollowBusy(false);
    }
  };

  if (authReady && !paramUid && !user) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-container border border-outline rounded-sm p-8 text-center">
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            CREATOR PROFILE
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            Sign in with Google to view and customize your REXTECH creator identity.
          </p>
          <Link
            to="/login"
            state={{ from: '/profile' }}
            className="inline-flex px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase"
          >
            Continue with Google
          </Link>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-14">
        <div className="h-56 rounded-sm bg-surface-container border border-outline-variant animate-pulse mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-72 rounded-sm bg-surface-container border border-outline-variant animate-pulse"
            />
          ))}
        </div>
      </main>
    );
  }

  if (paramUid === 'rextech_editorial_curated') {
    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 py-14">
        <div className="bg-surface-container border border-outline-variant rounded-sm p-8">
          <span className="font-label text-label-sm text-primary uppercase block mb-2">
            OFFICIAL EDITORIAL BUREAU
          </span>
          <h1 className="font-display text-headline-lg text-on-surface uppercase mb-3">
            {BRAND_INFO.name} Editorial Desk
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            Curated flagship dispatches led by CEO {BRAND_INFO.ceo}. Explore our vision,
            orbital roadmap, and community guidelines on our About page.
          </p>
          <Link
            to="/about"
            className="inline-flex px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
          >
            Visit About REXTECH
          </Link>
        </div>
      </main>
    );
  }

  const displayName =
    viewedProfile?.fullName ||
    (isOwner ? user?.displayName : '') ||
    'REXTECH Creator';
  const avatarSrc =
    viewedProfile?.photoURL ||
    (isOwner ? user?.photoURL : '') ||
    MASCOT_LOGO_URL;

  return (
    <main className="flex-1">
      {/* Profile Hero Header */}
      <section className="border-b border-outline-variant bg-surface-container/35">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
          <div className="bg-surface-container border border-outline-variant rounded-sm p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
              <div className="w-24 h-24 rounded-sm border-2 border-primary/70 bg-surface p-0.5 overflow-hidden shrink-0">
                <ResilientImage
                  src={avatarSrc}
                  alt={displayName}
                  className="w-full h-full object-cover rounded-sm"
                  fallbackLabel={displayName}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-label text-label-sm text-primary uppercase">
                    {viewedProfile?.professionStatus || 'Creator'}
                  </span>
                  {viewedProfile?.age ? (
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      • Age {viewedProfile.age}
                    </span>
                  ) : null}
                </div>
                <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase">
                  {displayName}
                </h1>
                <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-2xl">
                  {viewedProfile?.bio ||
                    'Explorer and writer contributing inside the REXTECH.BLOGGING space station.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 font-label text-label-sm text-on-surface-variant">
                  {viewedProfile?.educationalStream && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      {viewedProfile.educationalStream}
                    </span>
                  )}
                  {viewedProfile?.areaOfInterest && (
                    <span className="inline-flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-secondary" />
                      {viewedProfile.areaOfInterest}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-primary" />
                    {articles.length} Published Dispatches
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              {isOwner ? (
                <>
                  <Link
                    to="/settings"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </Link>
                  <Link
                    to="/create"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
                  >
                    <PenSquare className="w-4 h-4" />
                    <span>New Article</span>
                  </Link>
                </>
              ) : user ? (
                <button
                  type="button"
                  disabled={followBusy}
                  onClick={handleToggleFollow}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer disabled:opacity-60 ${
                    isFollowing
                      ? 'bg-primary-container border-primary text-primary'
                      : 'bg-primary border-primary text-on-primary'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Follow Creator</span>
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
                >
                  <Users className="w-4 h-4" />
                  <span>Sign In to Follow</span>
                </Link>
              )}
            </div>
          </div>

          {statusMessage && (
            <p className="mt-4 font-body text-body-sm text-secondary">{statusMessage}</p>
          )}
        </div>
      </section>

      {/* Published Articles Grid */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            Published Dispatches
          </h2>
          {isOwner && (
            <Link
              to="/dashboard"
              className="font-label text-label-sm text-primary uppercase hover:underline"
            >
              Open My Creator Space →
            </Link>
          )}
        </div>

        {articles.length === 0 ? (
          <div className="bg-surface-container border border-outline-variant rounded-sm p-10 text-center">
            <p className="font-body text-body-md text-on-surface-variant mb-4">
              {isOwner
                ? 'You have not published any dispatches yet.'
                : 'This creator has not published public dispatches yet.'}
            </p>
            {isOwner && (
              <Link
                to="/create"
                className="inline-flex px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
              >
                Write First Article
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
