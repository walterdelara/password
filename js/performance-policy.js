// A changed time/revision must update the clock and command authorization,
// but does not require rebuilding the spectator's structural DOM.
/** @param {Record<string, unknown>} data */
export function spectatorRenderKey(data) {
  const {time, revision, ...structure} = data;
  return JSON.stringify(structure);
}
/** @param {string[]} paths */
export function essentialCachePaths(paths) {
  return paths.filter(path => !path.startsWith('/licenses/') && path !== '/assets/images/password-preview.png');
}
