// announcerIndex.js
//
// PUBLIC ENTRY POINT of the Announcer service (guidelines §19.5): the only file other components and applications import.
// Announcer writes a message into a live region that the caller owns, so screen readers read it out; a message repeated
// in the same region is read out again. It displays nothing of its own and keeps no state.
//
// announce(region, text)   writes the text into the region ('' clears it)

export { ANNOUNCER_REPEAT_MARK } from './announcerConfig.js';
export { announce } from './announcerRegion.js';
