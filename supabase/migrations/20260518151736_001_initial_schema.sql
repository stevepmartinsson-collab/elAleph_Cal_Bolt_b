/*
  # El Aleph Calendar - Initial Schema

  1. New Tables
    - `rooms`: Stores the two rooms with bed configurations
      - `id` (uuid, primary key)
      - `name` (text): Room 1 or Room 2
      - `bed_config` (text): Bed configuration description
      - `max_guests` (integer): Maximum number of guests
      - `created_at` (timestamp)

    - `profiles`: User profile information linked to auth.users
      - `id` (uuid, primary key, references auth.users.id)
      - `username` (text, unique)
      - `full_name` (text)
      - `email` (text)
      - `phone` (text)
      - `country` (text)
      - `city` (text)
      - `profile_completed` (boolean, default false)
      - `is_admin` (boolean, default false)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `bookings`: Property reservations
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms.id)
      - `guest_id` (uuid, references auth.users.id)
      - `check_in_date` (date)
      - `check_out_date` (date)
      - `status` (text): 'available', 'requested', or 'booked'
      - `guest_message` (text, nullable)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `blocked_dates`: Admin-managed date blocks
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms.id)
      - `block_start_date` (date)
      - `block_end_date` (date)
      - `reason` (text, nullable)
      - `created_at` (timestamp)

    - `pricing_rules`: Base nightly rates per room
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms.id)
      - `nightly_rate` (numeric)
      - `updated_at` (timestamp)

    - `seasonal_pricing`: Date-range pricing overrides
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms.id)
      - `season_start_date` (date)
      - `season_end_date` (date)
      - `nightly_rate` (numeric)
      - `created_at` (timestamp)

    - `minimum_stay_rules`: Minimum night requirements
      - `id` (uuid, primary key)
      - `room_id` (uuid, references rooms.id)
      - `month` (integer, nullable): Month number 1-12, null for year-round
      - `min_nights` (integer)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Profiles: Guests can read own profile, admins can read all
    - Bookings: Guests can read/create own bookings, admins see all
    - Blocked dates, pricing, rules: Admins only
    - Rooms: Public read access
*/

-- Create rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  bed_config text NOT NULL,
  max_guests integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text,
  email text NOT NULL,
  phone text,
  country text,
  city text,
  profile_completed boolean DEFAULT false,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  guest_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  check_in_date date NOT NULL,
  check_out_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('available', 'requested', 'booked')),
  guest_message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create blocked_dates table
CREATE TABLE IF NOT EXISTS blocked_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  block_start_date date NOT NULL,
  block_end_date date NOT NULL,
  reason text,
  created_at timestamptz DEFAULT now()
);

-- Create pricing_rules table
CREATE TABLE IF NOT EXISTS pricing_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nightly_rate numeric NOT NULL,
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_room_pricing UNIQUE(room_id)
);

-- Create seasonal_pricing table
CREATE TABLE IF NOT EXISTS seasonal_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  season_start_date date NOT NULL,
  season_end_date date NOT NULL,
  nightly_rate numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create minimum_stay_rules table
CREATE TABLE IF NOT EXISTS minimum_stay_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  month integer CHECK (month IS NULL OR (month >= 1 AND month <= 12)),
  min_nights integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasonal_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE minimum_stay_rules ENABLE ROW LEVEL SECURITY;

-- Rooms: Public read access
CREATE POLICY "Rooms are publicly readable"
  ON rooms
  FOR SELECT
  TO public
  USING (true);

-- Profiles: Users can read own profile, admins can read all
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Bookings: Guests can read/create own, admins see all
CREATE POLICY "Guests can read own bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (guest_id = auth.uid());

CREATE POLICY "Admins can read all bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Authenticated users can create booking requests"
  ON bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (guest_id = auth.uid() AND status = 'requested');

CREATE POLICY "Admins can manage all bookings"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Admins can delete bookings"
  ON bookings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Blocked dates: Admins only
CREATE POLICY "Admins can manage blocked dates"
  ON blocked_dates
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Pricing rules: Admins only for write, public for read
CREATE POLICY "Public can read pricing rules"
  ON pricing_rules
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage pricing rules"
  ON pricing_rules
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Seasonal pricing: Admins only for write, public for read
CREATE POLICY "Public can read seasonal pricing"
  ON seasonal_pricing
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage seasonal pricing"
  ON seasonal_pricing
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Minimum stay rules: Admins only for write, public for read
CREATE POLICY "Public can read minimum stay rules"
  ON minimum_stay_rules
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage minimum stay rules"
  ON minimum_stay_rules
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Insert the two rooms
INSERT INTO rooms (name, bed_config, max_guests)
VALUES
  ('Room 1', '2 single beds', 2),
  ('Room 2', '1 double bed', 2)
ON CONFLICT DO NOTHING;

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_bookings_room_id_dates ON bookings(room_id, check_in_date, check_out_date);
CREATE INDEX IF NOT EXISTS idx_bookings_guest_id ON bookings(guest_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_blocked_dates_room_id_dates ON blocked_dates(room_id, block_start_date, block_end_date);
CREATE INDEX IF NOT EXISTS idx_seasonal_pricing_room_id_dates ON seasonal_pricing(room_id, season_start_date, season_end_date);
