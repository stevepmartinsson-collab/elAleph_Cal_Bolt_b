import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase, Room, Booking, BlockedDate } from '../lib/supabase';
import { getDaysInMonth, getFirstDayOfMonth, getMonthName, formatDate, dateToKey } from '../lib/calendar';

type BookingStatus = 'available' | 'requested' | 'booked' | 'blocked';

interface CalendarDay {
  day: number;
  roomStates: { [roomId: string]: BookingStatus };
}

export const Calendar = ({ onSelectDay }: { onSelectDay?: (day: string, roomId: string) => void }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [rooms, setRooms] = useState<Room[]>([]);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCalendarData = async () => {
      try {
        const { data: roomsData } = await supabase.from('rooms').select('id, name, bed_config, max_guests, created_at').order('name');
        setRooms(roomsData || []);

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(currentDate);

        const monthStart = new Date(year, month, 1);
        const monthEnd = new Date(year, month, daysInMonth);

        const { data: bookingsData } = await supabase
          .from('bookings')
          .select('id, room_id, guest_id, check_in_date, check_out_date, status, guest_message, created_at, updated_at')
          .in('status', ['requested', 'booked'])
          .gte('check_out_date', formatDate(monthStart))
          .lte('check_in_date', formatDate(monthEnd));

        const { data: blockedData } = await supabase
          .from('blocked_dates')
          .select('id, room_id, block_start_date, block_end_date, reason, created_at')
          .gte('block_end_date', formatDate(monthStart))
          .lte('block_start_date', formatDate(monthEnd));

        const roomsData2 = roomsData || [];
        const days: CalendarDay[] = [];

        for (let day = 1; day <= daysInMonth; day++) {
          const dayDate = new Date(year, month, day);
          const dayStr = formatDate(dayDate);
          const roomStates: { [roomId: string]: BookingStatus } = {};

          for (const room of roomsData2) {
            let status: BookingStatus = 'available';

            const isBlocked = blockedData?.some(
              (block) => block.room_id === room.id && dayStr >= block.block_start_date && dayStr <= block.block_end_date
            );

            if (isBlocked) {
              status = 'blocked';
            } else {
              const booking = bookingsData?.find(
                (b) => b.room_id === room.id && dayStr >= b.check_in_date && dayStr < b.check_out_date
              );
              if (booking) {
                status = booking.status as BookingStatus;
              }
            }

            roomStates[room.id] = status;
          }

          days.push({ day, roomStates });
        }

        setCalendarDays(days);
      } catch (error) {
        console.error('Error loading calendar:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCalendarData();
  }, [currentDate]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case 'booked':
        return 'bg-[#4db8ff]';
      case 'requested':
        return 'bg-[#fef3c6]';
      case 'blocked':
        return 'bg-gray-400';
      default:
        return 'bg-[#dcfce7]';
    }
  };

  const month = getMonthName(currentDate.getMonth());
  const year = currentDate.getFullYear();

  if (loading) {
    return <div className="flex justify-center items-center h-96 text-gray-500">Loading calendar...</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-[#663D22] to-[#7a4a2c] p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-white/10 rounded transition"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold">
            {month} {year}
          </h2>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-white/10 rounded transition"
            aria-label="Next month"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center font-semibold text-sm py-2">
              {day}
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 overflow-x-auto">
        <div className="min-w-full">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {Array.from({ length: getFirstDayOfMonth(currentDate) }).map((_, i) => (
              <div key={`empty-${i}`}></div>
            ))}

            {calendarDays.map((dayData) => (
              <div
                key={dayData.day}
                className="border border-gray-200 rounded-lg p-2 hover:shadow-md transition"
              >
                <div className="font-semibold text-gray-800 mb-2 text-sm">{dayData.day}</div>
                <div className="space-y-1">
                  {rooms.map((room) => {
                    const status = dayData.roomStates[room.id];
                    const year = currentDate.getFullYear();
                    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                    const day = String(dayData.day).padStart(2, '0');
                    const dayStr = `${year}-${month}-${day}`;

                    return (
                      <button
                        key={room.id}
                        onClick={() => {
                          if (status === 'available' && onSelectDay) {
                            onSelectDay(dayStr, room.id);
                          }
                        }}
                        disabled={status !== 'available'}
                        className={`w-full text-xs py-1 px-1 rounded font-medium transition ${getStatusColor(
                          status
                        )} ${status === 'available' ? 'cursor-pointer hover:shadow' : 'cursor-default'} ${
                          status === 'blocked' ? 'text-white' : 'text-gray-800'
                        }`}
                        title={room.name}
                      >
                        {room.name.split(' ')[1]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-[#dcfce7] border border-gray-200 rounded"></div>
                <span>Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-[#fef3c6] border border-gray-200 rounded"></div>
                <span>Requested</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-[#4db8ff] rounded"></div>
                <span>Booked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-400 rounded"></div>
                <span>Blocked</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
