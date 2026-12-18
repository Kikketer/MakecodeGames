import { jsonError, proxyMultipart, type PagesContext } from "./_shared";

export async function onRequestPost(context: PagesContext) {
  let incoming: FormData;
  try {
    incoming = await context.request.formData();
  } catch {
    return jsonError("Invalid form data", 400);
  }

  const rawArch = incoming.get("arch");
  const arch = rawArch === "arm64" ? "arm64" : rawArch === "win64" ? "win64" : "x86-64";
  return proxyMultipart(context, `/api/compile-native?arch=${encodeURIComponent(arch)}`, incoming);
}
