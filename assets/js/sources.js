import { loadCustomSources } from "./storage.js";

export async function loadSourceConfig() {
  const response = await fetch("./data/sources.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`Impossible de charger sources.json (${response.status})`);
  const config = await response.json();
  if (!Array.isArray(config.categories)) throw new Error("Format sources.json invalide");
  return config.categories;
}

export function flattenSources(categories, customSources = loadCustomSources()) {
  const builtIn = categories.flatMap(category =>
    category.sources.map(source => ({
      ...source,
      categoryId: category.id,
      custom: false
    }))
  );
  const custom = customSources.map(source => ({
    ...source,
    kind: source.url.includes("{query}") ? "search" : "homepage",
    enabled: true,
    custom: true
  }));
  return [...builtIn, ...custom];
}
