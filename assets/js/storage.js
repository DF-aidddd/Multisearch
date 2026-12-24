const KEY = "multisearch.customSources.v1";

export function loadCustomSources() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value.filter(isValidSource) : [];
  } catch {
    return [];
  }
}

export function saveCustomSources(sources) {
  localStorage.setItem(KEY, JSON.stringify(sources));
}

export function isValidSource(source) {
  return source && typeof source.id === "string" &&
    typeof source.name === "string" && typeof source.categoryId === "string" &&
    typeof source.url === "string" && ["http:", "https:"].includes(new URL(source.url).protocol);
}
