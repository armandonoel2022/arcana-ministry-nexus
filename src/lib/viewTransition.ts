import { flushSync } from 'react-dom';

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

interface TransitionSteps {
  /** Runs right after the DOM holds the new state, before the browser captures it. */
  afterUpdate?: () => void;
  /** Runs once the animation ended, or at once when there is none. */
  finished?: () => void;
}

/** True when the browser can crossfade between two states and the person has not asked for reduced motion. */
export function canViewTransition(): boolean {
  if (typeof document === 'undefined') return false;
  if (typeof (document as TransitionDocument).startViewTransition !== 'function') return false;
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Applies a state update with a crossfade between the previous and the new screen.
 * Without browser support, or with reduced motion on, the update applies immediately.
 */
export function runViewTransition(update: () => void, steps: TransitionSteps = {}): void {
  if (!canViewTransition()) {
    update();
    steps.afterUpdate?.();
    steps.finished?.();
    return;
  }
  const transition = (document as TransitionDocument).startViewTransition!(() => {
    flushSync(update);
    steps.afterUpdate?.();
  });
  transition.ready.catch(() => undefined);
  transition.finished.catch(() => undefined).then(() => steps.finished?.());
}
