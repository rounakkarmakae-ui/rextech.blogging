import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Save, ShieldCheck, Upload } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { MASCOT_LOGO_URL } from '../data/articles';
import { uploadMediaFile } from '../services/blogService';
import { ProfessionStatus } from '../types/blog';

const STATUS_OPTIONS: ProfessionStatus[] = [
  'Student',
  'Engineer',
  'Researcher',
  'Creator',
  'Executive',
];

export function SettingsPage() {
  const { user, profile, authReady, saveProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [age, setAge] = useState('21');
  const [educationalStream, setEducationalStream] = useState('');
  const [professionStatus, setProfessionStatus] = useState<ProfessionStatus>('Student');
  const [areaOfInterest, setAreaOfInterest] = useState('');
  const [bio, setBio] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setPhotoURL(profile.photoURL || user?.photoURL || '');
      setAge(String(profile.age || 21));
      setEducationalStream(profile.educationalStream || '');
      setProfessionStatus(profile.professionStatus || 'Student');
      setAreaOfInterest(profile.areaOfInterest || '');
      setBio(profile.bio || '');
    } else if (user) {
      setFullName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [profile, user]);

  if (authReady && !user) {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-lg w-full bg-surface-container border border-outline rounded-sm p-8 text-center">
          <h1 className="font-headline text-headline-md text-on-surface uppercase mb-2">
            ACCOUNT SETTINGS
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mb-6">
            Sign in with Google to update your REXTECH profile and creator preferences.
          </p>
          <Link
            to="/login"
            state={{ from: '/settings' }}
            className="inline-flex px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase"
          >
            Continue with Google
          </Link>
        </div>
      </main>
    );
  }

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const url = await uploadMediaFile(file, 'avatars');
      setPhotoURL(url);
      setFeedback({ type: 'ok', text: 'Avatar uploaded. Save changes to apply.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Avatar upload failed.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedAge = Number(age);
    if (!fullName.trim()) {
      setFeedback({ type: 'err', text: 'Full name is required.' });
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 120) {
      setFeedback({ type: 'err', text: 'Age must be between 13 and 120.' });
      return;
    }
    if (!educationalStream.trim() || !areaOfInterest.trim()) {
      setFeedback({
        type: 'err',
        text: 'Please complete both educational stream and area of interest.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await saveProfile({
        fullName,
        photoURL,
        age: parsedAge,
        educationalStream,
        professionStatus,
        areaOfInterest,
        bio,
      });
      setFeedback({ type: 'ok', text: 'Creator profile updated successfully.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save profile settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 py-12">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <span className="font-label text-label-sm text-primary uppercase block mb-1">
            ACCOUNT &amp; PROFILE CONFIGURATION
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-on-surface uppercase">
            Creator Settings
          </h1>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-surface-container border border-outline-variant text-error hover:border-error font-label text-label-sm uppercase cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container border border-outline-variant rounded-sm p-6 md:p-8 flex flex-col gap-6"
      >
        {/* Google Account Identity Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-sm bg-surface border border-outline-variant">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-sm border border-primary/60 overflow-hidden shrink-0">
              <ResilientImage
                src={photoURL || user?.photoURL || MASCOT_LOGO_URL}
                alt={fullName || 'Avatar'}
                className="w-full h-full object-cover"
                fallbackLabel="U"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span className="font-label text-label-sm text-primary uppercase">
                  Google OAuth Verified
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface mt-0.5">
                {user?.email}
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-surface-container border border-outline-variant hover:border-primary font-label text-label-sm text-on-surface uppercase cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-primary" />
            <span>{uploading ? 'Uploading...' : 'Upload Avatar'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
              Age (13 – 120) *
            </label>
            <input
              type="number"
              min={13}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
              Educational Stream *
            </label>
            <input
              type="text"
              value={educationalStream}
              onChange={(e) => setEducationalStream(e.target.value)}
              placeholder="e.g. Aerospace Engineering, Computer Science"
              required
              className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
              Profession or Student Status *
            </label>
            <select
              value={professionStatus}
              onChange={(e) => setProfessionStatus(e.target.value as ProfessionStatus)}
              className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
            Area of Interest *
          </label>
          <input
            type="text"
            value={areaOfInterest}
            onChange={(e) => setAreaOfInterest(e.target.value)}
            placeholder="e.g. Robotics, Neural Graphics, Orbital Propulsion"
            required
            className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
            Profile Avatar URL
          </label>
          <input
            type="url"
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
            placeholder="https://..."
            className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1.5">
            Short Biography
          </label>
          <textarea
            rows={4}
            maxLength={600}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your research focus, projects, or favorite frontier tech..."
            className="w-full px-3.5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
          />
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-sm border font-body text-body-sm ${
              feedback.type === 'ok'
                ? 'bg-primary-container/30 border-primary/50 text-primary'
                : 'bg-error/15 border-error/50 text-error'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link
            to="/profile"
            className="font-label text-label-sm text-on-surface-variant hover:text-primary uppercase"
          >
            ← Back to Public Profile
          </Link>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Settings'}</span>
          </button>
        </div>
      </form>
    </main>
  );
}
