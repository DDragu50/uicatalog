// sizeWatcherObserver.js
//
// WATCHING THE SIZE OF ELEMENTS. The step the components took each with their own ResizeObserver (AppHeader, AxesFrame,
// the charts and their side legends, HeatMap, Select, Table, TextArea, TopNavigation), in one place: the size at the
// start is the known one; a later change is reported in the next animation frame (never inside the observer callback,
// so laying out again cannot start a loop), at most once per frame, and only when the followed size really changed.

import { SIZE_WATCHER_DIMENSIONS, DEFAULT_SIZE_WATCHER_OPTIONS } from './sizeWatcherConfig.js';
import { reportSizeWatcherIssue } from './sizeWatcherErrors.js';

const NOTHING = () => {};

// The size of an element as the layout uses it: its inner width and height (content and padding), whole pixels.
const sizeOf = element => ( { width:element.clientWidth, height:element.clientHeight } );

// Starts watching target (an element or a list of elements). onChange receives the list of the elements whose followed
// size changed, each as { element, width, height }. options.dimension: WIDTH, HEIGHT or BOTH (default). Returns the
// function that stops watching (it also cancels a report not yet made). Without ResizeObserver in the browser nothing
// is watched and the returned function does nothing.
export function watchSize( target, onChange, options = {} )
{
    const elements = ( target instanceof Element ? [ target ] : Array.isArray(target) ? target : [] ).filter(Boolean);
    if ( !elements.length || !elements.every(element => element instanceof Element) ) { reportSizeWatcherIssue('TARGET_REQUIRED'); return NOTHING; }
    if ( typeof onChange !== 'function' ) { reportSizeWatcherIssue('CALLBACK_REQUIRED'); return NOTHING; }
    let dimension = String(options?.dimension ?? DEFAULT_SIZE_WATCHER_OPTIONS.dimension).trim().toUpperCase();
    if ( !SIZE_WATCHER_DIMENSIONS.includes(dimension) )
    {
        reportSizeWatcherIssue('INVALID_OPTION',{ key:'dimension', value:options.dimension, fallback:DEFAULT_SIZE_WATCHER_OPTIONS.dimension });
        dimension = DEFAULT_SIZE_WATCHER_OPTIONS.dimension;
    }
    if ( typeof ResizeObserver !== 'function' ) { return NOTHING; }
    const known = new Map(elements.map(element => [ element, sizeOf(element) ]));
    const changed = ( before, now ) => ( dimension !== 'HEIGHT' && before.width !== now.width ) || ( dimension !== 'WIDTH' && before.height !== now.height );
    let frame = 0, stopped = false;
    const report = () =>
    {
        frame = 0;
        if ( stopped ) { return; }
        const changes = [];
        known.forEach(( before, element ) => { const now = sizeOf(element); if ( changed(before,now) ) { known.set(element,now); changes.push({ element, ...now }); } });
        if ( changes.length ) { onChange(changes); }
    };
    const observer = new ResizeObserver(() => { if ( !frame && !stopped ) { frame = requestAnimationFrame(report); } });
    elements.forEach(element => observer.observe(element));
    return () => { stopped = true; if ( frame ) { cancelAnimationFrame(frame); frame = 0; } observer.disconnect(); };
}
