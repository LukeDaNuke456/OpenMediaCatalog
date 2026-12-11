/**
 * Answers /.well-known/* probes (e.g. Chrome DevTools' com.chrome.devtools.json)
 * with a plain 404 so they don't surface as router errors in the server log.
 */
export function loader() {
  return new Response(null, { status: 404 });
}
