
import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Search, List, Music, Hash, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import SongListItem from './SongListItem';
import SongLyrics from './SongLyrics';
import SongPagination from './SongPagination';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from '@/hooks/use-toast';
import { canManageSongs } from '@/lib/songs';
import { useSongHistory } from '@/hooks/useSongHistory';
import { sameDirectorName } from '@/lib/directorName';
import { songUsage, songPreview } from '@/lib/songHistory';
import SongHistoryPreview from './SongHistoryPreview';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Song {
  id: string;
  title: string;
  artist?: string;
  genre?: string;
  difficulty_level?: number;
  tempo?: string;
  key_signature?: string;
  tags?: string[];
  created_at: string;
  usage_count?: number;
  last_used_date?: string;
  cover_image_url?: string;
}

const ITEMS_PER_PAGE = 12;

interface SongCatalogProps {
  category?: string;
  initialSearch?: string;
  onSongDeleted?: () => void;
}

const SongCatalog: React.FC<SongCatalogProps> = ({ category = 'general', initialSearch = '', onSongDeleted }) => {
  const { userProfile } = useAuth();
  const queryClient = useQueryClient();
  const { isAdmin: hasAdminRole } = usePermissions();
  const isAdmin = hasAdminRole || userProfile?.role === 'administrator';
  const applyCategoryScope = (query: any) => {
    if (category === 'general') {
      // Excluir villancicos, ADN e himnario del repertorio general
      return query
        .not('genre', 'eq', 'Villancico')
        .not('category', 'eq', 'Navidad')
        .not('category', 'eq', 'villancicos')
        .not('category', 'eq', 'adn')
        .not('category', 'eq', 'himnario')
        .not('artist', 'ilike', '%Ministerio ADN%');
    }
    if (category === 'villancicos') return query.or('category.eq.Navidad,category.eq.villancicos,genre.eq.Villancico');
    if (category === 'adn') return query.or('category.eq.adn,artist.ilike.%Ministerio ADN%');
    return query.eq('category', category);
  };

  
  const history = useSongHistory(userProfile?.id);
  const [serviceId, setServiceId] = useState('auto');
  const [statsOpen, setStatsOpen] = useState(false);
  const now = new Date().toISOString();
  const historyData = history.data;
  const target = serviceId === 'auto'
    ? historyData?.services.find(s => s.service_date > now && sameDirectorName(s.leader, userProfile?.full_name || ''))
    : historyData?.services.find(s => s.id === serviceId);
  const usage = songUsage(historyData?.services || [], [...(historyData?.programmed || []), ...(historyData?.selections || [])], now);
  const getHistory = (songId: string) => ({
    usage: usage.get(songId), loading: history.isLoading, error: history.isError,
    preview: target && historyData ? songPreview(songId, userProfile?.id || '', userProfile?.full_name || '', target, historyData.services, historyData.selections) : undefined,
  });
  const { data: statTitles, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['song-statistics-titles', category], enabled: statsOpen,
    queryFn: async () => {
      const rows: { id: string; title: string }[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await applyCategoryScope(supabase.from('songs').select('id,title').eq('is_active', true)).order('id').range(offset, offset + 499);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 500) return rows;
      }
    },
  });
  const ranking = (statTitles || []).map(song => ({ ...song, usage: usage.get(song.id) })).filter(s => s.usage?.count).sort((a,b) => b.usage.count - a.usage.count || a.title.localeCompare(b.title));
  const [memberView, setMemberView] = useState(false);
  const canManage = canManageSongs(isAdmin, memberView);
  const getDefaultViewMode = () => {
    if (category === 'himnario') return 'numbers' as const;
    return 'list' as const;
  };
  const [viewMode, setViewMode] = useState<'list' | 'numbers'>(getDefaultViewMode());
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [genreFilter, setGenreFilter] = useState<'all' | 'adoracion' | 'alabanza'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('title');

  // Actualizar el término de búsqueda cuando cambie initialSearch
  useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  // Fetch songs with filters and pagination
  const showPagination = viewMode !== 'numbers';

  const { data: songsData, isLoading, error } = useQuery({
    queryKey: ['songs', category, searchTerm, genreFilter, sortBy, currentPage, viewMode],
    queryFn: async () => {
      let query = supabase
        .from('songs')
        .select('*', { count: 'exact' })
        .eq('is_active', true);

      query = applyCategoryScope(query);

      // Search by title, artist or exact key
      const term = searchTerm.replace(/[,()%*\\]/g, ' ').trim();
      if (term) {
        query = query.or(`title.ilike.%${term}%,artist.ilike.%${term}%,key_signature.ilike.${term}`);
      }

      // "Worship" is how most adoration songs are stored
      if (genreFilter === 'adoracion') {
        query = query.or('genre.ilike.Adoración,genre.ilike.Worship');
      } else if (genreFilter === 'alabanza') {
        query = query.ilike('genre', 'Alabanza');
      }

      // Apply sorting
      switch (sortBy) {
        case 'title':
          query = query.order('title', { ascending: true });
          break;
        case 'key':
          query = query.order('key_signature', { ascending: true, nullsFirst: false }).order('title', { ascending: true });
          break;
        case 'recent':
          query = query.order('created_at', { ascending: false });
          break;
        default:
          query = query.order('title', { ascending: true });
      }

      // Only paginate for grid/list views, not numbers
      if (viewMode !== 'numbers') {
        const from = (currentPage - 1) * ITEMS_PER_PAGE;
        const to = from + ITEMS_PER_PAGE - 1;
        query = query.range(from, to);
      }

      const { data, error, count } = await query;
      if (error) throw error;

      return { songs: data || [], total: count || 0 };
    },
  });

  const songs = songsData?.songs || [];
  const totalSongs = songsData?.total || 0;
  const totalPages = Math.ceil(totalSongs / ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSearchTerm('');
    setGenreFilter('all');
    setSortBy('title');
    setCurrentPage(1);
  };

  const handleDeleteSong = async (song: Song) => {
    if (!canManage) return;
    if (!confirm(`¿Eliminar "${song.title}" permanentemente?`)) return;
    const { error: delErr } = await supabase.from('songs').delete().eq('id', song.id);
    if (delErr) {
      // Fallback: soft delete
      const { error: softErr } = await supabase.from('songs').update({ is_active: false }).eq('id', song.id);
      if (softErr) {
        toast({ title: 'Error', description: softErr.message, variant: 'destructive' });
        return;
      }
    }
    toast({ title: 'Canción eliminada', description: song.title });
    queryClient.invalidateQueries({ queryKey: ['songs'] });
    onSongDeleted?.();
  };

  const handleExportCSV = async () => {
    toast({ title: 'Exportando...', description: 'Preparando CSV del repertorio' });
    let exportQuery = supabase
      .from('songs')
      .select('*')
      .eq('is_active', true)
      .order('title');

    exportQuery = applyCategoryScope(exportQuery);

    const { data, error: expErr } = await exportQuery;
    if (expErr || !data) {
      toast({ title: 'Error', description: expErr?.message || 'Sin datos', variant: 'destructive' });
      return;
    }
    const EXCLUDED = new Set(['lyrics', 'chords', 'chord_chart', 'sheet_music', 'notes']);
    const cols = Object.keys(data[0] || { id: '', title: '' }).filter(c => !EXCLUDED.has(c));
    const escape = (v: any) => {
      if (v === null || v === undefined) return '';
      const s = Array.isArray(v) ? v.join('|') : typeof v === 'object' ? JSON.stringify(v) : String(v);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [cols.join(','), ...data.map(r => cols.map(c => escape((r as any)[c])).join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `repertorio_${category}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'CSV descargado', description: `${data.length} canciones exportadas` });
  };

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            <p>Error al cargar las canciones: {error.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasFilters = !!searchTerm || genreFilter !== 'all' || sortBy !== 'title';
  const chipClass = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition-colors ${
      active
        ? 'bg-primary text-primary-foreground border-primary'
        : 'bg-card text-foreground hover:bg-accent'
    }`;

  return (
    <section className="rounded-2xl border bg-card shadow-sm p-3 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold">Canciones</h2>
        {isAdmin ? (
          <label className="flex items-center gap-2 cursor-pointer">
            <Switch checked={memberView} onCheckedChange={setMemberView} aria-label="Vista de Miembro" />
            <span className="leading-tight">
              <span className="block text-sm font-medium">Vista de Miembro</span>
              <span className="block text-xs text-muted-foreground">
                {memberView ? '(Botones de edición ocultos)' : '(Edición disponible en el menú ⋮)'}
              </span>
            </span>
          </label>
        ) : (
          <span className="leading-tight text-right">
            <span className="block text-sm font-medium">Vista de Miembro</span>
            <span className="block text-xs text-muted-foreground">(Solo consulta)</span>
          </span>
        )}
      </div>

      <div className="rounded-xl border bg-muted/30 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-sm font-semibold">Semáforo de canciones · 2026</h3><p className="text-xs text-muted-foreground">Para {userProfile?.full_name || 'tu cuenta'} · cambia según el servicio, no según el total de usos.</p></div>
          <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => history.refetch()} disabled={history.isFetching}>Actualizar historial</Button><Button variant="outline" size="sm" onClick={() => setStatsOpen(true)}>Estadísticas 2026</Button></div>
        </div>
        <Select value={serviceId} onValueChange={setServiceId}>
          <SelectTrigger aria-label="Servicio para consultar el semáforo"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">Mi próximo servicio de 2026</SelectItem>
            {(historyData?.services || []).map(s => <SelectItem key={s.id} value={s.id}>{new Date(s.service_date).toLocaleString('es-DO', { timeZone: 'America/Santo_Domingo', dateStyle: 'short', timeStyle: 'short' })} · {s.title} · {s.leader}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">🟢 Sin repetición reciente · 🟡 Participación anterior u otro servicio ese día · 🔴 Dos o más participaciones consecutivas.</p>
        {!target && !history.isLoading && !history.isError && <p className="text-xs text-muted-foreground">Elige un servicio de 2026 para ver los colores. Sin contexto, el indicador queda gris.</p>}
        {history.isError && <div role="alert" className="text-sm text-destructive">No se pudo consultar el historial. <button type="button" className="underline" onClick={() => history.refetch()}>Reintentar historial</button></div>}
        <p className="text-xs text-muted-foreground">Vista previa orientativa: el botón + vuelve a verificar antes de agregar. Las estadísticas cuentan servicios pasados registrados; lo enviado solo como imagen en WhatsApp puede faltar.</p>
      </div>
      <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
        <DialogContent className="max-w-2xl max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>Estadísticas de canciones · 2026</DialogTitle><DialogDescription>Esta categoría: un uso por canción y servicio pasado, sin duplicar las dos fuentes. No incluye servicios futuros ni años anteriores.</DialogDescription></DialogHeader>
          {statsLoading || history.isLoading ? <p>Consultando estadísticas…</p> : statsError || history.isError ? <p role="alert">No se pudieron cargar las estadísticas.</p> : <>
            <p className="text-sm font-medium">{ranking.length} canciones utilizadas · {ranking.reduce((n,s) => n + s.usage.count, 0)} usos registrados</p>
            <div className="space-y-3">{ranking.map((s, index) => <div key={s.id} className="flex items-start justify-between gap-3 border-b pb-2"><span className="text-sm break-words">{index + 1}. {s.title}</span><span className="text-xs text-muted-foreground shrink-0 text-right">{s.usage.count} servicios<br />Última: {new Date(s.usage.lastDate).toLocaleDateString('es-DO', { timeZone: 'America/Santo_Domingo' })}</span></div>)}</div>
            {!ranking.length && <p>No hay usos registrados en 2026 para esta categoría.</p>}
          </>}
        </DialogContent>
      </Dialog>
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por título, artista o tono..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-10"
        />
      </div>

      {/* Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={genreFilter === 'adoracion'}
          className={chipClass(genreFilter === 'adoracion')}
          onClick={() => { setGenreFilter(genreFilter === 'adoracion' ? 'all' : 'adoracion'); setCurrentPage(1); }}
        >
          Adoración
        </button>
        <button
          type="button"
          aria-pressed={genreFilter === 'alabanza'}
          className={chipClass(genreFilter === 'alabanza')}
          onClick={() => { setGenreFilter(genreFilter === 'alabanza' ? 'all' : 'alabanza'); setCurrentPage(1); }}
        >
          Alabanza
        </button>
        <button
          type="button"
          aria-pressed={sortBy === 'key'}
          className={chipClass(sortBy === 'key')}
          onClick={() => { setSortBy(sortBy === 'key' ? 'title' : 'key'); setCurrentPage(1); }}
        >
          Por Tono
        </button>
        <button
          type="button"
          aria-pressed={sortBy === 'recent'}
          className={chipClass(sortBy === 'recent')}
          onClick={() => { setSortBy(sortBy === 'recent' ? 'title' : 'recent'); setCurrentPage(1); }}
        >
          Recientes
        </button>

        <div className="flex items-center gap-2 ml-auto">
          {category === 'himnario' && (
            <>
              <Button
                variant={viewMode === 'numbers' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('numbers')}
                title="Vista numérica"
              >
                <Hash className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                title="Vista de lista"
              >
                <List className="w-4 h-4" />
              </Button>
            </>
          )}
          {canManage && (
            <Button variant="outline" size="sm" onClick={handleExportCSV} title="Exportar todas las canciones a CSV">
              <Download className="w-4 h-4 mr-1" />
              Exportar CSV
            </Button>
          )}
          <span className="text-sm text-muted-foreground">
            Mostrando {totalSongs} canciones
          </span>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando canciones...</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && songs.length === 0 && (
        <div className="text-center py-12">
          <Music className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">No se encontraron canciones</h3>
          <p className="text-muted-foreground mb-4">
            {hasFilters
              ? 'Intenta ajustar la búsqueda o los filtros'
              : 'No hay canciones disponibles en el repertorio'}
          </p>
          {hasFilters && (
            <Button variant="outline" onClick={resetFilters}>
              Limpiar filtros
            </Button>
          )}
        </div>
      )}

      {/* Songs */}
      {!isLoading && songs.length > 0 && (
        <>
          {viewMode === 'numbers' ? (
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
              {songs.map((song) => {
                const numberMatch = song.title.match(/^(\d+)/);
                const displayNumber = numberMatch ? numberMatch[1] : song.title.substring(0, 3);
                return (
                  <SongLyrics
                    key={song.id}
                    songId={song.id}
                    canManage={canManage}
                    onDelete={canManage ? () => handleDeleteSong(song) : undefined}
                  >
                    <button
                      className="aspect-square rounded-lg bg-primary/10 hover:bg-primary/30 border border-primary/20 hover:border-primary/50 flex flex-col gap-1 items-center justify-center font-bold text-sm sm:text-base text-primary transition-all duration-200 hover:scale-105 hover:shadow-md"
                      title={song.title}
                    >
                      {displayNumber}
                      <SongHistoryPreview {...getHistory(song.id)} compact />
                    </button>
                  </SongLyrics>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {songs.map((song) => (
                <SongListItem
                  key={song.id}
                  song={song}
                  history={getHistory(song.id)}
                  canManage={canManage}
                  onDelete={canManage ? () => handleDeleteSong(song) : undefined}
                />
              ))}
            </div>
          )}

          {showPagination && totalPages > 1 && (
            <SongPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </section>
  );
};

export default SongCatalog;
