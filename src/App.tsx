/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import { PageTransition } from './components/PageTransition';
import { ProfileOnboardingModal } from './components/ProfileOnboardingModal';
import { SiteFooter } from './components/SiteFooter';
import { AuthProvider } from './context/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ArticleReadingPage } from './pages/ArticleReadingPage';
import { CategoryPage } from './pages/CategoryPage';
import { CreateArticlePage } from './pages/CreateArticlePage';
import { CreatorDashboardPage } from './pages/CreatorDashboardPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { Universe3DPage } from './pages/Universe3DPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <HomePage />
            </PageTransition>
          }
        />
        <Route
          path="/explore"
          element={
            <PageTransition>
              <ExplorePage />
            </PageTransition>
          }
        />
        <Route
          path="/technology"
          element={
            <PageTransition>
              <CategoryPage
                category="Technology"
                title="Technology Desk"
                subtitle="Photonic interconnects, cryogenic computing, custom silicon, and resilient hardware systems."
                accent="primary"
              />
            </PageTransition>
          }
        />
        <Route
          path="/ai"
          element={
            <PageTransition>
              <CategoryPage
                category="Artificial Intelligence"
                title="Artificial Intelligence & Robotics"
                subtitle="Autonomous reasoning, humanoid locomotion, world models, and physical embodied intelligence."
                accent="primary"
              />
            </PageTransition>
          }
        />
        <Route
          path="/gaming"
          element={
            <PageTransition>
              <CategoryPage
                category="Gaming"
                title="Gaming & Spatial Graphics"
                subtitle="Neural rendering, WebGPU real-time lighting, and interactive virtual world engines."
                accent="secondary"
              />
            </PageTransition>
          }
        />
        <Route
          path="/space"
          element={
            <PageTransition>
              <CategoryPage
                category="Space & Science"
                title="Space & Orbital Science"
                subtitle="Autonomous orbital logistics, reusable spacecraft architectures, and deep-space propulsion."
                accent="primary"
              />
            </PageTransition>
          }
        />
        <Route
          path="/programming"
          element={
            <PageTransition>
              <CategoryPage
                category="Programming"
                title="Systems Programming"
                subtitle="Memory-safe compilers, deterministic concurrency, WebAssembly, and distributed architecture."
                accent="secondary"
              />
            </PageTransition>
          }
        />
        <Route
          path="/3d-universe"
          element={
            <PageTransition>
              <Universe3DPage />
            </PageTransition>
          }
        />
        <Route
          path="/create"
          element={
            <PageTransition>
              <CreateArticlePage />
            </PageTransition>
          }
        />
        <Route
          path="/edit/:id"
          element={
            <PageTransition>
              <CreateArticlePage />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <CreatorDashboardPage />
            </PageTransition>
          }
        />
        <Route
          path="/profile"
          element={
            <PageTransition>
              <ProfilePage />
            </PageTransition>
          }
        />
        <Route
          path="/author/:uid"
          element={
            <PageTransition>
              <ProfilePage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/article/:id"
          element={
            <PageTransition>
              <ArticleReadingPage />
            </PageTransition>
          }
        />
        <Route
          path="/about"
          element={
            <PageTransition>
              <AboutPage />
            </PageTransition>
          }
        />
        <Route
          path="/settings"
          element={
            <PageTransition>
              <SettingsPage />
            </PageTransition>
          }
        />
        <Route
          path="/admin"
          element={
            <PageTransition>
              <AdminDashboardPage />
            </PageTransition>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-surface text-on-surface selection:bg-primary selection:text-on-primary pb-14 md:pb-0">
            <Navbar />
            <div className="flex-1 flex flex-col">
              <AnimatedRoutes />
            </div>
            <SiteFooter />
            <MobileBottomNav />
            <ProfileOnboardingModal />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
