import { useCallback } from 'react';
import { resolveMemberPhoto } from '@/lib/memberPhotos';
import { useMemberDirectory } from '@/hooks/useMemberDirectory';

/** Returns a lookup for the photo saved on each member's record. */
export function useMemberPhotos() {
  const { members } = useMemberDirectory();

  return useCallback(
    (id: string | null | undefined, name: string | null | undefined, fallback?: string | null) =>
      resolveMemberPhoto(members, id, name, fallback),
    [members],
  );
}
