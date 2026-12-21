import { afterEach, describe, expect, it, vi } from 'vitest';
import { runViewTransition } from './viewTransition';

type Doc = Document & { startViewTransition?: unknown };

afterEach(() => {
  delete (document as Doc).startViewTransition;
  vi.unstubAllGlobals();
});

describe('runViewTransition', () => {
  it('applies the change at once when the browser has no transitions', () => {
    const order: string[] = [];
    runViewTransition(() => order.push('update'), {
      afterUpdate: () => order.push('after'),
      finished: () => order.push('finished'),
    });
    expect(order).toEqual(['update', 'after', 'finished']);
  });

  it('skips the animation when reduced motion is requested', () => {
    const start = vi.fn();
    (document as Doc).startViewTransition = start as never;
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const update = vi.fn();
    runViewTransition(update);
    expect(update).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
  });

  it('runs the change inside the browser transition when available', async () => {
    const order: string[] = [];
    (document as Doc).startViewTransition = ((cb: () => void) => {
      order.push('start');
      cb();
      return { ready: Promise.resolve(), finished: Promise.resolve() };
    }) as never;
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    runViewTransition(() => order.push('update'), { finished: () => order.push('finished') });
    await Promise.resolve();
    await Promise.resolve();
    expect(order).toEqual(['start', 'update', 'finished']);
  });
});
