import React, { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText, Music, Clock, Youtube, MonitorPlay, Mic, SlidersHorizontal,
  MoreVertical, Pencil, Trash2, Minus, Plus,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { openExternalUrl } from "@/utils/openExternal";
import YouTubePlayerModal from "./YouTubePlayerModal";
import TeleprompterView from "./TeleprompterView";
import LyricsHighlightEditor from "./LyricsHighlightEditor";
import EditSongDialog from "./EditSongDialog";
import { getLineStyle, parseFormat } from "./lyricsFormat";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";
import { resolveAssetUrl } from "@/utils/assetUrl";
import { formatTempo, transposeKey } from "@/lib/songs";
import { canViewTransition, runViewTransition } from "@/lib/viewTransition";

interface Song {
  id: string;
  title: string;
  artist?: string;
  genre?: string;
  difficulty_level?: number;
  tempo?: string;
  key_signature?: string;
  tags?: string[];
  lyrics?: string;
  chords?: string;
  director_notes?: string;
  youtube_link?: string;
  spotify_link?: string;
  sheet_music_url?: string;
  usage_count?: number;
  last_used_date?: string;
  cover_image_url?: string;
  bpm?: number | null;
  lyrics_format?: unknown;
}

interface SongLyricsProps {
  songId: string;
  children: React.ReactNode;
  /** What the list already knows about the song, shown while the full details load. */
  preview?: Partial<Song>;
  /** Whether edit actions are offered; defaults to the signed-in user's administrator role. */
  canManage?: boolean;
  onDelete?: () => void;
}

const FONT_SIZE_KEY = 'arcana_lyrics_font_size';
const MIN_FONT = 14;
const MAX_FONT = 30;

const readFontSize = () => {
  try {
    const saved = Number(localStorage.getItem(FONT_SIZE_KEY));
    if (saved >= MIN_FONT && saved <= MAX_FONT) return saved;
  } catch {
    // Storage unavailable: use the default size.
  }
  return 16;
};

const SongLyrics: React.FC<SongLyricsProps> = ({ songId, children, preview, canManage, onDelete }) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loadedSong, setSong] = useState<Song | null>(null);
  const song = loadedSong ?? (preview?.title ? ({ ...preview, id: songId } as Song) : null);
  const [viaTransition, setViaTransition] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [fontSize, setFontSize] = useState(readFontSize);
  const [semitones, setSemitones] = useState(0);
  const { isAdmin } = usePermissions();
  const manage = canManage ?? isAdmin;

  const hasLyrics = !!song?.lyrics && song.lyrics.trim() !== '' && song.lyrics.trim().toLowerCase() !== 'pendiente';

  const loadSongDetails = async () => {
    if (!open) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .eq('id', songId)
        .single();

      if (error) throw error;
      setSong(data);
    } catch (error) {
      console.error('Error loading song details:', error);
      toast.error('Error al cargar los detalles de la canción');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setSemitones(0);
    loadSongDetails();
  }, [open, songId]);

  // The photo and title of the card travel to their place in the details, and back when closing.
  const nameCardParts = (on: boolean) => {
    const card = triggerRef.current?.closest('[data-song-card]');
    if (!card) return;
    ([['[data-song-cover]', 'song-cover'], ['[data-song-title]', 'song-title']] as const).forEach(([selector, name]) => {
      const part = card.querySelector<HTMLElement>(selector);
      if (!part) return;
      if (on) part.style.setProperty('view-transition-name', name);
      else part.style.removeProperty('view-transition-name');
    });
  };

  const handleOpenChange = (next: boolean) => {
    if (!canViewTransition()) {
      setOpen(next);
      return;
    }
    if (next) nameCardParts(true);
    runViewTransition(
      () => {
        setViaTransition(true);
        setOpen(next);
      },
      {
        afterUpdate: () => {
          if (next) nameCardParts(false);
          else if (!document.querySelector('[data-song-detail]')) nameCardParts(true);
        },
        finished: () => nameCardParts(false),
      },
    );
  };

  const changeFontSize = (value: number) => {
    const next = Math.max(MIN_FONT, Math.min(MAX_FONT, value));
    setFontSize(next);
    try {
      localStorage.setItem(FONT_SIZE_KEY, String(next));
    } catch {
      // Storage unavailable: the size still applies to this view.
    }
  };

  const formatLyrics = (lyrics?: string) => {
    if (!lyrics) return null;
    const fmt = parseFormat(song?.lyrics_format);
    return lyrics.split('\n').map((line, index) => (
      <div key={index} className={line.trim() === '' ? 'h-[1em]' : ''}>
        {line.trim() === '' ? '\u00A0' : (
          <span style={getLineStyle(fmt.lines?.[String(index)])}>{line}</span>
        )}
      </div>
    ));
  };

  const tempo = song ? formatTempo(song.bpm, song.tempo) : null;
  const currentKey = song?.key_signature ? transposeKey(song.key_signature, semitones) : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild ref={triggerRef}>
        {children}
      </DialogTrigger>
      <DialogContent
        className={`max-w-2xl w-[calc(100vw-1.5rem)] max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden ${
          viaTransition ? 'data-[state=open]:!animate-none data-[state=closed]:!animate-none' : ''
        }`}
      >
        <DialogHeader className="px-4 sm:px-6 py-4 border-b text-left">
          <DialogTitle className="text-lg">Detalles de la Canción</DialogTitle>
        </DialogHeader>

        {isLoading && !song ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : song ? (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
              {/* Cabecera */}
              <div className="flex items-start gap-3 sm:gap-4">
                {song.cover_image_url ? (
                  <img
                    src={resolveAssetUrl(song.cover_image_url)}
                    alt=""
                    data-song-detail
                    style={{ viewTransitionName: 'song-cover' } as React.CSSProperties}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shadow-md flex-shrink-0"
                  />
                ) : (
                  <div
                    data-song-detail
                    style={{ viewTransitionName: 'song-cover' } as React.CSSProperties}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0"
                  >
                    <Music className="w-8 h-8 text-primary/50" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3
                    style={{ viewTransitionName: 'song-title' } as React.CSSProperties}
                    className="text-xl sm:text-3xl font-extrabold uppercase leading-tight break-words"
                  >
                    {song.title}
                  </h3>
                  {song.artist && (
                    <p className="text-sm sm:text-lg text-muted-foreground break-words mt-1">{song.artist}</p>
                  )}
                </div>
                {manage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 flex-shrink-0" aria-label="Más acciones">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      {onDelete && (
                        <DropdownMenuItem
                          onSelect={() => { setOpen(false); onDelete(); }}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Eliminar
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Metadatos */}
              {(currentKey || tempo || song.genre) && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border bg-muted/50 px-3 py-2 text-sm">
                  {currentKey && (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      Tono: <strong className="text-foreground">{currentKey}</strong>
                      {semitones !== 0 && <span className="text-xs">(original {song.key_signature})</span>}
                    </span>
                  )}
                  {tempo && (
                    <span className="text-muted-foreground">
                      Tempo: <strong className="text-foreground">{tempo}</strong>
                    </span>
                  )}
                  {song.genre && song.genre.trim() && (
                    <span className="text-muted-foreground">
                      Género: <strong className="text-foreground">{song.genre}</strong>
                    </span>
                  )}
                </div>
              )}

              {/* Acciones */}
              <div className="flex flex-wrap gap-2">
                {song.youtube_link && (
                  <YouTubePlayerModal
                    url={song.youtube_link}
                    songTitle={song.title}
                    trigger={
                      <Button className="rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        <Youtube className="w-4 h-4 mr-2" />
                        YouTube
                      </Button>
                    }
                  />
                )}
                {hasLyrics && (
                  <Button onClick={() => setShowTeleprompter(true)} className="rounded-lg">
                    <MonitorPlay className="w-4 h-4 mr-2" />
                    Teleprompter
                  </Button>
                )}
                {hasLyrics && manage && (
                  <Button variant="secondary" onClick={() => setShowEditor(true)} className="rounded-lg">
                    <Mic className="w-4 h-4 mr-2" />
                    Destacar Coros
                  </Button>
                )}
                {song.spotify_link && (
                  <Button variant="outline" onClick={() => openExternalUrl(song.spotify_link!)} className="rounded-lg">
                    <Music className="w-4 h-4 mr-2" />
                    Spotify
                  </Button>
                )}
                {song.sheet_music_url && (
                  <Button variant="outline" onClick={() => openExternalUrl(song.sheet_music_url!)} className="rounded-lg">
                    <FileText className="w-4 h-4 mr-2" />
                    Partitura
                  </Button>
                )}
              </div>

              {/* Letra */}
              <section>
                <h4 className="text-sm font-bold tracking-wide mb-2">LETRA (MAYÚSCULAS)</h4>
                {!loadedSong ? (
                  <div className="flex items-center justify-center py-10 border rounded-xl" aria-label="Cargando letra">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : hasLyrics ? (
                  <div
                    className="rounded-xl border bg-muted/30 px-4 sm:px-8 py-4 uppercase leading-relaxed break-words text-foreground"
                    style={{ fontSize }}
                  >
                    {formatLyrics(song.lyrics)}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8 border rounded-xl">
                    Pendiente
                  </div>
                )}
              </section>
            </div>

            {/* Controles */}
            <div className="border-t bg-card px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                <button
                  type="button"
                  className="text-sm font-semibold text-muted-foreground px-1"
                  onClick={() => changeFontSize(fontSize - 2)}
                  aria-label="Reducir tamaño de letra"
                >
                  A-
                </button>
                <Slider
                  value={[fontSize]}
                  min={MIN_FONT}
                  max={MAX_FONT}
                  step={1}
                  onValueChange={([value]) => changeFontSize(value)}
                  aria-label="Tamaño de letra"
                  className="flex-1"
                />
                <button
                  type="button"
                  className="text-base font-semibold text-muted-foreground px-1"
                  onClick={() => changeFontSize(fontSize + 2)}
                  aria-label="Aumentar tamaño de letra"
                >
                  A+
                </button>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="rounded-lg" disabled={!song.key_signature}>
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Ajustar Tono (Transponer)
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Tono original: <strong className="text-foreground">{song.key_signature}</strong>
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <Button variant="outline" size="icon" onClick={() => setSemitones((v) => v - 1)} aria-label="Bajar medio tono">
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{currentKey}</div>
                      <div className="text-xs text-muted-foreground">
                        {semitones === 0 ? 'Sin cambios' : `${semitones > 0 ? '+' : ''}${semitones} semitonos`}
                      </div>
                    </div>
                    <Button variant="outline" size="icon" onClick={() => setSemitones((v) => v + 1)} aria-label="Subir medio tono">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full" onClick={() => setSemitones(0)} disabled={semitones === 0}>
                    Volver al tono original
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
          </>
        ) : (
          <div className="text-center text-muted-foreground py-12">
            No se pudieron cargar los detalles de la canción
          </div>
        )}
      </DialogContent>

      {showTeleprompter && loadedSong && (
        <TeleprompterView
          title={song.title}
          artist={song.artist}
          lyrics={song.lyrics || ''}
          bpm={song.bpm}
          format={song.lyrics_format}
          onClose={() => setShowTeleprompter(false)}
        />
      )}

      {loadedSong && manage && (
        <LyricsHighlightEditor
          open={showEditor}
          onOpenChange={setShowEditor}
          songId={song.id}
          lyrics={song.lyrics || ''}
          bpm={song.bpm}
          format={song.lyrics_format}
          onSaved={(payload) => setSong((prev) => (prev ? { ...prev, ...payload } : prev))}
        />
      )}

      {loadedSong && manage && (
        <EditSongDialog
          key={song.id}
          song={song}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSongUpdated={() => {
            loadSongDetails();
            queryClient.invalidateQueries({ queryKey: ['songs'] });
          }}
        />
      )}
    </Dialog>
  );
};

export default SongLyrics;
