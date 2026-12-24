export function buildSearchUrl(source, query) {
  const cleanQuery = query.trim();
  if (!cleanQuery) return null;
  const encoded = encodeURIComponent(cleanQuery);
  return source.url.includes("{query}")
    ? source.url.replaceAll("{query}", encoded)
    : source.url;
}

export function openSources(sources, query) {
  const valid = sources.filter(source => source && source.url);
  if (!valid.length) return { opened: 0, blocked: 0 };
  let opened = 0;
  let blocked = 0;
  // Called directly from a click/submit gesture; no async gap before window.open.
  for (const source of valid) {
    const url = buildSearchUrl(source, query);
    if (!url) continue;
    const tab = window.open(url, "_blank", "noopener,noreferrer");
    if (tab) opened++;
    else blocked++;
  }
  return { opened, blocked };
}
