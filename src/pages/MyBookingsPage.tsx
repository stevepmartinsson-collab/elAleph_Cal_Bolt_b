import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Booking, Room } from '../lib/supabase';
import { AlertCircle, X } from 'lucide-react';

export const MyBookingsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<(Booking & { room?: Room })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookings = async () => {
      if (!user) return;

      try {
        const { data } = await supabase
          .from('bookings')
          .select('id, room_id, guest_id, check_in_date, check_out_date, status, guest_message, created_at, updated_at')
          .eq('guest_id', user.id)
          .order('check_in_date', { ascending: false });

        if (data) {
          const bookingsWithRooms = await Promise.all(
            data.map(async (booking) => {
              const { data: room } = await supabase
                .from('rooms')
                .select('id, name, bed_config, max_guests, created_at')
                .eq('id', booking.room_id)
                .maybeSingle();
              return { ...booking, room };
            })
          );
          setBookings(bookingsWithRooms);
        }
      } catch (error) {
        console.error('Error loading bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [user]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'requested':
        return <span className="bg-[#C8852A] text-white px-3 py-1 rounded-full text-sm font-medium">Pending</span>;
      case 'booked':
        return <span className="bg-[#663D22] text-white px-3 py-1 rounded-full text-sm font-medium">Confirmed</span>;
      default:
        return <span className="bg-gray-300 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F7F4]">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center text-gray-500">Loading bookings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-[#221E1A]">My Bookings</h1>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg shadow-sm transition"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">You haven't made any booking requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-[#221E1A] mb-2">{booking.room?.name}</h3>
                    <p className="text-gray-600">
                      {new Date(booking.check_in_date).toLocaleDateString()} to{' '}
                      {new Date(booking.check_out_date).toLocaleDateString()}
                    </p>
                    {booking.guest_message && (
                      <p className="text-gray-500 text-sm mt-2">Message: {booking.guest_message}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div>{getStatusBadge(booking.status)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
