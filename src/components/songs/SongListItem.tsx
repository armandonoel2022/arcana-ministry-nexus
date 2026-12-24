import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, Plus, Pencil, Music, Trash2, MoreVertical } from 'lucide-react';
import SongLyrics from './SongLyrics';
import SongSelectionDialog from './SongSelectionDialog';
import SongHistoryPreview from './SongHistoryPreview';
import { SongPreview, SongUsage } from '@/lib/songHistory';
import EditSongDialog from './EditSongDialog';
import { resolveAssetUrl } from '@/utils/assetUrl';
import { formatTempo } from '@/lib/songs';

interface Song {
  id: string;
  title: string;
  artist?: string;
  genre?: string;
  difficulty_level?: number;
  tempo?: string;
  bpm?: number | null;
  key_signature?: string;
  tags?: string[];
  created_at: string;
  usage_count?: number;
  last_used_date?: string;
  youtube_link?: string;
  spotify_link?: string;
  cover_image_url?: string;
}

interface SongListItemProps {
  song: Song;
  /** True only for administrators outside the member view. */
  canManage?: boolean;
  onDelete?: () => void;
  history?: { preview?: SongPreview; usage?: SongUsage; loading?: boolean; error?: boolean };
}

const SongListItem: React.FC<SongListItemProps> = ({ song, canManage = false, onDelete, history }) => {
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const tempo = formatTempo(song.bpm, song.tempo);

  return (
    <article data-song-card className="bg-card border rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
          <SongLyrics songId={song.id} preview={song} canManage={canManage} onDelete={onDelete}>
            <button
              type="button"
              aria-label={`Ver letra de ${song.title} desde la foto`}
              className="flex-shrink-0 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
          {song.cover_image_url ? (
            <img
              src={resolveAssetUrl(song.cover_image_url)}
              alt=""
              loading="lazy"
              data-song-cover
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover flex-shrink-0"
            />
          ) : (
            <div data-song-cover className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
              <Music className="w-7 h-7 text-primary/50" />
            </div>
          )}
            </button>
          </SongLyrics>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-start gap-2">
              <h3 data-song-title className="font-bold text-sm sm:text-base uppercase leading-snug break-words text-foreground">
                <SongLyrics songId={song.id} preview={song} canManage={canManage} onDelete={onDelete}>
                  <button
                    type="button"
                    className="text-left uppercase break-words rounded-sm cursor-pointer hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {song.title}
                  </button>
                </SongLyrics>
              </h3>

            </div>
            {song.artist && (
              <p className="text-xs sm:text-sm text-muted-foreground break-words">{song.artist}</p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
              {song.key_signature && (
                <span className="inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold tracking-wide text-accent-foreground">
                  TONO: {song.key_signature}
                </span>
              )}
              {tempo && <span className="text-xs text-muted-foreground">{tempo}</span>}
            </div>
            {history && <SongHistoryPreview {...history} />}
            {song.genre && song.genre.trim() && (
              <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                {song.genre}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:flex-shrink-0">
          <SongLyrics songId={song.id} preview={song} canManage={canManage} onDelete={onDelete}>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 sm:flex-none h-10 rounded-lg bg-accent text-accent-foreground hover:bg-accent/70 font-semibold tracking-wide"
            >
              <Eye className="w-4 h-4 mr-2" />
              VER LETRA
            </Button>
          </SongLyrics>
          <SongSelectionDialog song={song}>
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg" aria-label="Agregar a repertorio">
              <Plus className="w-4 h-4" />
            </Button>
          </SongSelectionDialog>
          {canManage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg" aria-label="Más acciones">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Editar
                </DropdownMenuItem>
                {onDelete && (
                  <DropdownMenuItem onSelect={onDelete} className="text-destructive focus:text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Eliminar
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {canManage && (
        <EditSongDialog
          song={song}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSongUpdated={() => queryClient.invalidateQueries({ queryKey: ['songs'] })}
        />
      )}
    </article>
  );
};

export default SongListItem;
