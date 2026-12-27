import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Music, ExternalLink, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { MUSICAL_KEYS } from '@/utils/musicalKeys';
import { assignPurpose, loadServiceSongs, moveSong, saveServiceSongs, PURPOSE_LABELS, type ServiceSongItem, type SongPurpose } from '@/lib/serviceSongs';

interface EditSelectedSongsDialogProps {
  serviceId: string;
  serviceTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSongsUpdated?: () => void;
}

export const EditSelectedSongsDialog: React.FC<EditSelectedSongsDialogProps> = ({
  serviceId,
  serviceTitle,
  open,
  onOpenChange,
  onSongsUpdated
}) => {
  const [selectedSongs, setSelectedSongs] = useState<ServiceSongItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      fetchSelectedSongs();
    }
  }, [open, serviceId]);

  const fetchSelectedSongs = async () => {
    try {
      setIsLoading(true);
      setSelectedSongs(await loadServiceSongs(serviceId));
    } catch (error) {
      console.error('Error fetching selected songs:', error);
      toast.error('Error al cargar las canciones seleccionadas');
    } finally {
      setIsLoading(false);
    }
  };

  /** Shows the new list at once, saves it, and reloads the saved list if saving fails. */
  const applyProgramme = async (next: ServiceSongItem[], successMessage: string) => {
    if (next === selectedSongs || isSaving) return;
    setSelectedSongs(next);
    setIsSaving(true);
    try {
      await saveServiceSongs(serviceId, next);
      setSelectedSongs(next.map((song) => ({ ...song, in_program: true })));
      toast.success(successMessage);
      onSongsUpdated?.();
    } catch (error) {
      console.error('Error saving service songs:', error);
      toast.error('No se pudo guardar el cambio. Intenta nuevamente.');
      await fetchSelectedSongs();
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveSong = async (songId: string, songTitle: string) => {
    if (!confirm(`¿Eliminar "${songTitle}" del servicio?`)) {
      return;
    }

    try {
      // Eliminar de service_songs (programación real del servicio)
      const { error: svcError } = await supabase
        .from('service_songs')
        .delete()
        .eq('service_id', serviceId)
        .eq('song_id', songId);

      if (svcError) {
        console.error('Error eliminando de service_songs:', svcError);
        throw svcError;
      }

      // Eliminar también de song_selections (fuente de la vista service_selected_songs)
      const { error: selError } = await supabase
        .from('song_selections')
        .delete()
        .eq('service_id', serviceId)
        .eq('song_id', songId);

      if (selError) {
        // No bloquear por este error, solo loguear
        console.warn('No se pudo eliminar de song_selections:', selError);
      }

      toast.success(`"${songTitle}" eliminada del servicio`);
      await fetchSelectedSongs();
      onSongsUpdated?.();
    } catch (error) {
      console.error('Error removing song:', error);
      toast.error('Error al eliminar la canción. Intenta nuevamente.');
    }
  };

  const handleGoToSong = (songTitle: string, category?: string) => {
    onOpenChange(false);
    if (category) {
      navigate(`/repertorio?category=${category}&search=${encodeURIComponent(songTitle)}`);
    } else {
      navigate(`/repertorio?search=${encodeURIComponent(songTitle)}`);
    }
  };

  const handleChangeKey = async (songId: string, songTitle: string, newKey: string) => {
    try {
      // Update preferred_key in song_selections
      const { error } = await supabase
        .from('song_selections')
        .update({ preferred_key: newKey })
        .eq('service_id', serviceId)
        .eq('song_id', songId);

      if (error) throw error;

      // Also save as director's preferred key
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('director_song_keys')
          .upsert({
            director_id: user.id,
            song_id: songId,
            preferred_key: newKey
          }, { onConflict: 'director_id,song_id' });
      }

      toast.success(`Tono de "${songTitle}" cambiado a ${newKey}`);
      await fetchSelectedSongs();
      onSongsUpdated?.();
    } catch (error) {
      console.error('Error changing key:', error);
      toast.error('Error al cambiar el tono');
    }
  };

  const getDifficultyColor = (level?: number) => {
    switch (level) {
      case 1: return 'bg-green-100 text-green-800';
      case 2: return 'bg-blue-100 text-blue-800';
      case 3: return 'bg-yellow-100 text-yellow-800';
      case 4: return 'bg-orange-100 text-orange-800';
      case 5: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyLabel = (level?: number) => {
    const labels = { 1: 'Muy Fácil', 2: 'Fácil', 3: 'Intermedio', 4: 'Difícil', 5: 'Muy Difícil' };
    return labels[level as keyof typeof labels] || 'N/A';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="w-5 h-5" />
            Canciones Seleccionadas - {serviceTitle}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Cargando canciones...</div>
        ) : selectedSongs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay canciones seleccionadas para este servicio
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Las canciones aparecen en el orden en que se agregaron. Usa las flechas para cambiar el orden y marca cuál es la de ofrendas.
            </p>
            {selectedSongs.map((song, index) => (
              <div
                key={song.song_id}
                data-testid={`service-song-${index + 1}`}
                className={`border rounded-lg p-4 transition-colors ${song.song_purpose === 'offering' ? 'border-yellow-400 bg-yellow-100' : 'hover:bg-gray-50'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === 0 || isSaving}
                      aria-label={`Subir ${song.song_title}`}
                      onClick={() => applyProgramme(moveSong(selectedSongs, index, -1), 'Orden actualizado')}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <span className="text-sm font-bold tabular-nums">{index + 1}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === selectedSongs.length - 1 || isSaving}
                      aria-label={`Bajar ${song.song_title}`}
                      onClick={() => applyProgramme(moveSong(selectedSongs, index, 1), 'Orden actualizado')}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        onClick={() => handleGoToSong(song.song_title, song.category)}
                        className="font-semibold text-lg hover:text-arcana-blue-500 transition-colors flex items-center gap-1 group"
                      >
                        {song.song_title}
                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </div>
                    
                    {song.artist && (
                      <div className="text-sm text-gray-600 mb-2">
                        🎤 {song.artist}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">🎹 Tono:</span>
                        <Select
                          value={song.preferred_key || song.key_signature || 'G'}
                          onValueChange={(val) => handleChangeKey(song.song_id, song.song_title, val)}
                        >
                          <SelectTrigger className="h-7 w-20 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {MUSICAL_KEYS.map((key) => (
                              <SelectItem key={key} value={key} className="text-xs">
                                {key} {key === song.key_signature ? '(orig)' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {song.preferred_key && song.preferred_key !== song.key_signature && (
                          <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                            orig: {song.key_signature || 'G'}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">Momento:</span>
                        <Select
                          value={song.song_purpose}
                          disabled={isSaving}
                          onValueChange={(val) => applyProgramme(
                            assignPurpose(selectedSongs, song.song_id, val as SongPurpose),
                            `"${song.song_title}": ${PURPOSE_LABELS[val as SongPurpose]}`,
                          )}
                        >
                          <SelectTrigger className="h-7 w-40 text-xs" aria-label={`Momento de ${song.song_title}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(PURPOSE_LABELS) as SongPurpose[]).map((purpose) => (
                              <SelectItem key={purpose} value={purpose} className="text-xs">
                                {PURPOSE_LABELS[purpose]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {song.difficulty_level && (
                        <Badge className={`text-xs ${getDifficultyColor(song.difficulty_level)}`}>
                          {getDifficultyLabel(song.difficulty_level)}
                        </Badge>
                      )}
                      {song.category && (
                        <Badge variant="secondary" className="text-xs">
                          📁 {song.category}
                        </Badge>
                      )}
                    </div>

                    <div className="text-sm text-gray-600">
                      Seleccionada por: <strong>{song.selected_by_name}</strong>
                      <span className="text-gray-400 ml-2">
                        {new Date(song.selected_at).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    {song.selection_reason && (
                      <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded mt-2">
                        <strong>Razón:</strong> {song.selection_reason}
                      </div>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSong(song.song_id, song.song_title)}
                    className="flex-shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};