import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SongListItem from './SongListItem';

const song = { id: 'song-test', title: 'Canción de prueba', lyrics: 'Una letra de prueba', created_at: '2026-12-18' };
const { loadSong } = vi.hoisted(() => ({ loadSong: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: loadSong }) }) }) },
}));
vi.mock('@/hooks/usePermissions', () => ({ usePermissions: () => ({ isAdmin: false }) }));
vi.mock('./SongSelectionIndicator', () => ({ default: () => null }));
vi.mock('./SongSelectionDialog', () => ({
  default: ({ children }: { children: React.ReactElement }) => {
    const [open, setOpen] = React.useState(false);
    return <>{React.cloneElement(children, { onClick: () => setOpen(true) })}{open && <div role="dialog" aria-label="Seleccionar canción" />}</>;
  },
}));
vi.mock('./EditSongDialog', () => ({ default: () => null }));
vi.mock('./TeleprompterView', () => ({ default: () => null }));
vi.mock('./LyricsHighlightEditor', () => ({ default: () => null }));
vi.mock('./YouTubePlayerModal', () => ({ default: () => null }));

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

function renderCard(cover = false) {
  loadSong.mockResolvedValue({ data: song, error: null });
  render(<QueryClientProvider client={new QueryClient()}>
    <SongListItem song={{ ...song, cover_image_url: cover ? 'https://example.com/cover.jpg' : undefined }} />
  </QueryClientProvider>);
}

describe('Accesos a los detalles de la canción', () => {
  it.each([
    ['la foto', 'Ver letra de Canción de prueba desde la foto', true],
    ['el icono cuando no hay foto', 'Ver letra de Canción de prueba desde la foto', false],
    ['el título', 'Canción de prueba', false],
    ['VER LETRA', 'VER LETRA', false],
  ])('abre la canción desde %s', async (_, name, cover) => {
    renderCard(cover as boolean);
    fireEvent.click(screen.getByRole('button', { name: name as string }));
    expect(await screen.findByRole('dialog', { name: 'Detalles de la Canción' })).toBeInTheDocument();
    expect(await screen.findByText('Una letra de prueba')).toBeInTheDocument();
    expect(loadSong).toHaveBeenCalledTimes(1);
  });

  it('mantiene + separado de los detalles', () => {
    renderCard();
    fireEvent.click(screen.getByRole('button', { name: 'Agregar a repertorio' }));
    expect(screen.getByRole('dialog', { name: 'Seleccionar canción' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Detalles de la Canción' })).not.toBeInTheDocument();
    expect(loadSong).not.toHaveBeenCalled();
  });
});