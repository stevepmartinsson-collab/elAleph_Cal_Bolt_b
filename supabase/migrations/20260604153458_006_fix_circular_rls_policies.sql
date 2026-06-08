/*
  # Fix Circular RLS Policy on Profiles Table

  1. Problem
    - The "Admins can read all profiles" SELECT policy on `profiles` references
      the `profiles` table itself in a subquery, creating a circular dependency
    - This causes PostgREST to return 500 Internal Server Error when evaluating
      RLS policies for any profile operation
    - Similar circular references exist in bookings, blocked_dates, and other tables

  2. Solution
    - Replace the self-referencing subquery with `auth.jwt()->>'is_admin'` check
    - Store `is_admin` in the user's `raw_app_meta_data` (set via admin API or trigger)
    - Alternatively, use a helper function that avoids circular references
    - Use `auth.jwt() ->> 'role'` combined with a custom claim approach

  3. Approach
    - Use a SECURITY DEFINER helper function that checks if the current user is admin
    - This function queries profiles from a definer context (bypassing RLS)
    - All admin policies are updated to use this helper instead of self-joins

  4. Security
    - The helper function is SECURITY DEFINER but only returns a boolean
    - It only checks admin status, doesn't expose any data
    - RLS policies still enforce access control
*/

-- Create a helper function to check if the current user is an admin
-- SECURITY DEFINER bypasses RLS, avoiding the circular reference
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
  );
END;
$$;

-- Fix profiles: Replace circular admin SELECT policy
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Fix bookings: Replace circular admin policies
DROP POLICY IF EXISTS "Admins can read all bookings" ON bookings;
CREATE POLICY "Admins can read all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all bookings" ON bookings;
CREATE POLICY "Admins can update booking status"
  ON bookings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete bookings" ON bookings;
CREATE POLICY "Admins can delete bookings"
  ON bookings FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Fix blocked_dates: Replace circular admin policy
DROP POLICY IF EXISTS "Admins can manage blocked dates" ON blocked_dates;
CREATE POLICY "Admins can read blocked dates"
  ON blocked_dates FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert blocked dates"
  ON blocked_dates FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update blocked dates"
  ON blocked_dates FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete blocked dates"
  ON blocked_dates FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Fix pricing_rules: Replace circular admin policy
DROP POLICY IF EXISTS "Admins can manage pricing rules" ON pricing_rules;
CREATE POLICY "Admins can insert pricing rules"
  ON pricing_rules FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update pricing rules"
  ON pricing_rules FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete pricing rules"
  ON pricing_rules FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Fix seasonal_pricing: Replace circular admin policy
DROP POLICY IF EXISTS "Admins can manage seasonal pricing" ON seasonal_pricing;
CREATE POLICY "Admins can insert seasonal pricing"
  ON seasonal_pricing FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update seasonal pricing"
  ON seasonal_pricing FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete seasonal pricing"
  ON seasonal_pricing FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Fix minimum_stay_rules: Replace circular admin policy
DROP POLICY IF EXISTS "Admins can manage minimum stay rules" ON minimum_stay_rules;
CREATE POLICY "Admins can insert minimum stay rules"
  ON minimum_stay_rules FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update minimum stay rules"
  ON minimum_stay_rules FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete minimum stay rules"
  ON minimum_stay_rules FOR DELETE
  TO authenticated
  USING (public.is_admin());
