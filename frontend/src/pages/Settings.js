import React, { useState, useEffect } from 'react';
import { useToast } from '../components/ToastProvider';
import { Moon, Sun, Bell, BellSlash, Info } from '@phosphor-icons/react';

const Settings = () => {
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    setTheme(savedTheme);
    setNotifications(savedNotifications);
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    toast.info(`Switched to ${newTheme} mode`);
  };

  const handleNotificationsToggle = () => {
    const newValue = !notifications;
    setNotifications(newValue);
    localStorage.setItem('notifications', newValue.toString());
    toast.info(newValue ? 'Notifications enabled' : 'Notifications disabled');
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div className="animate-fadeInUp">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Settings
        </h1>
        <p className="text-base text-[#A1A1AA]">Customize your experience</p>
      </div>

      <div className="space-y-4 max-w-2xl">
        {/* Theme Setting */}
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-1">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Appearance
              </h3>
              <p className="text-sm text-[#A1A1AA] mb-4">
                Choose your preferred color scheme
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleThemeChange('dark')}
                  data-testid="theme-dark-button"
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-sm border transition-all duration-200 ${
                    theme === 'dark'
                      ? 'bg-[#007AFF] border-[#007AFF] text-white'
                      : 'bg-[#050505] border-[#27272A] text-[#A1A1AA] hover:border-[#007AFF]/50'
                  }`}
                >
                  <Moon size={20} weight="duotone" />
                  <span className="font-medium">Dark</span>
                </button>
                <button
                  onClick={() => handleThemeChange('light')}
                  data-testid="theme-light-button"
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-sm border transition-all duration-200 ${
                    theme === 'light'
                      ? 'bg-[#007AFF] border-[#007AFF] text-white'
                      : 'bg-[#050505] border-[#27272A] text-[#A1A1AA] hover:border-[#007AFF]/50'
                  }`}
                >
                  <Sun size={20} weight="duotone" />
                  <span className="font-medium">Light</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Notifications
              </h3>
              <p className="text-sm text-[#A1A1AA]">
                Manage your notification preferences
              </p>
            </div>
            <button
              onClick={handleNotificationsToggle}
              data-testid="notifications-toggle"
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                notifications ? 'bg-[#007AFF]' : 'bg-[#27272A]'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform duration-300 shadow-sm ${
                  notifications ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <div className="mt-4 p-3 bg-[#050505] border border-white/5 rounded-sm flex items-center gap-3">
            {notifications ? (
              <>
                <Bell size={18} className="text-[#32D74B]" weight="duotone" />
                <p className="text-sm text-[#A1A1AA]">Notifications are enabled</p>
              </>
            ) : (
              <>
                <BellSlash size={18} className="text-[#71717A]" weight="duotone" />
                <p className="text-sm text-[#A1A1AA]">Notifications are disabled</p>
              </>
            )}
          </div>
        </div>

        {/* About */}
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-3">
          <div className="flex items-start gap-3">
            <Info size={20} weight="duotone" className="text-[#007AFF] mt-0.5 shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                About
              </h3>
              <p className="text-sm text-[#A1A1AA] mb-3">
                Smart Study Planner Pro &mdash; Version 1.0.0
              </p>
              <p className="text-sm text-[#71717A]">
                A comprehensive study management platform to help you organize, plan, and achieve your academic goals with precision and efficiency.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
