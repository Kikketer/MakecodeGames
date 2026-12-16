import { proxyMultipart, type PagesContext } from "./_shared";

export function onRequestPost(context: PagesContext) {
  return proxyMultipart(context, "/api/compile-js");
}
