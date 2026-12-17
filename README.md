# Menu2Poche — le vrai système

Application multi-commerces Menu2Poche, prête à déposer sur GitHub puis Vercel,
connectée à Supabase pour les commandes en direct entre le téléphone du client
et la tablette du commerçant.

## Les espaces

| Adresse | Pour qui | Contenu |
|---|---|---|
| `menu2poche.fr/` | Les patrons qui découvrent Menu2Poche | Page d'accueil, formules, options, devis en ligne avec demande de rappel |
| `menu2poche.fr/food-716` | Les clients du commerce | Menu par catégories, recherche, personnalisation (sauces, ingrédients retirés « SANS … » en rouge), panier, paiement en ligne (démo) ou commande à table, suivi en direct |
| `menu2poche.fr/food-716/commercant` | Le patron, sur sa tablette | Code d'accès, commandes en direct avec alerte sonore, bandeau rouge « COMMANDE À TABLE — NON PAYÉE », bouton « payée au comptoir », historique de la journée |
| `menu2poche.fr/admin` | L'équipe Menu2Poche | Commerces, création d'un commerce, QR codes à télécharger, demandes de devis, commandes du jour |
| `menu2poche.fr/garage-vollmer` | Les clients du Garage Vollmer (Belfort) | Site vitrine bleu foncé/blanc/noir : horaires avec pastille ouvert/fermé en direct, prestations et prix, prise de rendez-vous, demande de devis détaillée (véhicule + panne) |
| `menu2poche.fr/garage-vollmer/admin` | Le garagiste | Code d'accès, rendez-vous et demandes de devis avec statuts, édition des prix des prestations et des horaires |

Chaque nouveau commerce suit le même modèle : `menu2poche.fr/son-nom` pour ses
clients, `menu2poche.fr/son-nom/commercant` pour sa tablette.

## Tester tout de suite, sans rien installer (mode démo local)

Tant que `config.js` ne contient pas de clés Supabase, le site tourne en
**mode démo local** : les données vivent dans le navigateur (localStorage).
Ouvrez trois onglets du même navigateur — `/food-716`,
`/food-716/commercant` et `/admin` — passez une commande dans le premier,
elle arrive dans le deuxième avec l'alerte sonore.

Codes de démonstration (modifiables dans `config.js`) :

- **Admin** : `menu2poche-admin`
- **Commerçant Food 716** : `7160`
- **Garagiste Garage Vollmer** : `1988` (année de création du garage)
- **Paiement démo** : écrivez `test` dans les trois champs de la carte,
  ou cliquez Apple Pay / Google Pay (simulés, aucun argent réel).

En local sur l'ordinateur : `python3 -m http.server 8000` dans ce dossier,
puis http://localhost:8000 — attention, les adresses `/food-716` et
`/admin` ont besoin des réécritures de `vercel.json` ; en local sans Vercel,
testez la page d'accueil et utilisez `npx vercel dev` pour les autres routes.

## Mettre en ligne sur Vercel (votre domaine menu2poche.fr)

1. Créez un dépôt GitHub `menu2poche` et déposez-y tout le contenu de ce
   dossier (ou déposez le zip dans Vercel comme pour le site actuel).
2. Dans Vercel, importez le dépôt : aucun réglage de build, c'est du
   HTML/CSS/JS statique. `vercel.json` gère les adresses `/admin`,
   `/:slug` et `/:slug/commercant`.
3. Reliez le domaine `menu2poche.fr` au projet (déjà fait pour le site
   actuel : il suffira de pointer le domaine sur ce nouveau projet).
4. À chaque mise à jour du code sur GitHub, Vercel redéploie tout seul.

## Brancher Supabase (le vrai système multi-appareils)

1. Créez un projet gratuit sur supabase.com (région Europe).
2. **SQL Editor** → collez tout `schema.sql` → **Run**.
   Cela crée les tables (commerces, categories, articles, commandes,
   devis_demandes), les politiques de sécurité de démarrage et active le
   temps réel sur les commandes.
3. **SQL Editor** → collez tout `schema-garage-vollmer.sql` → **Run**.
   Cela crée les tables du Garage Vollmer (prestations et prix, horaires,
   rendez-vous, demandes de devis) avec les 12 prestations de départ.
4. **SQL Editor** → collez tout `seed-food716.sql` → **Run**.
   Cela crée le commerce Food 716 avec sa carte complète (78 articles).
5. **Project Settings > API** : copiez l'**URL du projet** et la clé
   **anon public**, puis collez-les dans `config.js` :

   ```js
   supabaseUrl: "https://votre-projet.supabase.co",
   supabaseAnonKey: "votre-cle-anon",
   ```

6. Redéployez sur Vercel. Le bandeau jaune « Mode démo local » disparaît :
   les commandes passent maintenant par la vraie base, du téléphone du
   client à la tablette du commerçant, en moins d'une seconde.

La clé `anon` est publique par conception (elle est dans le navigateur) :
la sécurité vient des politiques RLS de `schema.sql`. Ne mettez **jamais**
la clé `service_role` dans `config.js`.

## Limites honnêtes, à connaître avant de vrais clients

1. **Paiement réel non branché.** Le paiement en ligne est une démo
   étiquetée comme telle. Le vrai paiement passera par **Stripe Connect** :
   le commerçant s'inscrit avec son SIRET et son IBAN, Stripe encaisse
   carte / Apple Pay / Google Pay, prend ses frais (1,5 % + 0,25 €) et la
   commission Menu2Poche de 1,25 %, puis reverse le reste directement sur
   le compte du commerçant. À brancher au premier client formule 3.
2. **Sécurité du code commerçant / admin.** Dans le modèle de démarrage,
   le code est vérifié dans le navigateur et les politiques RLS laissent
   le rôle public lire les commandes et les devis. Quelqu'un de technique
   connaissant l'URL Supabase pourrait donc lire ces données en contournant
   le code. Parfait pour tester et démontrer, **à durcir avant de vrais
   clients** : comptes Supabase Auth pour l'équipe et chaque commerçant,
   politiques RLS limitées à leur commerce, ou fonctions serveur qui
   vérifient le code avant de renvoyer les commandes.
3. **Cartes des nouveaux commerces.** L'admin crée le commerce et son QR
   code ; sa carte se remplit pour l'instant dans Supabase (tables
   `categories` et `articles`, sur le modèle du seed Food 716). Un éditeur
   de carte dans l'admin est l'étape suivante naturelle.
4. **Abonnements des commerçants** (9,90 / 19,90 / 29,90 €/mois) : le
   prélèvement SEPA automatique passera par GoCardless, à brancher au
   premier client signé. Rien à payer avant.
5. **Coûts** : Supabase et Vercel gratuits pour tester. Les offres
   payantes (environ 40 €/mois au total) seulement quand le premier client
   signe et paie sa création.

## Structure du projet

```
index.html          coquille unique, routage par adresse
config.js           clés Supabase + codes démo (le seul fichier à modifier)
vercel.json         réécritures /admin, /garage-vollmer/admin, /:slug, /:slug/commercant
schema.sql          tables + sécurité + temps réel Supabase
schema-garage-vollmer.sql  tables Garage Vollmer (prestations, horaires, RDV, devis)
seed-food716.sql    commerce Food 716 et sa carte complète
assets/             logo, style, photos Food 716
data/food716.js     carte Food 716 intégrée (mode démo + repli)
js/store.js         couche de données : Supabase ou démo locale
js/home.js          page d'accueil + devis en ligne
js/client.js        espace client /:slug
js/merchant.js      espace commerçant /:slug/commercant
js/admin.js         espace équipe /admin
js/garage.js        Garage Vollmer : /garage-vollmer + /garage-vollmer/admin
assets/garage.css   style Garage Vollmer (bleu foncé / blanc / noir)
js/app.js           routeur et utilitaires
```

## Offres rappelées dans le site

- Menu Simple Digital : 100 € + 9,90 €/mois
- Menu + Prise de Commande : 150 € + 19,90 €/mois
- Menu + Commande + Paiement en Ligne : 200 € + 29,90 €/mois
  + commission par paiement 2,75 % + 0,25 €
  (commission Menu2Poche 1,25 % + frais Stripe 1,5 % + 0,25 €)
- Sans engagement. Acompte 50 €, solde à la mise en ligne.
- Téléphone affiché : 07 52 22 94 57, à remplacer par la ligne pro
  dans `config.js` dès qu'elle est active.

Déploiement automatique : chaque modification poussée ici part en ligne sur menu2poche.fr via Vercel.
