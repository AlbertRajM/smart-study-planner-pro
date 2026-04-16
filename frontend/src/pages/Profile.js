import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { formatApiError } from '../services/api';
import { User as UserIcon, EnvelopeSimple, Calendar } from '@phosphor-icons/react';
import { format } from 'date-fns';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const updates = { name: formData.name };
      if (formData.password) {
        updates.password = formData.password;
      }

      const updatedUser = await userService.updateProfile(updates);
      updateUser(updatedUser);
      setSuccess('Profile updated successfully!');
      setFormData({ ...formData, password: '' });
      setEditing(false);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="profile-page">
      <div>
        <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
          Profile
        </h1>
        <p className="text-[#A1A1AA]">Manage your account settings</p>
      </div>

      {error && (
        <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
          <p className="text-[#FF3B30] text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-[#32D74B]/10 border border-[#32D74B] rounded-sm" data-testid="success-message">
          <p className="text-[#32D74B] text-sm">{success}</p>
        </div>
      )}

      <div className="bg-[#0F0F11] border border-white/10 rounded-sm p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-[#007AFF] rounded-full flex items-center justify-center">
            <UserIcon size={40} weight="duotone" className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              {user?.name}
            </h2>
            <p className="text-[#A1A1AA]">{user?.email}</p>
          </div>
        </div>

        {!editing ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-[#050505] rounded-sm border border-white/5">
              <UserIcon size={20} className="text-[#71717A]" />
              <div className="flex-1">
                <p className="text-xs text-[#71717A] uppercase tracking-wider mb-1">Name</p>
                <p className="text-white" data-testid="profile-name">{user?.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-[#050505] rounded-sm border border-white/5">
              <EnvelopeSimple size={20} className="text-[#71717A]" />
              <div className="flex-1">
                <p className="text-xs text-[#71717A] uppercase tracking-wider mb-1">Email</p>
                <p className="text-white" data-testid="profile-email">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-[#050505] rounded-sm border border-white/5">
              <Calendar size={20} className="text-[#71717A]" />
              <div className="flex-1">
                <p className="text-xs text-[#71717A] uppercase tracking-wider mb-1">Member Since</p>
                <p className="text-white" data-testid="profile-joined">
                  {user?.createdAt ? format(new Date(user.createdAt), 'MMMM dd, yyyy') : 'N/A'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setEditing(true)}
              data-testid="edit-profile-button"
              className="w-full py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors"
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                data-testid="edit-name-input"
                className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                data-testid="edit-password-input"
                className="w-full px-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
                placeholder="••••••••"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                data-testid="save-profile-button"
                className="flex-1 py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setFormData({ name: user?.name || '', password: '' });
                  setError('');
                  setSuccess('');
                }}
                data-testid="cancel-edit-button"
                className="flex-1 py-3 bg-[#1A1A1D] text-white font-semibold rounded-sm hover:bg-[#27272A] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;