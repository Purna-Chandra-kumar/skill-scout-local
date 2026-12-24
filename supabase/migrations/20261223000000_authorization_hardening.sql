-- Closes authorization gaps. Changes rules only; no existing rows are modified.

-- Sign-up metadata is user controlled: never let it grant the admin role.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, location, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'location',
    NEW.raw_user_meta_data->>'avatar_url'
  ) ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE WHEN NEW.raw_user_meta_data->>'role' = 'worker' THEN 'worker' ELSE 'customer' END::public.app_role
  )
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;

-- Customers may only cancel; price and parties are fixed once booked.
CREATE OR REPLACE FUNCTION public.guard_booking_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  IF NEW.customer_id <> OLD.customer_id OR NEW.worker_id <> OLD.worker_id OR NEW.price <> OLD.price THEN
    RAISE EXCEPTION 'Booking parties and price cannot be changed' USING ERRCODE = '42501';
  END IF;
  IF NEW.status <> OLD.status
     AND NEW.status <> 'cancelled'
     AND NOT EXISTS (SELECT 1 FROM public.worker_profiles w WHERE w.id = OLD.worker_id AND w.user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Only the assigned worker can change this status' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.guard_booking_update() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS bookings_guard_update ON public.bookings;
CREATE TRIGGER bookings_guard_update BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.guard_booking_update();

-- New bookings always start as pending.
DROP POLICY IF EXISTS bookings_insert_customer ON public.bookings;
CREATE POLICY bookings_insert_customer ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = customer_id AND status = 'pending');

-- Payments must match the customer's own completed booking.
DROP POLICY IF EXISTS payments_insert_own ON public.payments;
CREATE POLICY payments_insert_own ON public.payments FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = customer_id
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = payments.booking_id AND b.customer_id = auth.uid()
        AND b.status = 'completed' AND b.price = payments.amount
    )
  );

-- Reviews require a paid, completed booking with that worker.
DROP POLICY IF EXISTS reviews_manage_own ON public.reviews;
CREATE POLICY reviews_insert_own ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = customer_id
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.payments p ON p.booking_id = b.id AND p.status = 'paid'
      WHERE b.id = reviews.booking_id AND b.customer_id = auth.uid()
        AND b.worker_id = reviews.worker_id AND b.status = 'completed'
    )
  );
CREATE POLICY reviews_update_own ON public.reviews FOR UPDATE TO authenticated
  USING (auth.uid() = customer_id) WITH CHECK (auth.uid() = customer_id);
CREATE POLICY reviews_delete_own ON public.reviews FOR DELETE TO authenticated
  USING (auth.uid() = customer_id);

-- One review per booking (skipped if older duplicates already exist).
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.reviews WHERE booking_id IS NOT NULL GROUP BY booking_id HAVING count(*) > 1) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS reviews_one_per_booking ON public.reviews (booking_id);
  END IF;
END $$;

-- Chat only between the two sides of an accepted booking.
DROP POLICY IF EXISTS chat_send ON public.chat_messages;
CREATE POLICY chat_send ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.worker_profiles w ON w.id = b.worker_id
      WHERE b.status IN ('accepted', 'in_progress', 'completed')
        AND ((b.customer_id = sender_id AND w.user_id = receiver_id)
          OR (w.user_id = sender_id AND b.customer_id = receiver_id))
    )
  );
