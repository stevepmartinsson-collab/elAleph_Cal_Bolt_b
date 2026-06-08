import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Room = {
  id: string;
  name: string;
  bed_config: string;
  max_guests: number;
  created_at: string;
};

export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  profile_completed: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type Booking = {
  id: string;
  room_id: string;
  guest_id: string;
  check_in_date: string;
  check_out_date: string;
  status: 'available' | 'requested' | 'booked';
  guest_message: string | null;
  created_at: string;
  updated_at: string;
};

export type BlockedDate = {
  id: string;
  room_id: string;
  block_start_date: string;
  block_end_date: string;
  reason: string | null;
  created_at: string;
};

export type PricingRule = {
  id: string;
  room_id: string;
  nightly_rate: number;
  updated_at: string;
};

export type SeasonalPricing = {
  id: string;
  room_id: string;
  season_start_date: string;
  season_end_date: string;
  nightly_rate: number;
  created_at: string;
};

export type MinimumStayRule = {
  id: string;
  room_id: string;
  month: number | null;
  min_nights: number;
  created_at: string;
};
