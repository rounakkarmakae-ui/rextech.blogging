import { Link } from 'react-router-dom';
import { MASCOT_LOGO_URL } from '../data/articles';
import { BRAND_INFO } from '../types/blog';
import { ResilientImage } from './ResilientImage';

export function SiteFooter() {
  return (
    <footer className="bg-surface-container/60 border-t border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-sm border border-primary/50 bg-surface p-0.5 overflow-hidden animate-float-slow shrink-0">
              <ResilientImage
                src={MASCOT_LOGO_URL}
                alt="REXTECH Mascot"
                className="w-full h-full object-cover rounded-sm"
                fallbackLabel="RX"
              />
            </div>
            <div>
              <span className="font-display text-title-lg text-on-surface block">
                REXTECH<span className="text-primary">.BLOGGING</span>
              </span>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                EXPLORE THE FUTURE. UNDERSTAND TECHNOLOGY.
              </span>
            </div>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant max-w-sm">
            A futuristic space station blogging universe covering artificial intelligence,
            robotics, orbital spacecraft, gaming engines, and systems programming.
          </p>
          <a
            href={`mailto:${BRAND_INFO.email}`}
            className="font-label text-label-sm text-primary hover:underline w-fit"
          >
            {BRAND_INFO.email}
          </a>
        </div>

        <div className="md:col-span-2 flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface uppercase mb-1">
            Platform
          </span>
          <Link to="/" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Home
          </Link>
          <Link to="/explore" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Explore
          </Link>
          <Link to="/3d-universe" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            3D Universe
          </Link>
          <Link to="/about" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            About Us
          </Link>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface uppercase mb-1">
            Categories
          </span>
          <Link to="/technology" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Technology
          </Link>
          <Link to="/ai" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Artificial Intelligence
          </Link>
          <Link to="/gaming" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Gaming
          </Link>
          <Link to="/space" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Space &amp; Science
          </Link>
          <Link to="/programming" className="font-body text-body-sm text-on-surface-variant hover:text-primary">
            Programming
          </Link>
        </div>

        <div className="md:col-span-2 flex flex-col gap-2">
          <span className="font-label text-label-md text-on-surface uppercase mb-1">
            Creator &amp; Social
          </span>
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-sm text-primary hover:underline break-all"
          >
            IG: {BRAND_INFO.instagramId}
          </a>
          <Link to="/create" className="font-body text-body-sm text-on-surface-variant hover:text-secondary">
            Start Writing
          </Link>
          <Link to="/dashboard" className="font-body text-body-sm text-on-surface-variant hover:text-secondary">
            My Creator Space
          </Link>
          <Link to="/login" className="font-body text-body-sm text-on-surface-variant hover:text-secondary">
            Sign In
          </Link>
        </div>
      </div>

      <div className="border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span className="font-label text-label-sm text-on-surface-variant">
            © 2027 REXTECH.BLOGGING. All rights reserved.
          </span>
          <span className="font-label text-label-sm text-on-surface">
            CEO: <span className="text-primary">{BRAND_INFO.ceo}</span> • IG:{' '}
            <span className="text-secondary">{BRAND_INFO.instagramId}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
