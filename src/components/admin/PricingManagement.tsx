import { useState, useEffect } from 'react';
import { supabase, Room, PricingRule, SeasonalPricing } from '../../lib/supabase';
import { Trash2, Plus } from 'lucide-react';

export const PricingManagement = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pricing, setPricing] = useState<(PricingRule & { room?: Room })[]>([]);
  const [seasonal, setSeasonal] = useState<(SeasonalPricing & { room?: Room })[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPricing, setNewPricing] = useState({ room_id: '', nightly_rate: '' });
  const [newSeasonal, setNewSeasonal] = useState({
    room_id: '',
    season_start_date: '',
    season_end_date: '',
    nightly_rate: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: roomsData } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at');
      setRooms(roomsData || []);

      const { data: pricingData } = await supabase.from('pricing_rules').select('id, room_id, nightly_rate, updated_at');
      if (pricingData) {
        const withRooms = await Promise.all(
          pricingData.map(async (p) => {
            const room = roomsData?.find((r) => r.id === p.room_id);
            return { ...p, room };
          })
        );
        setPricing(withRooms);
      }

      const { data: seasonalData } = await supabase.from('seasonal_pricing').select('id, room_id, season_start_date, season_end_date, nightly_rate, created_at');
      if (seasonalData) {
        const withRooms = await Promise.all(
          seasonalData.map(async (s) => {
            const room = roomsData?.find((r) => r.id === s.room_id);
            return { ...s, room };
          })
        );
        setSeasonal(withRooms);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPricing.room_id || !newPricing.nightly_rate) return;

    try {
      await supabase
        .from('pricing_rules')
        .upsert({ room_id: newPricing.room_id, nightly_rate: Number(newPricing.nightly_rate) });
      setNewPricing({ room_id: '', nightly_rate: '' });
      loadData();
    } catch (error) {
      console.error('Error adding pricing:', error);
    }
  };

  const handleDeletePricing = async (id: string) => {
    try {
      await supabase.from('pricing_rules').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting pricing:', error);
    }
  };

  const handleAddSeasonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeasonal.room_id || !newSeasonal.season_start_date || !newSeasonal.season_end_date || !newSeasonal.nightly_rate)
      return;

    try {
      await supabase.from('seasonal_pricing').insert({
        room_id: newSeasonal.room_id,
        season_start_date: newSeasonal.season_start_date,
        season_end_date: newSeasonal.season_end_date,
        nightly_rate: Number(newSeasonal.nightly_rate),
      });
      setNewSeasonal({
        room_id: '',
        season_start_date: '',
        season_end_date: '',
        nightly_rate: '',
      });
      loadData();
    } catch (error) {
      console.error('Error adding seasonal pricing:', error);
    }
  };

  const handleDeleteSeasonal = async (id: string) => {
    try {
      await supabase.from('seasonal_pricing').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting seasonal pricing:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-[#221E1A] mb-4">Base Nightly Rates</h3>
        <form onSubmit={handleAddPricing} className="space-y-4 mb-6">
          <div className="grid grid-cols-3 gap-4">
            <select
              value={newPricing.room_id}
              onChange={(e) => setNewPricing({ ...newPricing, room_id: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Select room</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              value={newPricing.nightly_rate}
              onChange={(e) => setNewPricing({ ...newPricing, nightly_rate: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="Nightly rate"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-[#C8852A] hover:bg-[#a86a1f] text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {pricing.map((p) => (
            <div key={p.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="font-medium text-[#221E1A]">{p.room?.name}</p>
                <p className="text-gray-600">${p.nightly_rate}/night</p>
              </div>
              <button
                onClick={() => handleDeletePricing(p.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-[#221E1A] mb-4">Seasonal Pricing</h3>
        <form onSubmit={handleAddSeasonal} className="space-y-4 mb-6">
          <div className="grid grid-cols-5 gap-4">
            <select
              value={newSeasonal.room_id}
              onChange={(e) => setNewSeasonal({ ...newSeasonal, room_id: e.target.value })}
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
              value={newSeasonal.season_start_date}
              onChange={(e) => setNewSeasonal({ ...newSeasonal, season_start_date: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="date"
              value={newSeasonal.season_end_date}
              onChange={(e) => setNewSeasonal({ ...newSeasonal, season_end_date: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="number"
              step="0.01"
              value={newSeasonal.nightly_rate}
              onChange={(e) => setNewSeasonal({ ...newSeasonal, nightly_rate: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="Rate"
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
          {seasonal.map((s) => (
            <div key={s.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="font-medium text-[#221E1A]">
                  {s.room?.name} - {new Date(s.season_start_date).toLocaleDateString()} to{' '}
                  {new Date(s.season_end_date).toLocaleDateString()}
                </p>
                <p className="text-gray-600">${s.nightly_rate}/night</p>
              </div>
              <button
                onClick={() => handleDeleteSeasonal(s.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
