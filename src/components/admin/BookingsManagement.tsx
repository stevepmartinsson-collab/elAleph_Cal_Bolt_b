import { useState, useEffect } from 'react';
import { supabase, Booking, Room } from '../../lib/supabase';
import { Check, X, Trash2, Plus } from 'lucide-react';

export const BookingsManagement = () => {
  const [bookings, setBookings] = useState<(Booking & { room?: Room; guest_email?: string })[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    room_id: '',
    check_in_date: '',
    check_out_date: '',
    guest_email: '',
  });

  useEffect(() => {
    loadBookings();
    loadRooms();
  }, []);

  const loadBookings = async () => {
    try {
      const { data } = await supabase.from('bookings').select('id, room_id, guest_id, check_in_date, check_out_date, status, guest_message, created_at, updated_at').order('check_in_date');

      if (data) {
        const bookingsWithDetails = await Promise.all(
          data.map(async (booking) => {
            const { data: room } = await supabase
              .from('rooms')
              .select('id, name, bed_config, max_guests, created_at')
              .eq('id', booking.room_id)
              .maybeSingle();
            const { data: user } = await supabase.auth.admin.getUserById(booking.guest_id);
            return { ...booking, room, guest_email: user?.user?.email };
          })
        );
        setBookings(bookingsWithDetails);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRooms = async () => {
    try {
      const { data } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at');
      setRooms(data || []);
    } catch (error) {
      console.error('Error loading rooms:', error);
    }
  };

  const handleApprove = async (bookingId: string) => {
    try {
      await supabase.from('bookings').update({ status: 'booked' }).eq('id', bookingId);
      loadBookings();
    } catch (error) {
      console.error('Error approving booking:', error);
    }
  };

  const handleReject = async (bookingId: string) => {
    try {
      await supabase.from('bookings').update({ status: 'available' }).eq('id', bookingId);
      loadBookings();
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const handleDelete = async (bookingId: string) => {
    if (confirm('Are you sure you want to delete this booking?')) {
      try {
        await supabase.from('bookings').delete().eq('id', bookingId);
        loadBookings();
      } catch (error) {
        console.error('Error deleting booking:', error);
      }
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.room_id || !formData.check_in_date || !formData.check_out_date || !formData.guest_email) {
      alert('All fields are required');
      return;
    }

    try {
      const { data: user } = await supabase.auth.admin.listUsers();
      const guest = user?.users.find((u) => u.email === formData.guest_email);

      if (!guest) {
        alert('User not found');
        return;
      }

      await supabase.from('bookings').insert({
        room_id: formData.room_id,
        guest_id: guest.id,
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date,
        status: 'booked',
      });

      setFormData({ room_id: '', check_in_date: '', check_out_date: '', guest_email: '' });
      setShowCreateForm(false);
      loadBookings();
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Error creating booking');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-2 bg-[#C8852A] hover:bg-[#a86a1f] text-white font-semibold py-2 px-4 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          Create Booking
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-bold text-[#221E1A] mb-4">Create Manual Booking</h3>
          <form onSubmit={handleCreateBooking} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room</label>
                <select
                  value={formData.room_id}
                  onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select a room</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Guest Email</label>
                <input
                  type="email"
                  value={formData.guest_email}
                  onChange={(e) => setFormData({ ...formData, guest_email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="guest@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
                <input
                  type="date"
                  value={formData.check_in_date}
                  onChange={(e) => setFormData({ ...formData, check_in_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
                <input
                  type="date"
                  value={formData.check_out_date}
                  onChange={(e) => setFormData({ ...formData, check_out_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-[#663D22] hover:bg-[#4d2d18] text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              Create Booking
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#663D22] text-white">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Room</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Guest</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Check-in</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Check-out</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{booking.room?.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{booking.guest_email}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(booking.check_in_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(booking.check_out_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'booked'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2 flex">
                    {booking.status === 'requested' && (
                      <>
                        <button
                          onClick={() => handleApprove(booking.id)}
                          className="text-green-600 hover:text-green-800"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReject(booking.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(booking.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
