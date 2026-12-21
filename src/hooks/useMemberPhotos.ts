import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { MemberPhotoRow, resolveMemberPhoto } from '@/lib/memberPhotos';

/** Returns a lookup for the photo saved on each member's record. */
export function useMemberPhotos() {
  const { data } = useQuery({
    queryKey: ['member-photos'],
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<MemberPhotoRow[]> => {
      const { data, error } = await supabase.from('members').select('id, nombres, apellidos, photo_url');
      if (error) throw error;
      return data ?? [];
    },
  });

  return useCallback(
    (id: string | null | undefined, name: string | null | undefined, fallback?: string | null) =>
      resolveMemberPhoto(data ?? [], id, name, fallback),
    [data],
  );
}
