import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle } from 'lucide-react';

export const ProfileCompletionPage = () => {
  const [formData, setFormData] = useState({ full_name: '', phone: '', country: '', city: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { profile, updateProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile?.profile_completed) {
      navigate('/');
    }
  }, [profile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.full_name.trim() || !formData.phone.trim() || !formData.country.trim() || !formData.city.trim()) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    const { error: updateError } = await updateProfile({
      full_name: formData.full_name,
      phone: formData.phone,
      country: formData.country,
      city: formData.city,
      profile_completed: true,
    });

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F9F7F4] to-[#EDE9E3] p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-[#221E1A] mb-2">Complete Your Profile</h1>
          <p className="text-gray-600 mb-8">We need a few more details before you can start booking</p>

          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent disabled:bg-gray-100"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent disabled:bg-gray-100"
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent disabled:bg-gray-100"
                placeholder="United States"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent disabled:bg-gray-100"
                placeholder="New York"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#663D22] hover:bg-[#4d2d18] disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition mt-6"
            >
              {loading ? 'Saving...' : 'Complete Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
