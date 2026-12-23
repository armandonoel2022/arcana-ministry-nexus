import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { DirectoryMember } from '@/lib/memberDirectory';

/** Members with photo, role, group and today's leave status, read from the members records. */
export function useMemberDirectory() {
  const query = useQuery({
    queryKey: ['member-directory'],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<DirectoryMember[]> => {
      const { data, error } = await (supabase.rpc as unknown as (
        fn: string,
      ) => Promise<{ data: DirectoryMember[] | null; error: unknown }>).call(supabase, 'get_member_directory_with_roles');
      if (error) throw error;
      return data ?? [];
    },
  });

  const members = query.data;
  const byId = useMemo(() => new Map((members ?? []).map((m) => [m.id, m])), [members]);

  return { members: members ?? [], byId, isLoading: query.isLoading, isError: query.isError };
}
