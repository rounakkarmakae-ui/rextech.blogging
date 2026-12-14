import { FormEvent, useEffect, useState } from 'react';
import { Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ProfessionStatus } from '../types/blog';

const STATUS_OPTIONS: ProfessionStatus[] = [
  'Student',
  'Engineer',
  'Researcher',
  'Creator',
  'Executive',
];

export function ProfileOnboardingModal() {
  const { user, needsProfileCompletion, saveProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [educationalStream, setEducationalStream] = useState('');
  const [professionStatus, setProfessionStatus] = useState<ProfessionStatus>('Student');
  const [areaOfInterest, setAreaOfInterest] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.displayName && !fullName) {
      setFullName(user.displayName);
    }
  }, [user, fullName]);

  if (!user || !needsProfileCompletion) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedAge = Number(age);
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 120) {
      setError('Please enter a valid age between 13 and 120.');
      return;
    }
    if (!educationalStream.trim()) {
      setError('Please enter your educational stream or specialization.');
      return;
    }
    if (!areaOfInterest.trim()) {
      setError('Please enter your primary area of interest.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await saveProfile({
        fullName,
        photoURL: user.photoURL || '',
        age: parsedAge,
        educationalStream,
        professionStatus,
        areaOfInterest,
        bio:
          bio.trim() ||
          `Exploring ${areaOfInterest.trim()} inside the REXTECH.BLOGGING universe.`,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save creator profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface/85 backdrop-blur-md p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-surface-container border border-primary/50 rounded-sm p-6 md:p-8 shadow-2xl my-auto">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="font-label text-label-sm text-primary uppercase">
            CREATOR ONBOARDING
          </span>
        </div>
        <h2
          id="onboarding-title"
          className="font-headline text-headline-md text-on-surface uppercase mb-2"
        >
          Complete Your REXTECH Profile
        </h2>
        <p className="font-body text-body-sm text-on-surface-variant mb-6">
          Signed in as <strong className="text-on-surface">{user.email}</strong>. Tell the
          community who you are before publishing your first dispatch.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                Age *
              </label>
              <input
                type="number"
                min={13}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                required
                className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                Educational Stream *
              </label>
              <input
                type="text"
                value={educationalStream}
                onChange={(e) => setEducationalStream(e.target.value)}
                placeholder="e.g. Computer Science, Robotics"
                required
                className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
                Status *
              </label>
              <select
                value={professionStatus}
                onChange={(e) => setProfessionStatus(e.target.value as ProfessionStatus)}
                className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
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
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
              Area of Interest *
            </label>
            <input
              type="text"
              value={areaOfInterest}
              onChange={(e) => setAreaOfInterest(e.target.value)}
              placeholder="e.g. Autonomous Spacecraft, AI Models, Game Engines"
              required
              className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-variant uppercase block mb-1">
              Short Biography
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={600}
              placeholder="Share what you build, study, or write about..."
              className="w-full px-3 py-2 rounded-sm bg-surface border border-outline-variant text-on-surface font-body text-body-sm focus:outline-none focus:border-primary"
            />
          </div>

          {error && <p className="font-body text-body-sm text-error">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4" />
            <span>{saving ? 'Saving Profile...' : 'Enter REXTECH Creator Space'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
