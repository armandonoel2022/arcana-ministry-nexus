import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HistoryEntry, HistoryService } from '@/lib/songHistory';

export function useSongHistory(userId?: string) {
  return useQuery({
    queryKey: ['song-history-2026', userId], enabled: !!userId, staleTime: 30_000,
    queryFn: async () => {
      const { data: services, error } = await supabase.from('services').select('id, service_date, title, leader')
        .gte('service_date', '2026-01-01T04:00:00Z').lt('service_date', '2027-01-01T04:00:00Z').order('service_date');
      if (error) throw error;
      const read = async (table: 'service_songs' | 'song_selections'): Promise<HistoryEntry[]> => {
        const rows: HistoryEntry[] = [];
        for (let offset = 0; ; offset += 500) {
          const { data, error } = await supabase.from(table)
            .select(table === 'song_selections' ? 'id,service_id,song_id,selected_by,services!inner(service_date)' : 'id,service_id,song_id,services!inner(service_date)')
            .gte('services.service_date', '2026-01-01T04:00:00Z').lt('services.service_date', '2027-01-01T04:00:00Z').order('id').range(offset, offset + 499);
          if (error) throw error;
          const page = data as unknown as HistoryEntry[];
          rows.push(...page);
          if (page.length < 500) return rows;
        }
      };
      const [programmed, selections] = await Promise.all([read('service_songs'), read('song_selections')]);
      return { services: services as HistoryService[], programmed, selections };
    },
  });
}
