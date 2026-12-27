// sizeWatcherConfig.js
//
// CONSTANTS. Which size is followed: WIDTH (a change of height alone is not reported), HEIGHT, or BOTH.

export const SIZE_WATCHER_DIMENSIONS = Object.freeze([ 'WIDTH', 'HEIGHT', 'BOTH' ]);
export const DEFAULT_SIZE_WATCHER_OPTIONS = Object.freeze({ dimension:'BOTH' });
