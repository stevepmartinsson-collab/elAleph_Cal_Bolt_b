import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { supabase, Room, PricingRule } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getDaysBetween } from '../lib/calendar';

export const BookingRequestModal = ({
  day,
  roomId,
  onClose,
}: {
  day: string;
  roomId: string;
  onClose: () => void;
}) => {
  const { user } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [pricing, setPricing] = useState<PricingRule | null>(null);
  const [checkInDate, setCheckInDate] = useState(day);
  const [checkOutDate, setCheckOutDate] = useState(day);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: roomData } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at').eq('id', roomId).maybeSingle();
        setRoom(roomData);

        const { data: pricingData } = await supabase
          .from('pricing_rules')
          .select('id, room_id, nightly_rate, updated_at')
          .eq('room_id', roomId)
          .maybeSingle();
        setPricing(pricingData);
      } catch (error) {
        console.error('Error loading room data:', error);
      }
    };

    loadData();
  }, [roomId]);

  useEffect(() => {
    if (checkInDate && checkOutDate && pricing) {
      const nights = getDaysBetween(checkInDate, checkOutDate);
      setTotalPrice(nights * Number(pricing.nightly_rate));
    }
  }, [checkInDate, checkOutDate, pricing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!checkInDate || !checkOutDate) {
      setError('Please select both check-in and check-out dates');
      setLoading(false);
      return;
    }

    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setError('Check-out date must be after check-in date');
      setLoading(false);
      return;
    }

    if (!user) {
      setError('You must be logged in to make a booking request');
      setLoading(false);
      return;
    }

    try {
      const { error: insertError } = await supabase.from('bookings').insert({
        room_id: roomId,
        guest_id: user.id,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        status: 'requested',
        guest_message: message || null,
      });

      if (insertError) throw insertError;

      setLoading(false);
      onClose();
      window.location.reload();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Error creating booking request');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-[#221E1A]">Request Booking</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {room && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-700">{room.name}</p>
              <p className="text-sm text-gray-600">{room.bed_config}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Check-in Date</label>
            <input
              type="date"
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Check-out Date</label>
            <input
              type="date"
              value={checkOutDate}
              onChange={(e) => setCheckOutDate(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message (Optional)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C8852A] focus:border-transparent"
              rows={3}
              placeholder="Any special requests..."
            />
          </div>

          {pricing && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                {getDaysBetween(checkInDate, checkOutDate)} nights × ${pricing.nightly_rate}
              </p>
              <p className="text-lg font-bold text-[#663D22]">Total: ${totalPrice.toFixed(2)}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#663D22] hover:bg-[#4d2d18] disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition"
          >
            {loading ? 'Submitting...' : 'Submit Booking Request'}
          </button>
        </form>
      </div>
    </div>
  );
};
