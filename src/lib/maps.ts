export function getValidMapUrl(value: string) {
  const mapUrl = value.trim();
  if (!mapUrl) return null;

  try {
    const parsed = new URL(mapUrl);
    return parsed.protocol === "https:" &&
      (parsed.hostname === "google.com" ||
        parsed.hostname.endsWith(".google.com") ||
        parsed.hostname === "maps.app.goo.gl")
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export function getGoogleMapsSearchUrl(query: string) {
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", query);
  return url.href;
}

export function getGoogleMapsDirectionsUrl(destination: string) {
  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("destination", destination);
  return url.href;
}
