import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FileText,
  ImagePlus,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { RichTextEditor } from '../components/RichTextEditor';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { ARTICLES, MASCOT_LOGO_URL } from '../data/articles';
import {
  fetchArticleByIdOrSlug,
  saveArticle,
  uploadMediaFile,
} from '../services/blogService';
import { BlogCategory } from '../types/blog';

const CATEGORY_OPTIONS: BlogCategory[] = [
  'Technology',
  'Artificial Intelligence',
  'Gaming',
  'Space & Science',
  'Programming',
];

const COVER_PRESETS = [
  { label: 'AI Neural Core', url: ARTICLES[0].heroImage },
  { label: 'Humanoid Robotics', url: ARTICLES[1].heroImage },
  { label: 'Orbital Space Tech', url: ARTICLES[2].heroImage },
  { label: 'Silicon Photonics', url: ARTICLES[4].heroImage },
  { label: 'Spatial Rendering', url: ARTICLES[5].heroImage },
];

export function CreateArticlePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, authReady } = useAuth();
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<BlogCategory>('Technology');
  const [tagsInput, setTagsInput] = useState('ai, future, technology');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [contentHtml, setContentHtml] = useState(
    '<h2>Introduction</h2><p>Write your deep-dive dispatch for the REXTECH community...</p>',
  );

  const [loadingExisting, setLoadingExisting] = useState(Boolean(id));
  const [savingStatus, setSavingStatus] = useState<'idle' | 'draft' | 'published'>('idle');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchArticleByIdOrSlug(id).then((found) => {
      if (!active) return;
      if (found) {
        setTitle(found.title);
        setDescription(found.description);
        setCategory(found.category);
        setTagsInput(found.tags.join(', '));
        setCoverImage(found.coverImage);
        setGalleryImages(found.galleryImages || []);
        setContentHtml(found.contentHtml);
      }
      setLoadingExisting(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (authReady && !user) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-container border border-outline rounded-sm p-8 text-center">
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            Sign In Required to Publish
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            Only verified Google-authenticated creators can create drafts and publish
            dispatches in My Creator Space.
          </p>
          <Link
            to="/login"
            state={{ from: '/create' }}
            className="inline-flex items-center justify-center px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider"
          >
            Continue with Google
          </Link>
        </div>
      </main>
    );
  }

  const handleUploadCover = async (file: File) => {
    setUploadingCover(true);
    setError('');
    try {
      const url = await uploadMediaFile(file, 'covers');
      setCoverImage(url);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} You can also paste a cover image URL or select a preset below.`
          : 'Cover upload failed. Paste an image URL or choose a preset.',
      );
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAddGalleryImage = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed || galleryImages.length >= 8) return;
    setGalleryImages((prev) => [...prev, trimmed]);
    setNewGalleryUrl('');
  };

  const handleSubmit = async (targetStatus: 'draft' | 'published', e?: FormEvent) => {
    if (e) e.preventDefault();
    if (title.trim().length < 3) {
      setError('Article title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Article description must be at least 10 characters.');
      return;
    }

    setError('');
    setSavingStatus(targetStatus);
    try {
      const savedId = await saveArticle({
        id,
        title,
        description,
        contentHtml,
        coverImage,
        galleryImages,
        category,
        tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
        status: targetStatus,
        authorName: profile?.fullName || user?.displayName || 'REXTECH Creator',
        authorAvatar: profile?.photoURL || user?.photoURL || MASCOT_LOGO_URL,
      });
      if (targetStatus === 'published') {
        navigate(`/article/${savedId}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setSavingStatus('idle');
    }
  };

  if (loadingExisting) {
    return (
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-14">
        <div className="h-96 bg-surface-container border border-outline-variant rounded-sm animate-pulse" />
      </main>
    );
  }

  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-label text-label-sm text-primary uppercase block mb-1">
              MY CREATOR SPACE // STUDIO
            </span>
            <h1 className="font-display text-headline-lg text-on-surface uppercase">
              {id ? 'Edit Dispatch' : 'Create New Article'}
            </h1>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-surface-container border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase"
          >
            <FileText className="w-4 h-4" />
            <span>View My Drafts</span>
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 md:px-8 py-10">
        <form
          onSubmit={(e) => handleSubmit('published', e)}
          className="flex flex-col gap-6"
        >
          {error && (
            <div className="p-3.5 rounded-sm bg-error/15 border border-error/50 text-error font-body text-body-sm">
              {error}
            </div>
          )}

          {/* Title & Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
                Article Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder="e.g. Autonomous Propulsion Architectures in 2027"
                required
                className="w-full px-3.5 py-2.5 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BlogCategory)}
                className="w-full px-3.5 py-2.5 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-primary"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description & Tags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
                Short Description *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                placeholder="Summarize the breakthrough or key thesis in 1–2 sentences..."
                required
                className="w-full px-3.5 py-2 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ai, robotics, space"
                className="w-full px-3.5 py-2.5 rounded-sm bg-surface-container border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Cover Image */}
          <div className="bg-surface-container border border-outline-variant rounded-sm p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-label text-label-sm text-primary uppercase">
                Cover Photograph
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadCover(file);
                  }}
                />
                <button
                  type="button"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingCover ? 'Uploading...' : 'Upload Cover'}</span>
                </button>
              </div>
            </div>

            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="Paste cover image URL or select a preset below..."
              className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />

            <div className="flex flex-wrap gap-2">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverImage(preset.url)}
                  className={`px-2.5 py-1 rounded-sm border font-label text-label-sm uppercase cursor-pointer ${
                    coverImage === preset.url
                      ? 'bg-primary-container border-primary text-primary'
                      : 'bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {coverImage && (
              <div className="border border-outline-variant rounded-sm overflow-hidden h-52">
                <ResilientImage
                  src={coverImage}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                  fallbackLabel="Cover Image Preview"
                />
              </div>
            )}
          </div>

          {/* Multi-Image Gallery */}
          <div className="bg-surface-container border border-outline-variant rounded-sm p-5 flex flex-col gap-3">
            <span className="font-label text-label-sm text-on-surface-variant uppercase flex items-center gap-1.5">
              <ImagePlus className="w-4 h-4 text-primary" />
              <span>Additional Gallery Images ({galleryImages.length}/8)</span>
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Paste additional image URL..."
                className="flex-1 px-3 py-2.5 min-h-[44px] rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm"
              />
              <button
                type="button"
                onClick={handleAddGalleryImage}
                className="inline-flex items-center justify-center gap-1 px-4 py-2.5 min-h-[44px] rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
            {galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {galleryImages.map((url, idx) => (
                  <div
                    key={`${url}_${idx}`}
                    className="relative border border-outline-variant rounded-sm overflow-hidden h-24"
                  >
                    <ResilientImage
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-1 right-1 p-1 rounded-sm bg-surface/90 text-error cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-2">
              Article Content *
            </label>
            <RichTextEditor value={contentHtml} onChange={setContentHtml} />
          </div>

          {/* Action Bar */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={savingStatus !== 'idle'}
              onClick={() => handleSubmit('draft')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-sm bg-surface-container border border-outline-variant text-on-surface hover:border-primary font-label text-label-md uppercase tracking-wider cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{savingStatus === 'draft' ? 'Saving Draft...' : 'Save Draft'}</span>
            </button>

            <button
              type="submit"
              disabled={savingStatus !== 'idle'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-sm bg-primary border border-primary text-on-primary font-label text-label-md uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>
                {savingStatus === 'published' ? 'Publishing...' : 'Publish Article'}
              </span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
