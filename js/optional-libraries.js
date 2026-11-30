// Shared in-flight imports; failed downloads are retryable. Vite emits separate chunks.
export function retryableImport(load) {
  let promise;
  return () => promise ??= Promise.resolve().then(load).catch(error => { promise = undefined; throw error; });
}
export const loadPeer = retryableImport(() => import('peerjs'));
export const loadTone = retryableImport(() => import('tone'));
