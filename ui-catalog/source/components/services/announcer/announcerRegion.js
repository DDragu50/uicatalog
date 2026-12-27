// announcerRegion.js
//
// WRITING INTO A LIVE REGION. The same step the components take today (CopyArea, UploadFiles). Changes only the text of
// the region it is given; creates nothing.

import { ANNOUNCER_REPEAT_MARK } from './announcerConfig.js';
import { reportAnnouncerIssue } from './announcerErrors.js';

// Writes a text into a live region (role="status" or "alert", or aria-live) so screen readers read it out. The same text
// again gets ANNOUNCER_REPEAT_MARK at the end, so it is read out again; '' clears the region. Returns true when written;
// false (REGION_REQUIRED) when region is not an element.
export function announce( region, text )
{
    if ( !( region instanceof Element ) ) { reportAnnouncerIssue('REGION_REQUIRED'); return false; }
    const message = text === undefined || text === null ? '' : String(text);
    region.textContent = message && message === region.textContent ? `${message}${ANNOUNCER_REPEAT_MARK}` : message;
    return true;
}
