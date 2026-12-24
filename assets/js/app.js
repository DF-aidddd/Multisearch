import { loadSourceConfig, flattenSources } from "./sources.js";
import { loadCustomSources, saveCustomSources, isValidSource } from "./storage.js";
import { openSources } from "./search.js";

const $ = selector => document.querySelector(selector);
const state = { categories: [], activeCategory: "all", selected: new Set(), custom: loadCustomSources() };
const elements = {
  query: $("#queryInput"), tabs: $("#categoryTabs"), list: $("#sourceList"),
  description: $("#categoryDescription"), count: $("#sourceCount"),
  summary: $("#selectionSummary"), dialog: $("#managerDialog"),
  customList: $("#customSourceList"), categorySelect: $("#customCategory")
};

function allCategories() { return state.categories; }
function categoryName(id) { return allCategories().find(item => item.id === id)?.name || "Autre"; }
function visibleSources() {
  return flattenSources(state.categories, state.custom)
    .filter(source => state.activeCategory === "all" || source.categoryId === state.activeCategory);
}
function selectedSources() {
  return flattenSources(state.categories, state.custom).filter(source => state.selected.has(source.id));
}
function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("show"), 2800);
}
function updateSummary() {
  const n = state.selected.size;
  elements.summary.textContent = n === 0
    ? "Saisis une recherche, puis choisis une catégorie pour ouvrir ses sources."
    : `${n} source${n > 1 ? "s" : ""} sélectionnée${n > 1 ? "s" : ""}.`;
  $("#openSelectedButton").textContent = n ? `Ouvrir les ${n} sources sélectionnées` : "Ouvrir les sources sélectionnées";
  $("#openSelectedButton").disabled = n === 0;
}
function renderTabs() {
  const tabs = [{id:"all",name:"Toutes",icon:"✦"}, ...state.categories.map(({id,name,icon}) => ({id,name,icon}))];
  elements.tabs.innerHTML = tabs.map(tab => `
    <button class="category-tab ${state.activeCategory === tab.id ? "active" : ""}" type="button"
      role="tab" aria-selected="${state.activeCategory === tab.id}" data-category="${tab.id}">
      <span>${tab.icon || "•"}</span> ${escapeHtml(tab.name)}
    </button>`).join("");
  elements.tabs.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      state.activeCategory = button.dataset.category;
      render();
      if (elements.query.value.trim() && state.activeCategory !== "all") {
        submitSearch(visibleSources().filter(source => source.enabled !== false));
      }
    });
  });
}
function renderSources() {
  const sources = visibleSources();
  const category = state.categories.find(item => item.id === state.activeCategory);
  elements.description.textContent = category?.description || "Toutes les sources configurées, classées par catégorie.";
  elements.count.textContent = `${sources.length} source${sources.length > 1 ? "s" : ""}`;
  elements.list.innerHTML = sources.length ? sources.map(source => `
    <label class="source-item ${source.enabled === false ? "disabled" : ""}">
      <input type="checkbox" data-source="${escapeHtml(source.id)}"
        ${state.selected.has(source.id) ? "checked" : ""}
        ${source.enabled === false ? "disabled" : ""}>
      <span class="source-main">
        <span class="source-name">${escapeHtml(source.name)}</span>
        ${source.note ? `<span class="source-note">${escapeHtml(source.note)}</span>` : ""}
        ${source.custom ? `<span class="source-note">Source personnalisée · ${escapeHtml(categoryName(source.categoryId))}</span>` : ""}
      </span>
      <span class="source-kind">${source.kind === "search" ? "Recherche" : "Accueil"}</span>
    </label>`).join("") : `<p class="empty-custom">Aucune source dans cette catégorie.</p>`;
  elements.list.querySelectorAll("[data-source]").forEach(input => {
    input.addEventListener("change", () => {
      if (input.checked) state.selected.add(input.dataset.source);
      else state.selected.delete(input.dataset.source);
      updateSummary();
    });
  });
}
function render() {
  renderTabs();
  renderSources();
  updateSummary();
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}
function submitSearch(sources) {
  const query = elements.query.value.trim();
  if (!query) {
    elements.query.focus();
    toast("Saisis une recherche avant de continuer.");
    return;
  }
  if (!sources.length) {
    toast("Sélectionne au moins une source.");
    return;
  }
  const result = openSources(sources, query);
  if (result.blocked) toast(`${result.opened} onglet(s) ouvert(s). Autorise les pop-ups pour ouvrir les autres.`);
  else toast(`${result.opened} onglet(s) ouvert(s).`);
}
function renderCustomManager() {
  elements.categorySelect.innerHTML = state.categories.map(category =>
    `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`
  ).join("");
  elements.customList.innerHTML = state.custom.length ? state.custom.map(source => `
    <div class="custom-source-row"><span>${escapeHtml(source.name)}<small>${escapeHtml(categoryName(source.categoryId))} · ${escapeHtml(source.url)}</small></span>
    <button class="remove-source" type="button" data-remove="${escapeHtml(source.id)}">Supprimer</button></div>
  `).join("") : `<div class="empty-custom">Aucune source personnalisée pour le moment.</div>`;
  elements.customList.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.remove;
      state.custom = state.custom.filter(source => source.id !== id);
      state.selected.delete(id);
      saveCustomSources(state.custom);
      renderCustomManager();
      render();
      toast("Source supprimée.");
    });
  });
}
function openManager() {
  renderCustomManager();
  elements.dialog.showModal();
}

$("#searchForm").addEventListener("submit", event => {
  event.preventDefault();
  if (state.selected.size) submitSearch(selectedSources());
  else if (state.activeCategory !== "all") {
    submitSearch(visibleSources().filter(source => source.enabled !== false));
  } else {
    elements.tabs.querySelector('[data-category]:not([data-category="all"])')?.focus();
    toast("Choisis une catégorie pour lancer la recherche.");
  }
});
$("#openSelectedButton").addEventListener("click", () => submitSearch(selectedSources()));
$("#openCategoryButton").addEventListener("click", () => {
  const categorySources = visibleSources().filter(source => source.enabled !== false);
  submitSearch(categorySources);
});
$("#selectVisibleButton").addEventListener("click", () => {
  const available = visibleSources().filter(source => source.enabled !== false);
  const allSelected = available.length && available.every(source => state.selected.has(source.id));
  available.forEach(source => allSelected ? state.selected.delete(source.id) : state.selected.add(source.id));
  $("#selectVisibleButton").textContent = allSelected ? "Tout sélectionner" : "Tout désélectionner";
  renderSources();
  updateSummary();
});
$("#clearButton").addEventListener("click", () => { elements.query.value = ""; elements.query.focus(); });
$("#manageButton").addEventListener("click", openManager);
$("#closeManager").addEventListener("click", () => elements.dialog.close());
$("#customSourceForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#customName").value.trim();
  const url = $("#customUrl").value.trim();
  const categoryId = elements.categorySelect.value;
  let parsed;
  try { parsed = new URL(url); } catch { toast("Saisis une URL valide."); return; }
  if (!["http:","https:"].includes(parsed.protocol)) { toast("Seules les URL HTTP et HTTPS sont acceptées."); return; }
  const source = { id: `custom-${crypto.randomUUID()}`, name, url, categoryId, enabled: true, custom: true };
  if (!isValidSource(source)) { toast("Cette source n’est pas valide."); return; }
  state.custom.push(source);
  saveCustomSources(state.custom);
  $("#customSourceForm").reset();
  renderCustomManager();
  render();
  toast("Source personnalisée ajoutée.");
});
$("#resetCustom").addEventListener("click", () => {
  if (!state.custom.length) return;
  state.custom.forEach(source => state.selected.delete(source.id));
  state.custom = [];
  saveCustomSources(state.custom);
  renderCustomManager();
  render();
  toast("Sources personnalisées supprimées.");
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    submitSearch(selectedSources());
  }
});

try {
  state.categories = await loadSourceConfig();
  render();
} catch (error) {
  console.error(error);
  elements.list.innerHTML = `<p class="empty-custom">Impossible de charger les sources. Vérifie le fichier <code>data/sources.json</code> et le déploiement.</p>`;
  toast("Erreur de chargement de la configuration.");
}
