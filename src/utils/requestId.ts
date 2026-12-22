export function createRequestId(): string {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}
