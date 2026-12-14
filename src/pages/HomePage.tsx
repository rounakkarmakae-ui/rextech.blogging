import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Gamepad2,
  Orbit,
  PenSquare,
  Rocket,
  Sparkles,
  Terminal,
  Users,
} from 'lucide-react';
import { ArticleCard } from '../components/ArticleCard';
import { ResilientImage } from '../components/ResilientImage';
import { MASCOT_LOGO_URL } from '../data/articles';
import {
  fetchPublicProfiles,
  fetchPublishedArticles,
} from '../services/blogService';
import { BRAND_INFO, FirestoreArticle, PublicProfile } from '../types/blog';

const Hero3DCanvas = lazy(() =>
  import('../components/three/Hero3DCanvas').then((m) => ({
    default: m.Hero3DCanvas,
  })),
);

const SECTION_REVEAL = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
};

export function HomePage() {
  const [articles, setArticles] = useState<FirestoreArticle[]>([]);
  const [creators, setCreators] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublishedArticles(24), fetchPublicProfiles(6)]).then(
      ([arts, profs]) => {
        if (!active) return;
        setArticles(arts);
        setCreators(profs);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const latestArticles = articles.slice(0, 3);
  const aiArticles = articles
    .filter(
      (a) =>
        a.category === 'Artificial Intelligence' || a.category === 'AI & Robotics',
    )
    .slice(0, 3);
  const spaceArticles = articles
    .filter((a) => a.category === 'Space & Science')
    .slice(0, 3);
  const gamingTechArticles = articles
    .filter(
      (a) =>
        a.category === 'Gaming' ||
        a.category === 'Technology' ||
        a.category === 'Programming',
    )
    .slice(0, 3);

  return (
    <main className="flex-1">
      {/* HERO SECTION WITH INTERACTIVE 3D ROBOT & SPACECRAFT */}
      <section className="relative border-b border-outline-variant overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 pb-10 md:pt-10 md:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center mb-6 md:mb-8">
            <div className="lg:col-span-8 flex flex-col gap-4 md:gap-5">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="font-label text-label-sm text-primary uppercase px-3 py-1 rounded-sm bg-primary-container border border-primary/50">
                  REXTECH.BLOGGING // ORBITAL PLATFORM
                </span>
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  CEO: {BRAND_INFO.ceo}
                </span>
              </div>

              <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-tight text-balance">
                THE FUTURE IS NOT SOMETHING WE WAIT FOR. IT&apos;S SOMETHING WE CREATE.
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                Explore technology, artificial intelligence, gaming, science, and the minds
                building tomorrow.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/3d-universe"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-sm bg-primary border border-primary text-on-primary font-label text-label-md uppercase tracking-wider hover:opacity-95 transition-opacity"
                >
                  <Orbit className="w-4 h-4" />
                  <span>EXPLORE THE UNIVERSE</span>
                </Link>
                <Link
                  to="/create"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-sm bg-surface-container border border-outline text-on-surface hover:border-primary hover:text-primary font-label text-label-md uppercase tracking-wider transition-colors"
                >
                  <PenSquare className="w-4 h-4" />
                  <span>START WRITING</span>
                </Link>
              </div>
            </div>

            {/* Floating Telemetry Summary Cards */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="bg-surface-container/90 border border-outline-variant rounded-sm p-4">
                <span className="font-label text-label-sm text-primary uppercase block mb-1">
                  3D HANGAR // RX-09
                </span>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Interactive humanoid AI unit with live gait kinematics &amp; gaze tracking.
                </p>
              </div>
              <div className="bg-surface-container/90 border border-outline-variant rounded-sm p-4">
                <span className="font-label text-label-sm text-secondary uppercase block mb-1">
                  ORBITAL BAY // VALKYRIE VII
                </span>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Trigger a multi-stage animated launch sequence &amp; toggle ion thrusters below.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive 3D Robot + Spacecraft + Space Station Viewport */}
          <Suspense
            fallback={
              <div className="w-full h-[460px] sm:h-[540px] md:h-[640px] rounded-sm border border-outline-variant bg-surface-container flex items-center justify-center font-label text-label-md text-primary uppercase px-4 text-center">
                Loading 3D Orbital Hangar...
              </div>
            }
          >
            <Hero3DCanvas />
          </Suspense>
        </div>
      </section>

      {/* SECTION 1: EXPLORE THE FUTURE */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant bg-surface-container/20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label text-label-md text-primary uppercase block mb-1">
                SECTION 01
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                Explore the Future
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-primary uppercase hover:underline"
            >
              <span>Open Full Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                to: '/technology',
                title: 'Technology',
                desc: 'Silicon photonics, quantum hardware, and edge systems.',
                icon: Cpu,
                accent: 'text-primary',
              },
              {
                to: '/ai',
                title: 'Artificial Intelligence',
                desc: 'Autonomous reasoning, robotics, and world models.',
                icon: Sparkles,
                accent: 'text-primary',
              },
              {
                to: '/gaming',
                title: 'Gaming',
                desc: 'Path tracing, WebGPU shaders, and spatial worlds.',
                icon: Gamepad2,
                accent: 'text-secondary',
              },
              {
                to: '/space',
                title: 'Space & Science',
                desc: 'Orbital depots, methalox launch systems, and telemetry.',
                icon: Rocket,
                accent: 'text-primary',
              },
              {
                to: '/programming',
                title: 'Programming',
                desc: 'Rust, Zig, TypeScript, and deterministic architecture.',
                icon: Terminal,
                accent: 'text-secondary',
              },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="bg-surface-container border border-outline-variant hover:border-primary rounded-sm p-5 flex flex-col gap-3 transition-colors group"
              >
                <item.icon className={`w-6 h-6 ${item.accent}`} />
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {item.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 2: LATEST ARTICLES */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-label text-label-md text-secondary uppercase block mb-1">
                SECTION 02
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                Latest Articles
              </h2>
            </div>
            <Link
              to="/explore"
              className="font-label text-label-md text-primary uppercase hover:underline"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-sm bg-surface-container border border-outline-variant animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {latestArticles.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* SECTION 3: AI & ROBOTICS */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant bg-surface-container/20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-label text-label-md text-primary uppercase block mb-1">
                SECTION 03
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                AI &amp; Robotics
              </h2>
            </div>
            <Link
              to="/ai"
              className="font-label text-label-md text-primary uppercase hover:underline"
            >
              Explore AI
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {(aiArticles.length > 0 ? aiArticles : latestArticles).map((art) => (
              <ArticleCard key={art.id} article={art} accent="primary" />
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 4: SPACE EXPLORATION */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-label text-label-md text-primary uppercase block mb-1">
                SECTION 04
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                Space Exploration
              </h2>
            </div>
            <Link
              to="/space"
              className="font-label text-label-md text-primary uppercase hover:underline"
            >
              Explore Space
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {(spaceArticles.length > 0 ? spaceArticles : latestArticles).map((art) => (
              <ArticleCard key={art.id} article={art} accent="primary" />
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 5: GAMING & TECHNOLOGY */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant bg-surface-container/20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-label text-label-md text-secondary uppercase block mb-1">
                SECTION 05
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                Gaming &amp; Technology
              </h2>
            </div>
            <Link
              to="/gaming"
              className="font-label text-label-md text-secondary uppercase hover:underline"
            >
              Explore Gaming
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {(gamingTechArticles.length > 0 ? gamingTechArticles : latestArticles).map(
              (art) => (
                <ArticleCard key={art.id} article={art} accent="secondary" />
              ),
            )}
          </div>
        </div>
      </motion.section>

      {/* SECTION 6: MEET OUR CREATORS */}
      <motion.section {...SECTION_REVEAL} className="border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-label text-label-md text-primary uppercase block mb-1">
                SECTION 06
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                Meet Our Creators
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-primary uppercase hover:underline"
            >
              <Users className="w-4 h-4" />
              <span>About Leadership</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Founder / CEO Spotlight Card */}
            <div className="bg-surface-container border border-primary/50 rounded-sm p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-sm border border-primary bg-surface p-0.5 overflow-hidden shrink-0">
                  <ResilientImage
                    src={MASCOT_LOGO_URL}
                    alt={BRAND_INFO.ceo}
                    className="w-full h-full object-cover rounded-sm"
                    fallbackLabel="CEO"
                  />
                </div>
                <div>
                  <span className="font-label text-label-sm text-primary uppercase block">
                    CEO &amp; FOUNDER
                  </span>
                  <h3 className="font-title text-title-lg text-on-surface">
                    {BRAND_INFO.ceo}
                  </h3>
                  <span className="font-label text-label-sm text-secondary block">
                    IG: {BRAND_INFO.instagramId}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Architecting REXTECH.BLOGGING as an interactive 3D space station for
                engineers, students, and creators exploring AI, robotics, and aerospace.
              </p>
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-label-sm text-primary uppercase hover:underline"
              >
                Follow on Instagram →
              </a>
            </div>

            {creators.slice(0, 2).map((creator) => (
              <Link
                key={creator.uid}
                to={`/author/${creator.uid}`}
                className="bg-surface-container border border-outline-variant hover:border-primary rounded-sm p-6 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-sm border border-outline bg-surface overflow-hidden shrink-0">
                    <ResilientImage
                      src={creator.photoURL || MASCOT_LOGO_URL}
                      alt={creator.fullName}
                      className="w-full h-full object-cover"
                      fallbackLabel={creator.fullName}
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-secondary uppercase block">
                      {creator.professionStatus}
                    </span>
                    <h3 className="font-title text-title-lg text-on-surface truncate">
                      {creator.fullName}
                    </h3>
                    <span className="font-label text-label-sm text-on-surface-variant block truncate">
                      {creator.educationalStream}
                    </span>
                  </div>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant line-clamp-2">
                  {creator.bio}
                </p>
                <span className="font-label text-label-sm text-primary uppercase">
                  View Author Profile →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SECTION 7: BECOME A CONTRIBUTOR */}
      <motion.section {...SECTION_REVEAL} className="bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
          <div className="bg-surface-container border border-outline rounded-sm p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="font-label text-label-md text-secondary uppercase block mb-2">
                SECTION 07 // CREATOR ECOSYSTEM
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface uppercase mb-3 text-balance">
                Become a Contributor in the REXTECH Universe
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant">
                Sign in with Google, set up your creator profile, and publish rich-text
                articles with code blocks, photography, and deep technical insights in My
                Creator Space.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-primary border border-primary text-on-primary font-label text-label-md uppercase tracking-wider hover:opacity-95 transition-opacity"
              >
                <PenSquare className="w-4 h-4" />
                <span>Start Writing</span>
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-md uppercase tracking-wider transition-colors"
              >
                <span>Enter Universe</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
