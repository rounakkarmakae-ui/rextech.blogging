import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  PenSquare,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MASCOT_LOGO_URL } from '../data/articles';
import {
  fetchUserNotifications,
  markNotificationRead,
} from '../services/blogService';
import { UserNotification } from '../types/blog';
import { ResilientImage } from './ResilientImage';

const PRIMARY_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/technology', label: 'Technology' },
  { to: '/ai', label: 'AI' },
  { to: '/gaming', label: 'Gaming' },
  { to: '/space', label: 'Space' },
  { to: '/programming', label: 'Programming' },
  { to: '/3d-universe', label: '3D Universe' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const { user, profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    if (!user) {
      setNotifications([]);
      return;
    }
    fetchUserNotifications().then((list) => {
      if (active) setNotifications(list);
    });
    return () => {
      active = false;
    };
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (notif: UserNotification) => {
    if (!notif.read) {
      await markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, read: true } : item)),
      );
    }
    setNotifOpen(false);
    if (notif.articleId) {
      navigate(`/article/${notif.articleId}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050812]/90 backdrop-blur-md border-b border-outline-variant pt-safe">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 group focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm border border-primary/60 bg-surface-container p-0.5 overflow-hidden shrink-0">
            <ResilientImage
              src={MASCOT_LOGO_URL}
              alt="REXTECH Mascot"
              className="w-full h-full object-cover rounded-sm"
              fallbackLabel="RX"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-xs sm:text-label-lg text-on-surface tracking-wider leading-none whitespace-nowrap">
              REXTECH<span className="text-primary">.BLOGGING</span>
            </span>
            <span className="font-label text-[9px] sm:text-[10px] text-on-surface-variant tracking-widest uppercase whitespace-nowrap">
              ORBITAL LABS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-5">
          {PRIMARY_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `font-label text-label-sm uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 py-1 ${
                  isActive
                    ? 'text-primary border-b border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <Link
            to="/create"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-sm bg-surface-container border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-label-sm uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>Write</span>
          </Link>

          {user ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setAccountOpen(false);
                    setMobileOpen(false);
                  }}
                  className="relative min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] w-10 h-10 md:w-9 md:h-9 rounded-sm bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-sm bg-secondary text-on-secondary font-label text-[10px] flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-surface-container border border-outline rounded-sm shadow-2xl p-3 z-50">
                    <div className="flex items-center justify-between border-b border-outline-variant pb-2 mb-2">
                      <span className="font-label text-label-sm text-primary uppercase">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="font-label text-label-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="font-body text-body-sm text-on-surface-variant py-3">
                        No notifications yet.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                        {notifications.map((n) => (
                          <li key={n.id}>
                            <button
                              type="button"
                              onClick={() => handleMarkRead(n)}
                              className={`w-full text-left p-2 rounded-sm border text-body-sm transition-colors cursor-pointer ${
                                n.read
                                  ? 'bg-surface border-outline-variant text-on-surface-variant'
                                  : 'bg-primary-container/40 border-primary/50 text-on-surface'
                              }`}
                            >
                              <strong className="text-primary">{n.actorName}</strong>{' '}
                              {n.type === 'follow'
                                ? 'started following you'
                                : n.type === 'like'
                                  ? `liked "${n.articleTitle}"`
                                  : `commented on "${n.articleTitle}"`}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Account Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  onClick={() => {
                    setAccountOpen((o) => !o);
                    setNotifOpen(false);
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-2 pl-1.5 pr-2 md:pr-3 py-1 min-h-[44px] md:min-h-[36px] rounded-sm bg-surface-container border border-outline-variant hover:border-primary transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-sm overflow-hidden border border-primary/50 shrink-0">
                    <ResilientImage
                      src={profile?.photoURL || user.photoURL || MASCOT_LOGO_URL}
                      alt={profile?.fullName || user.displayName || 'Creator'}
                      className="w-full h-full object-cover"
                      fallbackLabel="U"
                    />
                  </div>
                  <span className="hidden md:inline font-label text-label-sm text-on-surface max-w-[110px] truncate">
                    {profile?.fullName || user.displayName || 'Creator'}
                  </span>
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-surface-container border border-outline rounded-sm shadow-2xl p-2 z-50 flex flex-col gap-1">
                    <Link
                      to="/dashboard"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] md:min-h-0 md:py-2 rounded-sm font-label text-label-sm text-on-surface hover:bg-surface hover:text-primary uppercase"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>My Creator Space</span>
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] md:min-h-0 md:py-2 rounded-sm font-label text-label-sm text-on-surface hover:bg-surface hover:text-primary uppercase"
                    >
                      <User className="w-4 h-4" />
                      <span>User Profile</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] md:min-h-0 md:py-2 rounded-sm font-label text-label-sm text-on-surface hover:bg-surface hover:text-primary uppercase"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] md:min-h-0 md:py-2 rounded-sm font-label text-label-sm text-secondary hover:bg-surface uppercase"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                      className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] md:min-h-0 md:py-2 rounded-sm font-label text-label-sm text-error hover:bg-surface uppercase text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 min-h-[40px] rounded-sm bg-primary border border-primary text-on-primary font-label text-label-sm uppercase tracking-wider hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => {
              setMobileOpen((m) => !m);
              setNotifOpen(false);
              setAccountOpen(false);
            }}
            className="xl:hidden min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] w-10 h-10 md:w-9 md:h-9 rounded-sm bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-outline-variant bg-[#050812]/96 px-4 py-4 grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[calc(100dvh-3.5rem)] overflow-y-auto pb-safe"
        >
          {PRIMARY_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 min-h-[44px] flex items-center rounded-sm border font-label text-label-sm uppercase tracking-wider ${
                  isActive
                    ? 'bg-primary-container border-primary text-primary'
                    : 'bg-surface-container border-outline-variant text-on-surface-variant'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/create"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2.5 min-h-[44px] flex items-center justify-center rounded-sm border border-primary bg-primary text-on-primary font-label text-label-sm uppercase tracking-wider text-center"
          >
            Start Writing
          </Link>
        </nav>
      )}
    </header>
  );
}
