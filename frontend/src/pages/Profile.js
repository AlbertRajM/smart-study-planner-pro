import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { formatApiError } from '../services/api';
import { useToast } from '../components/ToastProvider';
import { User as UserIcon, EnvelopeSimple, Calendar, ShieldCheck } from '@phosphor-icons/react';
import { format } from 'date-fns';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updates = { name: formData.name };
      if (formData.password) {
        if (formData.password.length < 6) {
          toast.warning('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        updates.password = formData.password;
      }

      const updatedUser = await userService.updateProfile(updates);
      updateUser(updatedUser);
      toast.success('Profile updated successfully!');
      setFormData({ name: updatedUser.name, password: '' });
      setEditing(false);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const InfoRow = ({ icon: Icon, label, value, testId }) => (
    <div className="flex items-center gap-3 p-4 bg-[#050505] rounded-sm border border-white/5 hover:border-white/10 transition-colors">
      <div className="p-2 bg-[#0F0F11] rounded-sm">
        <Icon size={18} className="text-[#71717A]" weight="duotone" />
      </div>
      <div className="flex-1">
        <p className="text-xs text-[#71717A] uppercase tracking-wider font-semibold mb-0.5">{label}</p>
        <p className="text-white" data-testid={testId}>{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6" data-testid="profile-page">
      <div className="animate-fadeInUp">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Profile
        </h1>
        <p className="text-base text-[#A1A1AA]">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6 text-center animate-fadeInUp stagger-1">
          <div className="w-24 h-24 bg-[#007AFF] rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl font-bold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            {user?.name}
          </h2>
          <p className="text-[#A1A1AA] text-sm mt-1">{user?.email}</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-[#007AFF]/10 rounded-sm">
            <ShieldCheck size={14} weight="fill" className="text-[#007AFF]" />
            <span className="text-xs font-semibold text-[#007AFF] uppercase tracking-wider">{user?.role || 'User'}</span>
          </div>
        </div>

        {/* Info & Edit */}
        <div className="lg:col-span-2 bg-[#0F0F11] border border-white/10 rounded-sm p-6 animate-fadeInUp stagger-2">
          {!editing ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Account Information
              </h3>
              <InfoRow icon={UserIcon} label="Full Name" value={user?.name} testId="profile-name" />
              <InfoRow icon={EnvelopeSimple} label="Email Address" value={user?.email} testId="profile-email" />
              <InfoRow
                icon={Calendar}
                label="Member Since"
                value={user?.createdAt ? format(new Date(user.createdAt), 'MMMM dd, yyyy') : 'N/A'}
                testId="profile-joined"
              />

              <button
                onClick={() => setEditing(true)}
                data-testid="edit-profile-button"
                className="w-full py-3 mt-4 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200"
              >
                Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
                Edit Profile
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  data-testid="edit-name-input"
                  className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#71717A] mb-2">
                  New Password <span className="normal-case tracking-normal font-normal">(leave blank to keep current)</span>
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  data-testid="edit-password-input"
                  className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] transition-colors"
                  placeholder="Min 6 characters"
                  minLength={6}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  data-testid="save-profile-button"
                  className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setFormData({ name: user?.name || '', password: '' });
                  }}
                  data-testid="cancel-edit-button"
                  className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
