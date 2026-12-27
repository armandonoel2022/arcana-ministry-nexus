ALTER TABLE public.service_songs ALTER COLUMN song_order DROP DEFAULT;

CREATE OR REPLACE FUNCTION public.assign_service_song_order()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.song_order IS NULL OR EXISTS (
    SELECT 1 FROM public.service_songs
    WHERE service_id = NEW.service_id AND song_order = NEW.song_order
  ) THEN
    SELECT COALESCE(MAX(song_order), 0) + 1 INTO NEW.song_order
    FROM public.service_songs WHERE service_id = NEW.service_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_service_song_order ON public.service_songs;
CREATE TRIGGER assign_service_song_order
BEFORE INSERT ON public.service_songs
FOR EACH ROW EXECUTE FUNCTION public.assign_service_song_order();

WITH ranked AS (
  SELECT id, row_number() OVER (PARTITION BY service_id ORDER BY song_order NULLS LAST, created_at, id) AS rn
  FROM public.service_songs
  WHERE service_id IN (
    SELECT service_id FROM public.service_songs
    GROUP BY service_id
    HAVING count(*) <> count(DISTINCT song_order) OR bool_or(song_order IS NULL)
  )
)
UPDATE public.service_songs s SET song_order = r.rn
FROM ranked r WHERE s.id = r.id AND s.song_order IS DISTINCT FROM r.rn;