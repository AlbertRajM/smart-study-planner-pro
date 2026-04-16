import React, { useState, useEffect } from 'react';
import { Moon, Sun, Bell, BellSlash } from '@phosphor-icons/react';

const Settings = () => {
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    setTheme(savedTheme);
    setNotifications(savedNotifications);
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem('notifications', newValue.toString());
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Settings
        </h1>
        <p className="text-[#A1A1AA]">Customize your experience</p>
      </div>

      <div className="space-y-4">
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Theme
              </h3>
              <p className="text-[#A1A1AA] text-sm mb-4">
                Choose your preferred color scheme
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleThemeChange('dark')}
                  data-testid="theme-dark-button"
                  className={`flex items-center gap-2 px-4 py-3 rounded-sm border transition-colors ${
                    theme === 'dark'
                      ? 'bg-[#007AFF] border-[#007AFF] text-white'
                      : 'bg-[#050505] border-[#27272A] text-[#A1A1AA] hover:border-[#007AFF]'
                  }`}
                >
                  <Moon size={20} weight="duotone" />
                  <span className="font-medium">Dark</span>
                </button>
                <button
                  onClick={() => handleThemeChange('light')}
                  data-testid="theme-light-button"
                  className={`flex items-center gap-2 px-4 py-3 rounded-sm border transition-colors ${
                    theme === 'light'
                      ? 'bg-[#007AFF] border-[#007AFF] text-white'
                      : 'bg-[#050505] border-[#27272A] text-[#A1A1AA] hover:border-[#007AFF]'
                  }`}
                >
                  <Sun size={20} weight="duotone" />
                  <span className="font-medium">Light</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Notifications
              </h3>
              <p className="text-[#A1A1AA] text-sm mb-4">
                Manage your notification preferences
              </p>
            </div>
            <button
              onClick={handleNotificationsToggle}
              data-testid="notifications-toggle"
              className={`relative w-16 h-8 rounded-full transition-colors ${
                notifications ? 'bg-[#007AFF]' : 'bg-[#27272A]'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  notifications ? 'translate-x-8' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <div className="mt-4 p-4 bg-[#050505] border border-white/5 rounded-sm flex items-center gap-3">
            {notifications ? (
              <>
                <Bell size={20} className="text-[#32D74B]" weight="duotone" />
                <p className="text-[#A1A1AA] text-sm">Notifications are enabled</p>
              </>
            ) : (
              <>
                <BellSlash size={20} className="text-[#71717A]" weight="duotone" />
                <p className="text-[#A1A1AA] text-sm">Notifications are disabled</p>
              </>
            )}
          </div>
        </div>

        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6">
          <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            About
          </h3>
          <p className="text-[#A1A1AA] text-sm mb-4">
            Smart Study Planner Pro - Version 1.0.0
          </p>
          <div className="space-y-2 text-sm">
            <p className="text-[#71717A]">
              A comprehensive study management platform to help you organize, plan, and achieve your academic goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;