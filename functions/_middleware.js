const CANONICAL_ORIGIN = 'https://www.skeyapp.com'

export async function onRequest(context) {
  const url = new URL(context.request.url)
  // Keep Pages deployments and local development independently testable.
  if (url.hostname === 'www.skeyapp.com' || url.hostname.endsWith('.pages.dev')
    || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return context.next()
  return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 308)
}
