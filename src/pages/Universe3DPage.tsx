import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Orbit } from 'lucide-react';

const UniverseExplorerCanvas = lazy(() =>
  import('../components/three/UniverseExplorerCanvas').then((m) => ({
    default: m.UniverseExplorerCanvas,
  })),
);

export function Universe3DPage() {
  return (
    <main className="flex-1">
      <section className="border-b border-outline-variant bg-surface-container/30">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-primary font-label text-label-md uppercase mb-2">
              <Orbit className="w-4 h-4" />
              <span>INTERACTIVE 3D OBJECT EXPLORER</span>
            </div>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase mb-2">
              REXTECH 3D Universe
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-2xl">
              Drag with one finger or mouse to orbit, pinch or scroll to zoom, move objects
              across orbital space, switch viewing angles, and trigger live animations.
            </p>
          </div>

          <Link
            to="/explore"
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-sm bg-surface-container border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-label-md uppercase tracking-wider shrink-0"
          >
            <span>Browse Articles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-10">
        <Suspense
          fallback={
            <div className="w-full h-[460px] sm:h-[560px] md:h-[640px] rounded-sm border border-outline-variant bg-surface-container flex items-center justify-center font-label text-label-md text-primary uppercase px-4 text-center">
              Booting 3D Universe Explorer...
            </div>
          }
        >
          <UniverseExplorerCanvas />
        </Suspense>
      </section>
    </main>
  );
}
