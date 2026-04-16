import React from 'react';
import { List, Bell } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="bg-[#0F0F11] border-b border-[#27272A] sticky top-0 z-30">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            data-testid="menu-toggle-button"
            className="lg:hidden p-2 text-[#A1A1AA] hover:text-white transition-colors"
          >
            <List size={24} weight="bold" />
          </button>
          <h2 className="text-xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Welcome back, {user?.name}!
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <button 
            className="p-2 text-[#A1A1AA] hover:text-white transition-colors"
            data-testid="notifications-button"
          >
            <Bell size={24} weight="duotone" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;