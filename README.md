# MultiSearch

Méta-moteur statique : une interface unique pour lancer une même recherche sur plusieurs sites externes.

**Configuration livrée :** moteur `redirect`, ouverture `selected`, interface claire inspirée de la simplicité de Google, gestionnaire de sources personnalisées.

## Fonctionnalités

- Recherche par catégorie ou sur toutes les sources.
- Sélection manuelle des moteurs à ouvrir.
- Ouverture de toutes les sources sélectionnées dans des onglets séparés.
- Gestionnaire de sources personnalisées (ajout/suppression).
- Persistance des sources personnalisées dans `localStorage` du navigateur.
- Configuration des sources natives centralisée dans `data/sources.json`.
- Aucun serveur, aucune base de données, aucune clé API.

## Publication sur GitHub Pages

1. Crée un dépôt GitHub, par exemple `multisearch`.
2. Décompresse ce projet et place **le contenu** du dossier à la racine du dépôt (`index.html`, `assets/`, `data/`, etc.).
3. Dans GitHub : **Settings → Pages**.
4. Dans **Build and deployment**, choisis **Deploy from a branch**.
5. Sélectionne la branche `main` et le dossier `/ (root)`, puis enregistre.
6. Attends la fin du déploiement. Ton site sera disponible à l’URL GitHub Pages indiquée par GitHub.

Le projet utilise des chemins relatifs : il fonctionne aussi dans un dépôt de projet du type `https://utilisateur.github.io/multisearch/`.

## Ajouter ou modifier une source intégrée

Édite `data/sources.json`. Une source de recherche utilise `{query}` comme emplacement de la requête :

```json
{
  "id": "example",
  "name": "Example",
  "url": "https://example.org/search?q={query}",
  "kind": "search",
  "enabled": true
}
```

- `kind: "search"` : le terme recherché est injecté dans l’URL.
- `kind: "homepage"` : la page d’accueil est ouverte sans ajout de requête.
- `enabled: false` : la source apparaît désactivée et ne peut pas être sélectionnée.

**Important :** certaines adresses de la liste initiale sont des pages d’accueil, pas des URL de recherche. Pour celles-ci, le terme ne peut pas être injecté de manière fiable sans connaître le vrai format de recherche du site. Le projet les ouvre donc sur leur page d’accueil, sans inventer de paramètre.

## Ajouter une source depuis l’interface

Clique sur **Gérer les sources**, indique un nom, une catégorie et une URL. Insère `{query}` dans l’URL si le site accepte une recherche via son adresse, par exemple :

`https://example.org/search?q={query}`

Les sources personnalisées sont enregistrées localement dans le navigateur. Elles ne sont pas synchronisées entre appareils et ne modifient pas `data/sources.json`.

## Architecture

```text
multisearch/
├── index.html
├── README.md
├── data/
│   └── sources.json
└── assets/
    ├── favicon.svg
    ├── css/
    │   └── style.css
    └── js/
        ├── app.js
        ├── search.js
        ├── sources.js
        └── storage.js
```

- `app.js` : interface, état, interactions et gestionnaire.
- `search.js` : construction des URL et ouverture des onglets.
- `sources.js` : chargement et fusion de la configuration.
- `storage.js` : persistance et validation des sources personnalisées.
- `data/sources.json` : catalogue initial des sources.

## Limites techniques

GitHub Pages héberge des fichiers statiques. Cette version est un **méta-moteur de redirection** : elle ouvre les pages des moteurs externes, mais ne récupère pas et ne fusionne pas leurs résultats dans MultiSearch. Cela évite de dépendre d’API, d’un serveur ou des restrictions CORS.

Les sites externes peuvent modifier leurs domaines, leurs paramètres, bloquer l’accès ou empêcher l’ouverture de fenêtres. Les navigateurs peuvent aussi bloquer plusieurs pop-ups : autorise les pop-ups pour ton domaine GitHub Pages si nécessaire.

La source Anna’s Archive est conservée dans la configuration à titre de référence, mais désactivée par défaut en raison de son indisponibilité signalée fin 2026. Vérifie toujours le statut des services et respecte les droits applicables aux contenus consultés.
