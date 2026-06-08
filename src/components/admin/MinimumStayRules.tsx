import { useState, useEffect } from 'react';
import { supabase, Room, MinimumStayRule } from '../../lib/supabase';
import { Trash2, Plus } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MinimumStayRules = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [rules, setRules] = useState<(MinimumStayRule & { room?: Room })[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRule, setNewRule] = useState({
    room_id: '',
    month: '',
    min_nights: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: roomsData } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at');
      setRooms(roomsData || []);

      const { data: rulesData } = await supabase.from('minimum_stay_rules').select('id, room_id, month, min_nights, created_at');
      if (rulesData) {
        const withRooms = rulesData.map((r) => ({
          ...r,
          room: roomsData?.find((rm) => rm.id === r.room_id),
        }));
        setRules(withRooms);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.room_id || !newRule.min_nights) return;

    try {
      await supabase.from('minimum_stay_rules').insert({
        room_id: newRule.room_id,
        month: newRule.month ? Number(newRule.month) : null,
        min_nights: Number(newRule.min_nights),
      });
      setNewRule({ room_id: '', month: '', min_nights: '' });
      loadData();
    } catch (error) {
      console.error('Error adding rule:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('minimum_stay_rules').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting rule:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-bold text-[#221E1A] mb-4">Minimum Stay Rules</h3>
      <form onSubmit={handleAddRule} className="space-y-4 mb-6">
        <div className="grid grid-cols-4 gap-4">
          <select
            value={newRule.room_id}
            onChange={(e) => setNewRule({ ...newRule, room_id: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Room</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
          <select
            value={newRule.month}
            onChange={(e) => setNewRule({ ...newRule, month: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All months</option>
            {MONTHS.map((month, index) => (
              <option key={index} value={index + 1}>
                {month}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={newRule.min_nights}
            onChange={(e) => setNewRule({ ...newRule, min_nights: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="Min nights"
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
        {rules.map((rule) => (
          <div key={rule.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="font-medium text-[#221E1A]">{rule.room?.name}</p>
              <p className="text-gray-600">
                {rule.month ? MONTHS[rule.month - 1] : 'Year-round'} - {rule.min_nights} night minimum
              </p>
            </div>
            <button onClick={() => handleDelete(rule.id)} className="text-red-600 hover:text-red-800">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
