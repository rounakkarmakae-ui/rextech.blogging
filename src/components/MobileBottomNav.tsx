import { NavLink } from 'react-router-dom';
import { Compass, Home, Orbit, PenSquare, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function MobileBottomNav() {
  const { user } = useAuth();

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass, end: false },
    { to: '/3d-universe', label: '3D Lab', icon: Orbit, end: false },
    { to: '/create', label: 'Write', icon: PenSquare, end: false },
    {
      to: user ? '/dashboard' : '/login',
      label: user ? 'Space' : 'Sign In',
      icon: User,
      end: false,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#050812]/94 backdrop-blur-md border-t border-outline-variant pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-14 px-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-h-[44px] py-1 rounded-sm transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-on-surface-variant active:text-on-surface'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}
                />
                <span className="font-label text-[10px] leading-tight tracking-wide uppercase mt-1 whitespace-nowrap">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
