import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileText,
  FolderKanban,
  Plus,
  Shield,
  Star,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  deleteArticleById,
  deleteCategoryAdmin,
  fetchAllArticlesAdmin,
  fetchAllUsersAdmin,
  fetchCategories,
  fetchReportsAdmin,
  seedStarterDispatchesAdmin,
  setArticleFeaturedAdmin,
  updateReportStatusAdmin,
  upsertCategoryAdmin,
} from '../services/blogService';
import {
  FirestoreArticle,
  ModerationReport,
  PlatformCategory,
  UserAccount,
} from '../types/blog';

export function AdminDashboardPage() {
  const { user, isAdmin, authReady } = useAuth();
  const [tab, setTab] = useState<'articles' | 'users' | 'reports' | 'categories'>(
    'articles',
  );
  const [articles, setArticles] = useState<FirestoreArticle[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [categories, setCategories] = useState<PlatformCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  // New Category form state
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catAccent, setCatAccent] = useState<'primary' | 'secondary'>('primary');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [allArts, allUsers, allReports, allCats] = await Promise.all([
        fetchAllArticlesAdmin(),
        fetchAllUsersAdmin(),
        fetchReportsAdmin(),
        fetchCategories(),
      ]);
      setArticles(allArts);
      setUsers(allUsers);
      setReports(allReports);
      setCategories(allCats);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Unable to fetch admin telemetry.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, isAdmin, loadAdminData]);

  if (authReady && (!user || !isAdmin)) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-container border border-error/40 rounded-sm p-8 text-center">
          <Shield className="w-10 h-10 text-error mx-auto mb-3" />
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            Restricted Admin Sector
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            This control deck is limited to authorized REXTECH administrators.
          </p>
          <Link
            to="/"
            className="inline-flex px-6 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase"
          >
            Return to Home
          </Link>
        </div>
      </main>
    );
  }

  const handleToggleFeatured = async (art: FirestoreArticle) => {
    await setArticleFeaturedAdmin(art.id, !art.featured);
    setArticles((prev) =>
      prev.map((a) => (a.id === art.id ? { ...a, featured: !art.featured } : a)),
    );
  };

  const handleDeleteArticle = async (articleId: string) => {
    await deleteArticleById(articleId);
    setArticles((prev) => prev.filter((a) => a.id !== articleId));
    setStatusMessage(`Deleted article ${articleId}.`);
  };

  const handleReportStatus = async (
    reportId: string,
    status: 'resolved' | 'dismissed',
  ) => {
    await updateReportStatusAdmin(reportId, status);
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r)),
    );
  };

  const handleSeedStarters = async () => {
    setStatusMessage('Syncing curated starter dispatches to Firestore...');
    try {
      const count = await seedStarterDispatchesAdmin();
      setStatusMessage(
        count > 0
          ? `Synced ${count} curated starter dispatches into Firestore.`
          : 'All starter dispatches are already synced in Firestore.',
      );
      await loadAdminData();
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Unable to sync starter dispatches.',
      );
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !catSlug.trim()) return;
    const id = catSlug
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 60);
    const payload: PlatformCategory = {
      id,
      name: catName.trim(),
      slug: catSlug.trim().toLowerCase(),
      description: catDesc.trim() || `Dispatches covering ${catName.trim()}.`,
      accent: catAccent,
    };
    await upsertCategoryAdmin(payload);
    setCatName('');
    setCatSlug('');
    setCatDesc('');
    setCategories((prev) => [...prev.filter((c) => c.id !== id), payload]);
    setStatusMessage(`Saved category "${payload.name}".`);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    await deleteCategoryAdmin(categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/35">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-label text-label-sm text-secondary uppercase block mb-1">
              STATION COMMAND &amp; MODERATION
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              Admin Dashboard
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Monitor creators, manage featured articles, resolve reports, and maintain
              categories.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSeedStarters}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase tracking-wider cursor-pointer shrink-0"
          >
            <Database className="w-4 h-4" />
            <span>Sync Starter Dispatches</span>
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Firestore Articles', value: articles.length, icon: FileText, tone: 'text-primary' },
            { label: 'Registered Users', value: users.length, icon: Users, tone: 'text-primary' },
            { label: 'Open Reports', value: openReportsCount, icon: AlertTriangle, tone: 'text-secondary' },
            { label: 'Categories', value: categories.length, icon: FolderKanban, tone: 'text-primary' },
          ].map((m) => (
            <div
              key={m.label}
              className="bg-surface-container border border-outline-variant rounded-sm p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  {m.label}
                </span>
                <m.icon className={`w-4 h-4 ${m.tone}`} />
              </div>
              <span className="font-display text-headline-lg text-on-surface tabular-nums">
                {m.value}
              </span>
            </div>
          ))}
        </div>

        {statusMessage && (
          <div className="mb-6 p-3.5 rounded-sm bg-primary-container/30 border border-primary/40 font-body text-body-sm text-primary">
            {statusMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-8 pb-1 sm:pb-0">
          {[
            { id: 'articles', label: `Articles (${articles.length})` },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'reports', label: `Reports (${reports.length})` },
            { id: 'categories', label: `Categories (${categories.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                setTab(t.id as 'articles' | 'users' | 'reports' | 'categories')
              }
              className={`px-4 py-2 min-h-[40px] shrink-0 whitespace-nowrap rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                tab === t.id
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-56 rounded-sm bg-surface-container border border-outline-variant animate-pulse" />
        ) : tab === 'articles' ? (
          <div className="flex flex-col gap-3">
            {articles.length === 0 ? (
              <div className="p-8 bg-surface-container border border-outline-variant rounded-sm text-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  No articles stored in Firestore yet. Click &quot;Sync Starter
                  Dispatches&quot; or publish a new article.
                </p>
              </div>
            ) : (
              articles.map((art) => (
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
                        • {art.status} • by {art.authorName}
                      </span>
                      {art.featured && (
                        <span className="font-label text-label-sm text-secondary uppercase">
                          • FEATURED
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/article/${art.id}`}
                      className="font-title text-title-lg text-on-surface hover:text-primary block truncate"
                    >
                      {art.title}
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(art)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                        art.featured
                          ? 'bg-secondary text-on-secondary border-secondary'
                          : 'bg-surface border-outline-variant text-on-surface hover:border-secondary'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{art.featured ? 'Unfeature' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-error hover:border-error font-label text-label-sm uppercase cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : tab === 'users' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <div
                key={u.uid}
                className="bg-surface-container border border-outline-variant rounded-sm p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <Link
                    to={`/author/${u.uid}`}
                    className="font-title text-body-lg text-on-surface hover:text-primary block truncate"
                  >
                    {u.displayName}
                  </Link>
                  <p className="font-label text-label-sm text-on-surface-variant truncate">
                    {u.email}
                  </p>
                  <span className="font-label text-[10px] text-primary uppercase">
                    UID: {u.uid.slice(0, 12)}…
                  </span>
                </div>
                <Link
                  to={`/author/${u.uid}`}
                  className="px-3 py-1.5 rounded-sm bg-surface border border-outline-variant font-label text-label-sm text-on-surface hover:border-primary uppercase shrink-0"
                >
                  Profile
                </Link>
              </div>
            ))}
          </div>
        ) : tab === 'reports' ? (
          <div className="flex flex-col gap-3">
            {reports.length === 0 ? (
              <div className="p-8 bg-surface-container border border-outline-variant rounded-sm text-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  No moderation reports submitted.
                </p>
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-surface-container border border-outline-variant rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`font-label text-label-sm uppercase ${
                          rep.status === 'open'
                            ? 'text-secondary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {rep.status}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        • Article: {rep.articleTitle}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface">{rep.reason}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleReportStatus(rep.id, 'resolved')}
                      className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-primary hover:border-primary font-label text-label-sm uppercase cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportStatus(rep.id, 'dismissed')}
                      className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface-variant hover:border-outline font-label text-label-sm uppercase cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Dismiss</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(rep.articleId)}
                      className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-error hover:border-error font-label text-label-sm uppercase cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Article</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveCategory}
              className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-sm p-6 flex flex-col gap-4 h-fit"
            >
              <h2 className="font-headline text-title-lg text-on-surface uppercase">
                Add / Update Category
              </h2>
              <div>
                <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Quantum Systems"
                  required
                  className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="e.g. quantum"
                  required
                  className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                  Accent Theme
                </label>
                <select
                  value={catAccent}
                  onChange={(e) =>
                    setCatAccent(e.target.value as 'primary' | 'secondary')
                  }
                  className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
                >
                  <option value="primary">Neon Cyan</option>
                  <option value="secondary">Neon Orange</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Save Category</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-surface-container border border-outline-variant rounded-sm p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-title text-body-lg text-on-surface">
                        {cat.name}
                      </span>
                      <span className="font-label text-label-sm text-primary">
                        /{cat.slug}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">
                      {cat.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-2 rounded-sm bg-surface border border-outline-variant text-error hover:border-error cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
