// sizeWatcherIndex.js
//
// PUBLIC ENTRY POINT of the SizeWatcher service (guidelines §19.5): the only file other components and applications import.
// SizeWatcher follows the size of one or more elements and calls back once per animation frame when it changed, so a
// component can lay itself out again (turn its heads, fit its legend, draw again). It displays nothing of its own.
//
// watchSize(target, onChange, options)   starts watching; returns a function that stops it

export { SIZE_WATCHER_DIMENSIONS, DEFAULT_SIZE_WATCHER_OPTIONS } from './sizeWatcherConfig.js';
export { watchSize } from './sizeWatcherObserver.js';
