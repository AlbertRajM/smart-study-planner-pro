import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatApiError } from '../services/api';
import { useToast } from '../components/ToastProvider';
import { EnvelopeSimple, Lock, User as UserIcon } from '@phosphor-icons/react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(name, email, password);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" data-testid="register-page">
      <div 
        className="hidden lg:flex lg:w-1/2 relative bg-cover bg-center"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1768527858342-037cff722276?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhcmslMjBuZW9uJTIwZ2VvbWV0cmljJTIwbGluZXN8ZW58MHx8fHwxNzc2MzA2NjkyfDA&ixlib=rb-4.1.0&q=85')` }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
            Master Your Studies
          </h1>
          <p className="text-xl text-[#A1A1AA]">
            Organize, plan, and achieve your academic goals with precision.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0F0F11]">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
              Create Account
            </h2>
            <p className="text-[#A1A1AA]">
              Start your journey to better studying
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30] rounded-sm" data-testid="error-message">
                <p className="text-[#FF3B30] text-sm">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="register-name-input"
                  className="w-full pl-10 pr-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] focus:border-[#007AFF] transition-colors"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                Email Address
              </label>
              <div className="relative">
                <EnvelopeSimple className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="register-email-input"
                  className="w-full pl-10 pr-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] focus:border-[#007AFF] transition-colors"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="register-password-input"
                  className="w-full pl-10 pr-4 py-3 bg-[#050505] border border-[#27272A] rounded-sm text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] focus:border-[#007AFF] transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="register-submit-button"
              className="w-full py-3 bg-[#007AFF] text-white font-semibold rounded-sm hover:bg-[#3395FF] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-[#A1A1AA]">
            Already have an account?{' '}
            <Link to="/login" data-testid="login-link" className="text-[#007AFF] hover:text-[#3395FF] font-medium transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;