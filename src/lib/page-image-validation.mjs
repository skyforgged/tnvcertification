/**
 * One primary image per canonical URL. Pagination continuations may share the
 * archive hero: they belong to the same `imageGroup` as their archive root.
 */
export function validatePageImageRecords(records) {
  const diagnostics = [];
  const sources = new Map();
  const hashes = new Map();
  const routes = new Set();
  for (const { route, src, hash, imageGroup } of records) {
    const group = imageGroup || route;
    if (routes.has(route)) diagnostics.push({ rule: "PAGE-IMAGE-001", route, reason: "Canonical URL is duplicated." });
    routes.add(route);
    const normalized = String(src ?? "").trim().split(/[?#]/, 1)[0];
    if (!normalized) {
      diagnostics.push({ rule: "PAGE-IMAGE-002", route, reason: "Exactly one primary image with a non-empty src is required." });
      continue;
    }
    const assignedSource = sources.get(normalized);
    if (assignedSource && assignedSource.group !== group) {
      diagnostics.push({ rule: "PAGE-IMAGE-003", route, reason: `Image source is already assigned to ${assignedSource.route}.` });
    } else if (!assignedSource) sources.set(normalized, { route, group });
    const assignedHash = hashes.get(hash);
    if (hash && assignedHash && assignedHash.group !== group) {
      diagnostics.push({ rule: "PAGE-IMAGE-004", route, reason: `Image bytes duplicate the primary image assigned to ${assignedHash.route}.` });
    } else if (hash && !assignedHash) hashes.set(hash, { route, group });
  }
  return diagnostics;
}
