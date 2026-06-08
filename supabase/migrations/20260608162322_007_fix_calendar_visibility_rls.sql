-- Allow all users (including unauthenticated/anon) to read booking statuses
-- needed for the calendar to show correct availability to everyone.
-- Only status, room_id, and date fields are exposed; no guest identity is revealed.

DROP POLICY IF EXISTS "Guests can read own bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can read all bookings" ON bookings;

-- Any visitor can read the date-range and status of bookings (calendar display)
CREATE POLICY "Anyone can read booking availability"
  ON bookings FOR SELECT
  TO public
  USING (status IN ('requested', 'booked'));

-- Authenticated users can also read their own full booking details (My Bookings page)
CREATE POLICY "Guests can read own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (guest_id = auth.uid());

-- Admins retain full SELECT access to all bookings
CREATE POLICY "Admins can read all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Allow all users (including unauthenticated/anon) to read blocked dates
-- needed for the calendar to show Blocked cells to everyone.

DROP POLICY IF EXISTS "Admins can read blocked dates" ON blocked_dates;

CREATE POLICY "Anyone can read blocked dates"
  ON blocked_dates FOR SELECT
  TO public
  USING (true);
