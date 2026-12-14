import { Link } from 'react-router-dom';
import {
  Box,
  Cpu,
  ExternalLink,
  PenSquare,
  Rocket,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { MASCOT_LOGO_URL } from '../data/articles';
import { BRAND_INFO } from '../types/blog';

export function AboutPage() {
  return (
    <main className="flex-1">
      {/* Hero Banner */}
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8">
            <span className="font-label text-label-sm text-primary uppercase block mb-2">
              ORBITAL STATION MANIFESTO
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              ABOUT <span className="text-primary">{BRAND_INFO.name}</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mt-4 max-w-3xl">
              REXTECH.BLOGGING is a next-generation 3D space station publishing platform
              where engineers, students, researchers, and creators explore artificial
              intelligence, autonomous robotics, orbital spacecraft, gaming graphics, and
              systems programming.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <div className="w-40 h-40 rounded-sm border border-primary/50 bg-surface-container p-2 overflow-hidden shadow-2xl">
              <ResilientImage
                src={MASCOT_LOGO_URL}
                alt="REXTECH Orbital Emblem"
                className="w-full h-full object-cover rounded-sm"
                fallbackLabel="RX"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Card */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
        <div className="bg-surface-container border border-primary/40 rounded-sm p-8 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8">
            <span className="font-label text-label-sm text-secondary uppercase block mb-2">
              FOUNDER &amp; CHIEF EXECUTIVE OFFICER
            </span>
            <h2 className="font-display text-headline-lg text-on-surface uppercase">
              {BRAND_INFO.ceo}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-3 max-w-2xl">
              Founded by <strong className="text-on-surface">{BRAND_INFO.ceo}</strong>,
              REXTECH.BLOGGING bridges interactive 3D engineering with long-form
              technical publishing—turning passive reading into a living futuristic space
              hangar for builders worldwide.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={BRAND_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase tracking-wider"
              >
                <span>Instagram: {BRAND_INFO.instagramId}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={`mailto:${BRAND_INFO.email}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-surface border border-outline-variant text-on-surface hover:border-primary font-label text-label-sm uppercase"
              >
                <span>{BRAND_INFO.email}</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-4 bg-surface border border-outline-variant rounded-sm p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary font-label text-label-sm uppercase">
              <UserCheck className="w-4 h-4" />
              <span>Station Telemetry</span>
            </div>
            <div className="border-t border-outline-variant pt-3 flex flex-col gap-2 font-label text-label-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-on-surface-variant">CEO</span>
                <span className="text-on-surface">{BRAND_INFO.ceo}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-on-surface-variant">Instagram</span>
                <span className="text-primary break-all">{BRAND_INFO.instagramId}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-on-surface-variant">Platform</span>
                <span className="text-secondary">WebGL + Cloud</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Pillars */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <div className="mb-8">
          <span className="font-label text-label-sm text-primary uppercase block mb-1">
            SYSTEM ARCHITECTURE
          </span>
          <h2 className="font-headline text-headline-md text-on-surface uppercase">
            Built For The Next Decade Of Engineering Media
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Box,
              title: 'Interactive 3D Hangar',
              desc: 'Real-time Three.js and React Three Fiber robotics, spacecraft launch simulations, and orbital station models inside your browser.',
              link: '/3d-universe',
              cta: 'Open 3D Universe',
            },
            {
              icon: PenSquare,
              title: 'My Creator Space',
              desc: 'Google-authenticated rich-text editor with cover uploads, multi-image galleries, live previews, drafts, and instant publishing.',
              link: '/create',
              cta: 'Start Writing',
            },
            {
              icon: Cpu,
              title: 'Five Frontier Desks',
              desc: 'Focused dispatches spanning Technology, Artificial Intelligence, Gaming, Space & Science, and Systems Programming.',
              link: '/explore',
              cta: 'Explore Articles',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="bg-surface-container border border-outline-variant rounded-sm p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="w-10 h-10 rounded-sm bg-primary-container border border-primary/40 flex items-center justify-center mb-4">
                  <pillar.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface mb-2">
                  {pillar.title}
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {pillar.desc}
                </p>
              </div>
              <Link
                to={pillar.link}
                className="font-label text-label-sm text-primary uppercase hover:underline inline-flex items-center gap-1"
              >
                <span>{pillar.cta} →</span>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-surface-container border border-outline-variant rounded-sm p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <Sparkles className="w-6 h-6 text-secondary shrink-0 mt-1" />
            <div>
              <h3 className="font-headline text-title-lg text-on-surface uppercase">
                Ready to publish in the REXTECH Universe?
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Sign in with your Google account and share your technical breakthroughs.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider shrink-0"
          >
            <Rocket className="w-4 h-4" />
            <span>Enter REXTECH</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
