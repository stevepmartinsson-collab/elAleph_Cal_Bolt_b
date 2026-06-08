import { useState, useEffect } from 'react';
import { supabase, Room, BlockedDate } from '../../lib/supabase';
import { Trash2, Plus } from 'lucide-react';

export const BlockedDatesManagement = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [blocked, setBlocked] = useState<(BlockedDate & { room?: Room })[]>([]);
  const [loading, setLoading] = useState(true);
  const [newBlock, setNewBlock] = useState({
    room_id: '',
    block_start_date: '',
    block_end_date: '',
    reason: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: roomsData } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at');
      setRooms(roomsData || []);

      const { data: blockedData } = await supabase.from('blocked_dates').select('id, room_id, block_start_date, block_end_date, reason, created_at');
      if (blockedData) {
        const withRooms = blockedData.map((b) => ({
          ...b,
          room: roomsData?.find((r) => r.id === b.room_id),
        }));
        setBlocked(withRooms);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlock.room_id || !newBlock.block_start_date || !newBlock.block_end_date) return;

    try {
      await supabase.from('blocked_dates').insert({
        room_id: newBlock.room_id,
        block_start_date: newBlock.block_start_date,
        block_end_date: newBlock.block_end_date,
        reason: newBlock.reason || null,
      });
      setNewBlock({ room_id: '', block_start_date: '', block_end_date: '', reason: '' });
      loadData();
    } catch (error) {
      console.error('Error adding blocked dates:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('blocked_dates').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting blocked dates:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-[#221E1A] mb-4">Block Dates</h3>
      <form onSubmit={handleAddBlock} className="space-y-4 mb-6">
        <div className="grid grid-cols-5 gap-4">
          <select
            value={newBlock.room_id}
            onChange={(e) => setNewBlock({ ...newBlock, room_id: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Room</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={newBlock.block_start_date}
            onChange={(e) => setNewBlock({ ...newBlock, block_start_date: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="date"
            value={newBlock.block_end_date}
            onChange={(e) => setNewBlock({ ...newBlock, block_end_date: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            value={newBlock.reason}
            onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="Reason (optional)"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-[#C8852A] hover:bg-[#a86a1f] text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {blocked.map((b) => (
          <div key={b.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="font-medium text-[#221E1A]">{b.room?.name}</p>
              <p className="text-gray-600">
                {new Date(b.block_start_date).toLocaleDateString()} to{' '}
                {new Date(b.block_end_date).toLocaleDateString()}
              </p>
              {b.reason && <p className="text-gray-500 text-sm">Reason: {b.reason}</p>}
            </div>
            <button onClick={() => handleDelete(b.id)} className="text-red-600 hover:text-red-800">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
