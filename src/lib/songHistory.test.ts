import { describe, it, expect } from 'vitest';
import { songPreview, songUsage, serviceDay } from './songHistory';
const services = [1,2,3].map(n => ({ id: String(n), service_date: `2026-12-${10+n}T14:45:00Z`, title: 'Servicio', leader: 'Armando Noel Charle' }));
const target = { ...services[2], id: '4', service_date: '2026-12-20T14:45:00Z' };
const entry = (id: string) => ({ service_id: id, song_id: 'song', selected_by: 'director' });
describe('Historial y vista previa 2026', () => {
  it('no duplica canciones guardadas en ambas fuentes', () => expect(songUsage(services, [entry('1'),entry('1'),entry('2')], '2026-12-24T00:00:00Z').get('song')?.count).toBe(2));
  it('excluye servicios futuros y fuera de 2026', () => expect(songUsage([...services, {...target,id:'old',service_date:'2025-12-20T00:00:00Z'}], [entry('old'),entry('3')], '2026-12-12T00:00:00Z').size).toBe(0));
  it('verde sin uso en la participación anterior, aunque antes se repitiera', () => expect(songPreview('song','director','Armando Noel',target,services,[entry('1'),entry('2')]).color).toBe('green'));
  it('amarillo en la participación anterior', () => expect(songPreview('song','director','Armando Noel',target,services,[entry('3')]).color).toBe('yellow'));
  it('rojo tras dos participaciones consecutivas del mismo director', () => expect(songPreview('song','director','Armando Noel',target,services,[entry('2'),entry('3')]).color).toBe('red'));
  it('no atribuye las selecciones de otra persona al director', () => expect(songPreview('song','other','Armando Noel',target,services,[entry('3')]).color).toBe('green'));
  it('avisa si otro servicio del mismo día tiene la canción', () => expect(songPreview('song','director','Armando Noel',target,[...services,{...target,id:'5'}],[entry('5')]).color).toBe('yellow'));
  it('usa el día de Santo Domingo, no el día UTC', () => expect(serviceDay('2026-12-21T01:00:00Z')).toBe('2026-12-20'));
});
