import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Calendar } from '../components/Calendar';
import { BookingRequestModal } from '../components/BookingRequestModal';

export const HomePage = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [selectedBooking, setSelectedBooking] = useState<{ day: string; roomId: string } | null>(null);

  const handleSelectDay = (day: string, roomId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!profile?.profile_completed) {
      navigate('/complete-profile');
      return;
    }
    setSelectedBooking({ day, roomId });
  };

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#221E1A] mb-2">El Aleph Calendar</h1>
          <p className="text-gray-600">Manage your reservations with ease</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Calendar onSelectDay={handleSelectDay} />
          </div>

          <div className="space-y-6">
            {user && profile?.profile_completed ? (
              <>
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-[#221E1A] mb-4">My Bookings</h2>
                  <button
                    onClick={() => navigate('/my-bookings')}
                    className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-2 px-4 rounded-lg transition"
                  >
                    View My Bookings
                  </button>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-[#221E1A] mb-4">Account</h2>
                  <button
                    onClick={() => navigate('/profile')}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition mb-2"
                  >
                    Edit Profile
                  </button>
                </div>
              </>
            ) : user ? (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <p className="text-gray-700 mb-4">Please complete your profile to start booking.</p>
                <button
                  onClick={() => navigate('/complete-profile')}
                  className="w-full bg-[#C8852A] hover:bg-[#a86a1f] text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  Complete Profile
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <p className="text-gray-700 mb-4">Sign in to start booking your stay.</p>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-2 px-4 rounded-lg transition mb-2"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="w-full bg-[#C8852A] hover:bg-[#a86a1f] text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  Register
                </button>
              </div>
            )}

            {profile?.is_admin && (
              <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-[#663D22]">
                <h2 className="text-xl font-bold text-[#221E1A] mb-4">Admin Panel</h2>
                <button
                  onClick={() => navigate('/admin')}
                  className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  Go to Admin Panel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedBooking && <BookingRequestModal {...selectedBooking} onClose={() => setSelectedBooking(null)} />}
    </div>
  );
};
