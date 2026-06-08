import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle, CheckCircle } from 'lucide-react';

export const RegisterPage = () => {
  const [stage, setStage] = useState<'register' | 'confirm'>('register');
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.username.trim()) {
      setError('Username is required');
      return;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const { error: signUpError } = await signUp(
      formData.email,
      formData.password,
      formData.username
    );

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    setStage('confirm');
  };

  if (stage === 'confirm') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F9F7F4] to-[#EDE9E3] p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-[#C8852A]" />
            </div>
            <h1 className="text-3xl font-bold text-[#221E1A] mb-4">Check Your Email</h1>
            <p className="text-gray-700 mb-6">
              We've sent a confirmation email to <strong>{formData.email}</strong>
            </p>
            <p className="text-gray-600 mb-8">
              Please check your email and spam folder to confirm your registration. After confirming, you'll be able to log in and complete your profile.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-3 rounded-lg transition"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F9F7F4] to-[#EDE9E3] p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-[#221E1A] mb-2">Join El Aleph</h1>
          <p className="text-gray-600 mb-8">Create your account to start booking</p>

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
                placeholder="Choose a username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
                placeholder="Confirm password"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-3 rounded-lg transition mt-6"
            >
              Create Account
            </button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-[#C8852A] hover:text-[#a86a1f] font-semibold">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
