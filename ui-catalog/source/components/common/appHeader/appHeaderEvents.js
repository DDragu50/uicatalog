// appHeaderEvents.js
//
// USER INTERACTIONS.
// Page scroll and window resize for pinning the sticky levels, and (optionally) size changes of the levels themselves
// (e.g. Breadcrumbs switching to its back link, a SearchBox message); removed through the returned AbortController.
// Buttons, search, navigation and breadcrumbs handle their own interactions.

import { watchSize } from '../../services/sizeWatcher/sizeWatcherIndex.js';

// Registers scroll and resize listeners (throttled to one update per animation frame).
export function registerAppHeaderEvents( handlers )
{
    const controller = new AbortController();
    let frame = 0;
    const schedule = callback => () => { if ( frame ) { return; } frame = requestAnimationFrame(() => { frame = 0; callback(); }); };
    window.addEventListener('scroll',schedule(handlers.onScroll),{ signal:controller.signal, passive:true, capture:true });
    window.addEventListener('resize',schedule(handlers.onResize),{ signal:controller.signal });
    // Level size changes (SizeWatcher): handled in the next animation frame, at most once per frame.
    const stopWatching = handlers.levels?.length && handlers.onLevelResize ? watchSize(handlers.levels,() => handlers.onLevelResize()) : null;
    controller.signal.addEventListener('abort',() => { cancelAnimationFrame(frame); stopWatching?.(); });
    return controller;
}
