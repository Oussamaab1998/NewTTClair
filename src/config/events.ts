/**
 * Sending events to our server (docs/EVENTS_PLAN.md §6, question 7).
 *
 * Release builds send nothing until this is true AND the `config` row
 * `events_upload` is "on": the owner decided (2026-12-18) to switch it on
 * for real students only once the privacy page says it and the legal
 * question on minors (docs/PILOT_CONSENT.md) is answered. Debug builds send
 * unless `events_upload` is "off".
 */
export const EVENTS_UPLOAD_IN_RELEASE = false;
