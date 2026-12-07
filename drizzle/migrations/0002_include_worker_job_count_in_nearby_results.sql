DROP FUNCTION public.search_nearby_workers(DOUBLE PRECISION, DOUBLE PRECISION, TEXT, INTEGER);

CREATE FUNCTION public.search_nearby_workers(
  customer_latitude DOUBLE PRECISION,
  customer_longitude DOUBLE PRECISION,
  service_category TEXT,
  radius_meters INTEGER
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  profession TEXT,
  skills TEXT[],
  experience_years INTEGER,
  rating NUMERIC,
  reviews_count INTEGER,
  jobs_completed INTEGER,
  hourly_rate NUMERIC,
  is_available BOOLEAN,
  is_verified BOOLEAN,
  location TEXT,
  working_hours TEXT,
  created_at TIMESTAMPTZ,
  distance_meters DOUBLE PRECISION
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
  customer_point extensions.geography;
  category_filter TEXT := NULLIF(pg_catalog.btrim(service_category), '');
BEGIN
  IF NOT (
    public.has_role((SELECT auth.uid()), 'customer'::public.app_role)
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  ) THEN
    RAISE EXCEPTION 'Customer access is required' USING ERRCODE = '42501';
  END IF;

  IF customer_latitude IS NULL OR customer_latitude < -90 OR customer_latitude > 90
    OR customer_longitude IS NULL OR customer_longitude < -180 OR customer_longitude > 180 THEN
    RAISE EXCEPTION 'Invalid customer coordinates' USING ERRCODE = '22023';
  END IF;
  IF radius_meters IS NULL OR radius_meters NOT IN (2000, 5000, 10000, 20000) THEN
    RAISE EXCEPTION 'Radius must be 2000, 5000, 10000, or 20000 meters' USING ERRCODE = '22023';
  END IF;
  IF pg_catalog.length(category_filter) > 100 THEN
    RAISE EXCEPTION 'Service category is too long' USING ERRCODE = '22023';
  END IF;

  customer_point := extensions.ST_SetSRID(
    extensions.ST_MakePoint(customer_longitude, customer_latitude),
    4326
  )::extensions.geography;

  RETURN QUERY
  SELECT
    wp.id,
    wp.user_id,
    COALESCE(NULLIF(pg_catalog.btrim(p.full_name), ''), 'SkillLink Professional'),
    p.avatar_url,
    p.phone,
    COALESCE(NULLIF(pg_catalog.btrim(wp.profession), ''), NULLIF(pg_catalog.btrim(wp.headline), ''), 'Service Professional'),
    wp.skills,
    wp.experience_years,
    wp.rating,
    wp.reviews_count,
    wp.jobs_completed,
    wp.hourly_rate,
    wl.is_available,
    wp.is_verified,
    COALESCE(p.location, wp.service_area),
    wp.working_hours,
    wp.created_at,
    extensions.ST_Distance(wl.location, customer_point)
  FROM public.worker_locations AS wl
  JOIN public.worker_profiles AS wp ON wp.id = wl.worker_id
  LEFT JOIN public.profiles AS p ON p.id = wp.user_id
  WHERE wl.is_online
    AND wl.is_available
    AND wp.is_available
    AND wl.updated_at >= pg_catalog.now() - INTERVAL '3 minutes'
    AND extensions.ST_DWithin(wl.location, customer_point, radius_meters::DOUBLE PRECISION)
    AND (
      category_filter IS NULL
      OR wp.profession ILIKE '%' || category_filter || '%'
      OR wp.headline ILIKE '%' || category_filter || '%'
      OR EXISTS (
        SELECT 1 FROM pg_catalog.unnest(wp.skills) AS worker_skill(skill)
        WHERE worker_skill.skill ILIKE '%' || category_filter || '%'
      )
      OR EXISTS (
        SELECT 1 FROM public.services AS s
        WHERE s.worker_id = wp.id AND s.is_active AND s.title ILIKE '%' || category_filter || '%'
      )
      OR EXISTS (
        SELECT 1
        FROM public.worker_skills AS ws
        JOIN public.skills AS sk ON sk.id = ws.skill_id
        WHERE ws.worker_id = wp.id
          AND (sk.name ILIKE '%' || category_filter || '%' OR sk.category ILIKE '%' || category_filter || '%')
      )
    )
  ORDER BY extensions.ST_Distance(wl.location, customer_point), wp.rating DESC;
END;
$$;
GRANT EXECUTE ON FUNCTION public.search_nearby_workers(DOUBLE PRECISION, DOUBLE PRECISION, TEXT, INTEGER) TO authenticated, service_role;