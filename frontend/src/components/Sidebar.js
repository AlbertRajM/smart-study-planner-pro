import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  House, 
  CalendarBlank, 
  ListChecks, 
  NotePencil, 
  User, 
  Gear,
  SignOut
} from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', icon: House, label: 'Overview' },
    { path: '/dashboard/planner', icon: ListChecks, label: 'Study Planner' },
    { path: '/dashboard/calendar', icon: CalendarBlank, label: 'Calendar' },
    { path: '/dashboard/notes', icon: NotePencil, label: 'Notes' },
    { path: '/dashboard/profile', icon: User, label: 'Profile' },
    { path: '/dashboard/settings', icon: Gear, label: 'Settings' }
  ];

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside 
        className={`
          fixed top-0 left-0 h-full w-64 bg-[#050505] border-r border-[#27272A] z-50
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-[#27272A]">
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              Study Planner Pro
            </h1>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                onClick={onClose}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-sm transition-colors duration-200
                  ${isActive 
                    ? 'bg-[#007AFF] text-white' 
                    : 'text-[#A1A1AA] hover:bg-[#1A1A1D] hover:text-white'
                  }
                `}
              >
                <item.icon size={20} weight="duotone" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-[#27272A]">
            <div className="mb-3 p-3 bg-[#0F0F11] rounded-sm">
              <p className="text-xs text-[#71717A] uppercase tracking-wider mb-1">Logged in as</p>
              <p className="text-white font-medium truncate">{user?.name}</p>
              <p className="text-[#A1A1AA] text-sm truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              data-testid="logout-button"
              className="flex items-center gap-3 w-full px-4 py-3 rounded-sm text-[#FF3B30] hover:bg-[#1A1A1D] transition-colors duration-200"
            >
              <SignOut size={20} weight="duotone" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;