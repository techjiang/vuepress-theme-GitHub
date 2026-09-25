/**
 * Same slug rule as the client, so generated tag pages and tag links agree.
 *
 * @param {string} value
 */
export const slugify = (value) =>
  encodeURIComponent(String(value).trim().toLowerCase().replace(/\s+/gu, '-'))
