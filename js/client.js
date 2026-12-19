// Espace client /:slug — menu, personnalisation, panier,
// commande payée en ligne (démo) ou à table, suivi en direct.
(function () {
  window.VueClient = function (app, slug) {
    if (slug === "food-716" || slug === "food-716-b") document.body.classList.add("f716");
    let commerce = null;
    let panier = JSON.parse(localStorage.getItem("m2p_panier_" + slug) || "[]");
    let catSel = (slug === "food-716" || slug === "food-716-b") ? null : "tout";
    let recherche = "";
    // Suivi multi-commandes : liste d'ids sur l'appareil (carrousel swipe),
    // migration depuis l'ancien suivi unique m2p_suivi_<slug>.
    let suiviIds = (() => {
      try {
        const liste = JSON.parse(localStorage.getItem("m2p_suivis_" + slug) || "[]");
        if (Array.isArray(liste) && liste.length) return liste;
      } catch {}
      const ancien = localStorage.getItem("m2p_suivi_" + slug);
      return ancien ? [ancien] : [];
    })();
    let suiviIndex = Math.max(0, suiviIds.length - 1);
    const sauverSuivis = () => {
      localStorage.setItem("m2p_suivis_" + slug, JSON.stringify(suiviIds));
      if (suiviIds.length) localStorage.setItem("m2p_suivi_" + slug, suiviIds[suiviIds.length - 1]);
      else localStorage.removeItem("m2p_suivi_" + slug);
    };
    // Commandes suivies encore présentes en base, dans l'ordre de passage.
    const commandesSuivies = () => suiviIds
      .map((id) => commandes.find((c) => c.id === id)).filter(Boolean);
    let commandes = [];
    let suggestionVue = false;
    // Carte GPS du livreur (Leaflet + fond Plan IGN, chargé à la demande).
    let carteSuivi = null; // { cmdId, el, map, marqueurLivreur, marqueurClient, coordsClient }
    let leafletPromise = null;
    const geocodages = {}; // adresse -> {lat,lng} | null | Promise

    app.innerHTML = `<div class="vide"><p>Chargement du menu…</p></div>`;

    const sauverPanier = () => localStorage.setItem("m2p_panier_" + slug, JSON.stringify(panier));
    const totalBrut = () => panier.reduce((n, l) => n + l.prix_cents * l.qte, 0);
    // Fidélité Food 716 B : 10 € d'achat = 1 point, 1 point = 1 € offert (10 %).
    // Identifiant = numéro de téléphone, sans compte. Solde calculé depuis
    // les commandes du commerce (meta "fidelite" dans lignes), partagé Supabase.
    let fideliteTel = localStorage.getItem("m2p_fidelite_tel_" + slug) || "";
    let fideliteUtiliser = false;
    const normTel = (t) => String(t || "").replace(/\D/g, "").replace(/^33/, "0");
    const metaFidelite = (c) => (c.lignes || []).find((l) => l && l._meta === "fidelite") || null;
    function soldePoints(tel) {
      const n = normTel(tel);
      if (n.length < 8) return 0;
      return commandes.filter((c) => c.statut !== "annulee")
        .reduce((s, c) => { const m = metaFidelite(c);
          return m && normTel(m.telephone) === n
            ? s + (m.points_gagnes || 0) - (m.points_utilises || 0) : s; }, 0);
    }
    const tranchesPoints = () => slug === "food-716-b" && fideliteUtiliser
      ? Math.min(soldePoints(fideliteTel), Math.floor(totalBrut() / 100)) : 0;
    const reductionPoints = () => tranchesPoints() * 100;
    const totalPanier = () => Math.max(0, totalBrut() - reductionPoints());
    const fraisLivraison = () => totalBrut() >= 2500 ? 0 : 390;
    const nbArticles = () => panier.reduce((n, l) => n + l.qte, 0);

    function rendre() {
      if (!commerce) return;
      const cats = commerce.categories || [];
      const q = recherche.trim().toLowerCase();
      const suivies = commandesSuivies();
      if (suiviIndex >= suivies.length) suiviIndex = Math.max(0, suivies.length - 1);
      const suivi = suivies[suiviIndex] || null;
      const suiviRecent = suivies[suivies.length - 1] || null;
      const est716 = slug === "food-716" || slug === "food-716-b";

      const carteArticle = (c, i) => `
            <button class="article ${i.rupture ? "en-rupture" : ""}" ${i.rupture ? "disabled" : `data-article="${esc(c.id)}|${esc(i.id)}"`}>
              <img src="${esc(i.image || c.image || "")}" alt="${esc(i.name)}" loading="lazy">
              ${i.rupture ? `<span class="bandeau-rupture">RUPTURE — Victime de son succès !</span>` : ""}
              <span class="corps" style="display:block">
                ${i.badge ? `<span class="badge-art">${esc(i.badge)}</span>` : ""}
                <h3>${esc(i.name)}</h3>
                <p>${esc(i.desc || (i.ingredients || []).slice(0, 5).join(", "))}</p>
                ${i.rupture ? "" : `<span class="f716-plus" aria-hidden="true">+</span>`}<span class="prix">${eur(i.priceCents)}${i.priceNote ? ` <small style="color:var(--muted)">${esc(i.priceNote)}</small>` : ""}</span>
              </span>
            </button>`;

      let corps = "";
      if (est716 && !q && !catSel) {
        corps = `<div class="f716-grille-cats">
          ${cats.map((c) => `
          <button class="f716-carte-cat" data-cat="${esc(c.id)}" aria-label="${esc(c.label)}">
            <img src="${esc(c.image || (c.items[0] && c.items[0].image) || "")}" alt="" loading="lazy">
            <span>${esc(c.label)}</span>
          </button>`).join("")}
        </div>`;
      } else {
        const visibles = cats
          .filter((c) => q || catSel === "tout" || c.id === catSel)
          .map((c) => ({ ...c, items: c.items.filter((i) =>
            !q || i.name.toLowerCase().includes(q) || (i.desc || "").toLowerCase().includes(q)) }))
          .filter((c) => c.items.length);
        corps = `
        ${est716 ? `<button class="f716-retour" id="retour-cats">← Toutes les catégories</button>` : `
        <div class="cats">
          <button class="cat-btn ${catSel === "tout" ? "sel" : ""}" data-cat="tout">Tout</button>
          ${cats.map((c) => `<button class="cat-btn ${catSel === c.id ? "sel" : ""}" data-cat="${esc(c.id)}">${esc(c.label)}</button>`).join("")}
        </div>`}
        ${visibles.length ? visibles.map((c) => `
          <h2 class="cat-titre">${esc(c.label)}</h2>
          ${c.note ? `<p class="cat-note">${esc(c.note)}</p>` : ""}
          <div class="articles">${c.items.map((i) => carteArticle(c, i)).join("")}</div>`).join("")
        : `<div class="vide"><p>Aucun plat ne correspond à votre recherche.</p></div>`}`;
      }

      const hero716 = `
      <div class="f716-hero">
        <img src="${esc(commerce.hero || "/assets/food716/hero.jpg")}" alt="">
        <div class="f716-hero-contenu">
          <h1 class="f716-titre">FOOD <span>716${slug === "food-716-b" ? " B" : ""}</span></h1>
          <p class="f716-presentation">Burgers, tacos, sandwichs, pizzas et paninis faits maison à Belfort. Composez votre plat, choisissez vos sauces, puis payez en ligne — ou, si vous êtes sur place, commandez à table avec votre numéro de table et réglez au comptoir.</p>
          <div class="f716-recherche">
            <span aria-hidden="true">⌕</span>
            <input id="recherche" type="search" placeholder="Rechercher un plat, un ingrédient…" value="${esc(recherche)}" aria-label="Rechercher un plat">
          </div>
          ${suiviRecent ? `<button class="f716-suivi-bandeau" id="voir-suivi"><span class="point"></span><span>Commande ${esc(suiviRecent.numero || "")} : ${(() => { const liv = metaLivraison(suiviRecent); if (liv && suiviRecent.statut === "servie") return "Livrée"; if (liv && liv.parti) return "En cours de livraison"; if (liv && suiviRecent.statut === "prete") return "Prête, le livreur arrive"; return {nouvelle:"Envoyée en cuisine",preparation:"En préparation",prete:"Prête à récupérer",servie:"Prête à récupérer",annulee:"Annulée"}[suiviRecent.statut] || esc(suiviRecent.statut); })()}<br>${suivies.length > 1 ? suivies.length + " commandes suivies · " : ""}Cliquez ici pour suivre vos commandes</span></button>` : ""}
        </div>
      </div>`;

      app.innerHTML = `
      ${bandeauDemo()}
      ${est716 ? hero716 : `
      <div class="topbar"><div class="wrap">
        <div><h1>${esc(commerce.nom).replace(/(\d+)$/, ' <span class="o">$1</span>')}</h1>
        <div class="infos">${esc(commerce.infos || "")}</div></div>
        ${commerce.telephone ? `<a class="btn btn-orange" style="padding:11px 18px" href="tel:${esc(commerce.telephone.replace(/\s/g, ""))}">Appeler</a>` : ""}
      </div></div>
      <div class="hero-commerce"><img src="${esc(commerce.hero)}" alt="${esc(commerce.nom)}">
        <div class="sur"><div class="wrap" style="padding:0">
          <span class="chip">Nouveau ! Commande en ligne et à table</span>
          <h2 class="f716-hero-titre">Commandez en ligne chez <span class="o">${esc(commerce.nom)}</span></h2>
          <div class="f716-hero-sous">${esc(commerce.infos || "")}</div>
        </div></div>
      </div>`}
      <div class="wrap ${est716 ? "f716-wrap" : ""}" style="padding-bottom:120px">
        ${!est716 && suivi ? blocSuivis() : ""}
        ${est716 && catSel && suivi ? blocSuivis() : ""}
        ${!est716 ? `<input class="recherche" id="recherche" type="search" placeholder="Rechercher un plat, un burger, une pizza…" value="${esc(recherche)}">` : ""}
        ${slug === "food-716-b" ? `<div class="f716-infos-b">${normTel(fideliteTel).length >= 8
          ? `<span style="font-size:1.25rem;font-weight:900;color:#fff">⭐ Vous avez ${soldePoints(fideliteTel)} point${soldePoints(fideliteTel) > 1 ? "s" : ""}</span><br>1 point = 1 € offert, à utiliser dans votre panier.`
          : `⭐ Gagnez des points à chaque commande : 10 € d'achat = 1 point · 1 point = 1 € offert, avec votre numéro de téléphone, sans compte.`}<br>🛵 Livraison 3,90 € · <strong>offerte dès 25 € d'achat</strong></div>` : ""}
        ${corps}
        <p style="color:var(--muted);text-align:center;margin-top:44px;font-size:.9rem">
          Menu digital créé par <a href="/" style="font-weight:800;color:var(--orange)">Menu2Poche</a> · Prix et allergènes validés par le commerçant.</p>
      </div>
      ${panier.length ? `<button class="barre-panier" id="voir-panier">
        <span>Voir mon panier · ${nbArticles()} article${nbArticles() > 1 ? "s" : ""}</span><span>${eur(totalPanier())}</span></button>` : ""}`;

      const champ = app.querySelector("#recherche");
      if (champ) champ.addEventListener("input", () => {
        recherche = champ.value;
        const pos = champ.selectionStart;
        rendre();
        const c2 = app.querySelector("#recherche");
        c2.focus(); try { c2.setSelectionRange(pos, pos); } catch {}
      });
      app.querySelectorAll("[data-cat]").forEach((b) =>
        b.addEventListener("click", () => { catSel = b.dataset.cat; rendre(); window.scrollTo({top:0}); }));
      const retour = app.querySelector("#retour-cats");
      if (retour) retour.addEventListener("click", () => { catSel = null; recherche = ""; rendre(); window.scrollTo({top:0}); });
      const voirSuivi = app.querySelector("#voir-suivi");
      if (voirSuivi) voirSuivi.addEventListener("click", () => {
        if (!catSel) catSel = cats[0] && cats[0].id;
        rendre();
      });
      app.querySelectorAll("[data-article]").forEach((b) =>
        b.addEventListener("click", () => {
          const [catId, itemId] = b.dataset.article.split("|");
          const cat = cats.find((c) => c.id === catId);
          const item = cat.items.find((i) => i.id === itemId);
          ouvrirArticle(cat, item);
        }));
      const vp = app.querySelector("#voir-panier");
      if (vp) vp.addEventListener("click", ouvrirPanier);
      const fermerSuivi = app.querySelector("#fermer-suivi");
      if (fermerSuivi) fermerSuivi.addEventListener("click", () => {
        // Ferme uniquement la commande affichée, les autres restent suivies.
        const suivies = commandesSuivies();
        const cmd = suivies[suiviIndex];
        if (cmd) suiviIds = suiviIds.filter((id) => id !== cmd.id);
        suiviIndex = Math.max(0, Math.min(suiviIndex, commandesSuivies().length - 1));
        sauverSuivis(); rendre();
      });
      const allerSuivi = (i) => {
        const n = commandesSuivies().length;
        suiviIndex = Math.max(0, Math.min(n - 1, i));
        rendre();
      };
      const prec = app.querySelector("#suivi-prec");
      if (prec) prec.addEventListener("click", () => allerSuivi(suiviIndex - 1));
      const suiv = app.querySelector("#suivi-suiv");
      if (suiv) suiv.addEventListener("click", () => allerSuivi(suiviIndex + 1));
      app.querySelectorAll("[data-suivi-index]").forEach((b) =>
        b.addEventListener("click", () => allerSuivi(Number(b.dataset.suiviIndex))));
      const carrousel = app.querySelector("#suivi-carrousel");
      if (carrousel && commandesSuivies().length > 1) {
        let departX = null;
        carrousel.addEventListener("touchstart", (e) => {
          departX = e.changedTouches[0].clientX;
        }, { passive: true });
        carrousel.addEventListener("touchend", (e) => {
          if (departX === null) return;
          const dx = e.changedTouches[0].clientX - departX;
          departX = null;
          if (Math.abs(dx) < 45) return;
          allerSuivi(suiviIndex + (dx < 0 ? 1 : -1));
        }, { passive: true });
      }
      initialiserCarteSuivi();
    }

    const metaLivraison = (c) => (c.lignes || []).find((l) => l && l._meta === "livraison") || null;

    // ----- Suivi GPS du livreur, comme Uber Eats -----
    // La position arrive dans la méta livraison (liv.gps) via Supabase.
    function chargerLeaflet() {
      if (window.L) return Promise.resolve(window.L);
      if (!leafletPromise) {
        leafletPromise = new Promise((resolve, reject) => {
          const css = document.createElement("link");
          css.rel = "stylesheet";
          css.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
          document.head.appendChild(css);
          const js = document.createElement("script");
          js.src = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
          js.onload = () => resolve(window.L);
          js.onerror = () => { leafletPromise = null; reject(new Error("Leaflet indisponible")); };
          document.head.appendChild(js);
        });
      }
      return leafletPromise;
    }
    const positionLivreur = (liv) => {
      const g = liv && liv.gps;
      return g && Number.isFinite(g.lat) && Number.isFinite(g.lng) ? g : null;
    };
    function textePosition(liv, coordsClient) {
      const g = positionLivreur(liv);
      if (!g) return "";
      const maj = g.maj_a ? new Date(g.maj_a) : null;
      let texte = "🛵 Votre livreur est en route";
      if (coordsClient) {
        const R = 6371, rad = (d) => d * Math.PI / 180;
        const dLat = rad(coordsClient.lat - g.lat), dLng = rad(coordsClient.lng - g.lng);
        const a = Math.sin(dLat / 2) ** 2
          + Math.cos(rad(g.lat)) * Math.cos(rad(coordsClient.lat)) * Math.sin(dLng / 2) ** 2;
        const km = 2 * R * Math.asin(Math.sqrt(a));
        texte += km < 1 ? ` · à environ ${Math.max(50, Math.round(km * 1000 / 50) * 50)} m de chez vous`
          : ` · à environ ${km.toFixed(1).replace(".", ",")} km de chez vous`;
      }
      if (maj && !isNaN(maj)) {
        const ageS = Math.round((Date.now() - maj.getTime()) / 1000);
        texte += ageS > 90
          ? ` · dernière position reçue il y a ${Math.round(ageS / 60)} min`
          : ` · position mise à jour à ${maj.toLocaleTimeString("fr-FR")}`;
      }
      return texte;
    }
    // Bloc carte / messages GPS dans le suivi, seulement en cours de livraison.
    function blocCarteLivraison(cmd, liv) {
      if (!liv || !liv.parti || cmd.statut !== "prete") return "";
      const g = liv.gps || {};
      if (g.statut === "refuse") return `<p class="suivi-carte-msg">📍 Le livreur n'a pas activé le GPS : pas de carte en direct cette fois, mais votre commande est bien en cours de livraison.</p>`;
      if (g.statut === "indisponible" && !positionLivreur(liv)) return `<p class="suivi-carte-msg">📍 Signal GPS du livreur indisponible pour l'instant : pas de carte en direct, mais votre commande est bien en cours de livraison.</p>`;
      const pos = positionLivreur(liv);
      if (!pos) return `<p class="suivi-carte-msg">📍 En cours de livraison — position du livreur en attente… La carte apparaîtra dès que son GPS enverra sa position.</p>`;
      return `<div class="suivi-carte" data-carte-livraison="${esc(cmd.id)}" role="img"
          aria-label="Carte en direct de la position de votre livreur"></div>
        <p class="suivi-carte-msg" data-gps-texte>${esc(textePosition(liv, null))}</p>`;
    }
    function geocoderAdresse(liv) {
      const adresse = [liv.adresse, liv.code_postal, liv.ville].filter(Boolean).join(", ");
      if (!adresse) return Promise.resolve(null);
      if (adresse in geocodages) return Promise.resolve(geocodages[adresse]);
      const p = fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=fr&q="
          + encodeURIComponent(adresse))
        .then((r) => r.json())
        .then((res) => {
          const coords = res && res[0]
            ? { lat: parseFloat(res[0].lat), lng: parseFloat(res[0].lon) } : null;
          geocodages[adresse] = coords && Number.isFinite(coords.lat) ? coords : null;
          return geocodages[adresse];
        })
        .catch(() => { geocodages[adresse] = null; return null; });
      geocodages[adresse] = p;
      return p;
    }
    async function initialiserCarteSuivi() {
      const el = app.querySelector("[data-carte-livraison]");
      if (!el) {
        if (carteSuivi) { try { carteSuivi.map.remove(); } catch {} carteSuivi = null; }
        return;
      }
      const cmd = commandesSuivies().find((c) => c.id === el.dataset.carteLivraison);
      const liv = cmd && metaLivraison(cmd);
      const pos = positionLivreur(liv);
      if (!cmd || !pos) return;
      if (carteSuivi && carteSuivi.el === el) { majPositionCarte(cmd); return; }
      let L;
      try { L = await chargerLeaflet(); } catch { return; }
      if (!el.isConnected) return; // re-rendu entre-temps
      if (carteSuivi) { try { carteSuivi.map.remove(); } catch {} carteSuivi = null; }
      const map = L.map(el, { scrollWheelZoom: false }).setView([pos.lat, pos.lng], 15);
      // Fond moderne Plan IGN v2 (gratuit sans clé, attribution IGN).
      L.tileLayer(
        "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0"
        + "&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png"
        + "&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
        { maxZoom: 19, detectRetina: true,
          attribution: '&copy; <a href="https://cartes.gouv.fr" target="_blank" rel="noopener">IGN</a>' }
      ).addTo(map);
      const icone = (emoji) => L.divIcon({ className: "marqueur-carte",
        html: `<span>${emoji}</span>`, iconSize: [40, 40], iconAnchor: [20, 20] });
      const marqueurLivreur = L.marker([pos.lat, pos.lng], { icon: icone("🛵") })
        .addTo(map).bindPopup("Votre livreur");
      carteSuivi = { cmdId: cmd.id, el, map, marqueurLivreur, marqueurClient: null, coordsClient: null };
      setTimeout(() => map.invalidateSize(), 60);
      const coordsClient = await geocoderAdresse(liv);
      if (coordsClient && carteSuivi && carteSuivi.el === el) {
        carteSuivi.coordsClient = coordsClient;
        carteSuivi.marqueurClient = L.marker([coordsClient.lat, coordsClient.lng], { icon: icone("🏠") })
          .addTo(map).bindPopup("Votre adresse");
        const actuel = commandesSuivies().find((c) => c.id === cmd.id);
        const posActuelle = positionLivreur(actuel && metaLivraison(actuel)) || pos;
        map.fitBounds([[posActuelle.lat, posActuelle.lng], [coordsClient.lat, coordsClient.lng]],
          { padding: [36, 36], maxZoom: 16 });
        majPositionCarte(actuel || cmd);
      }
    }
    // Mise à jour du marqueur sans re-rendre toute la page (évite le
    // clignotement de la carte à chaque position reçue).
    function majPositionCarte(cmd) {
      if (!carteSuivi || !cmd || carteSuivi.cmdId !== cmd.id) return false;
      const liv = metaLivraison(cmd);
      const pos = positionLivreur(liv);
      if (!pos || !carteSuivi.el.isConnected) return false;
      carteSuivi.marqueurLivreur.setLatLng([pos.lat, pos.lng]);
      if (!carteSuivi.map.getBounds().contains([pos.lat, pos.lng])) {
        carteSuivi.map.panTo([pos.lat, pos.lng]);
      }
      const texte = app.querySelector("[data-gps-texte]");
      if (texte) texte.textContent = textePosition(liv, carteSuivi.coordsClient);
      return true;
    }
    // Signature sans les coordonnées GPS : distingue un simple
    // déplacement du livreur d'un vrai changement de commande.
    const signatureSansPosition = (cs) => JSON.stringify(cs.map((c) => ({
      ...c,
      lignes: (c.lignes || []).map((l) => l && l._meta === "livraison" && l.gps
        ? { ...l, gps: { statut: l.gps.statut || "" } } : l),
    })));

    function textePreparation(cmd) {
      if (cmd.statut !== "preparation") return "";
      const meta = (cmd.lignes || []).find((l) => l && l._meta === "preparation");
      if (!meta || !meta.minutes) return "";
      const debut = new Date(meta.debut || cmd.created_at).getTime();
      const preteA = new Date(debut + meta.minutes * 60000);
      const reste = Math.ceil((preteA.getTime() - Date.now()) / 60000);
      const hh = String(preteA.getHours()).padStart(2, "0");
      const mm = String(preteA.getMinutes()).padStart(2, "0");
      const texte = reste > 0
        ? `En préparation — prête dans environ ${reste} minute${reste > 1 ? "s" : ""} (vers ${hh}:${mm}).`
        : "En préparation — prête d'un moment à l'autre.";
      return `<p class="suivi-prep">⏱ ${texte}</p>`;
    }

    // Carrousel de suivi : une carte par commande, swipe gauche/droite
    // ou clic sur les traits indicateurs. Pas d'indicateurs si une seule.
    function blocSuivis() {
      const suivies = commandesSuivies();
      if (!suivies.length) return "";
      if (suiviIndex >= suivies.length) suiviIndex = suivies.length - 1;
      const cmd = suivies[suiviIndex];
      return `<div id="suivi-carrousel">
        ${suivies.length > 1 ? `<div class="suivi-nav">
          <button class="suivi-fleche" id="suivi-prec" aria-label="Commande précédente" ${suiviIndex === 0 ? "disabled" : ""}>‹</button>
          <div class="suivi-traits">${suivies.map((c, i) =>
            `<button class="suivi-trait ${i === suiviIndex ? "sel" : ""}" data-suivi-index="${i}"
              aria-label="Commande ${i + 1} sur ${suivies.length} : ${esc(c.numero || "")}"></button>`).join("")}</div>
          <button class="suivi-fleche" id="suivi-suiv" aria-label="Commande suivante" ${suiviIndex === suivies.length - 1 ? "disabled" : ""}>›</button>
        </div>
        <p class="suivi-compteur">Commande ${suiviIndex + 1} / ${suivies.length} · ${esc(cmd.numero || "")} — glissez pour changer de commande</p>` : ""}
        ${blocSuivi(cmd)}
      </div>`;
    }

    function blocSuivi(cmd) {
      const liv = metaLivraison(cmd);
      const terminee = cmd.statut === "servie" || cmd.statut === "annulee";
      const etapes = liv ? ["nouvelle", "preparation", "prete", "livreur", "livree"]
                         : ["nouvelle", "preparation", "prete"];
      const libelles = { nouvelle: "Envoyée en cuisine", preparation: "En préparation", prete: "Prête",
        livreur: "En cours de livraison", livree: "Livrée" };
      const idx = liv
        ? (cmd.statut === "servie" ? 4 : cmd.statut === "prete" ? (liv.parti ? 3 : 2) : etapes.indexOf(cmd.statut))
        : (cmd.statut === "servie" ? 2 : etapes.indexOf(cmd.statut));
      return `<div class="carte" style="margin-top:22px;border-color:var(--orange)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
          <h3 style="margin:0">Commande ${esc(cmd.numero || "")} — ${eur(cmd.total_cents)}${terminee ? ` <span class="suivi-terminee">${cmd.statut === "annulee" ? "Annulée" : liv ? "Livrée ✓" : "Terminée ✓"}</span>` : ""}</h3>
          <button class="btn btn-ghost" id="fermer-suivi" style="padding:8px 16px">${terminee ? "Fermer" : "Masquer"}</button>
        </div>
        ${cmd.statut === "annulee" ? `<div class="erreur">Cette commande a été annulée. Merci de voir avec le comptoir.</div>` : `
        <div class="suivi-etapes">${etapes.map((e, i) => `
          <div class="etape ${i <= idx ? "fait" : ""}"><div class="rond">${i <= idx ? "✓" : i + 1}</div><span class="etape-libelle">${libelles[e]}</span></div>`).join("")}
        </div>
        ${textePreparation(cmd)}
        ${blocCarteLivraison(cmd, liv)}
        ${liv && liv.code_confirmation && cmd.statut !== "servie" ? `<div class="code-remise"><span class="code-remise-titre">🔑 Votre code de confirmation</span><strong class="code-remise-chiffres">${esc(liv.code_confirmation)}</strong><span>Donnez ce code au livreur à la réception de votre commande.</span></div>` : ""}
        <p style="color:var(--muted);margin:0">${liv
          ? `🛵 Livraison : ${esc(liv.adresse)}, ${esc(liv.code_postal || "")} ${esc(liv.ville)} · ${cmd.statut === "servie" ? "Livrée, bon appétit !" : liv.parti ? "Le livreur est en route !" : (liv.frais_cents ? `Payée en ligne, livraison ${eur(liv.frais_cents)} incluse.` : "Payée en ligne, livraison offerte.")}`
          : cmd.type === "sur_place"
          ? `Table ${esc(cmd.table_numero)} · ${cmd.paiement_statut === "payee_comptoir" ? "Payée au comptoir, merci !" : "À régler au comptoir."}`
          : "Commande payée en ligne. Présentez votre numéro au comptoir."}</p>`}
      </div>`;
    }

    function ouvrirArticle(cat, item) {
      const choix = { sauces: [], sansSauce: false, sans: [], groupes: {}, qte: 1 };
      (item.groups || []).forEach((g) => { choix.groupes[g.id] = g.min > 0 ? [g.choices[0].label] : []; });
      const modal = ouvrirModal("");
      function prixUnitaire() {
        let p = item.priceCents;
        (item.groups || []).forEach((g) => (choix.groupes[g.id] || []).forEach((label) => {
          const c = g.choices.find((x) => x.label === label);
          if (c) p += c.deltaCents;
        }));
        return p;
      }
      function rendreModal() {
        modal.innerHTML = `
        <button class="fermer" id="m-fermer" aria-label="Fermer">×</button>
        <img class="hero-art" src="${esc(item.image || cat.image || "")}" alt="${esc(item.name)}">
        <h2>${esc(item.name)}</h2>
        <p style="color:var(--muted);line-height:1.55">${esc(item.desc || (item.ingredients || []).join(", "))}</p>
        <div style="font-weight:800;color:var(--orange);font-size:1.25rem">${eur(item.priceCents)}${item.priceNote ? ` <small style="color:var(--muted);font-size:.9rem">${esc(item.priceNote)}</small>` : ""}</div>

        ${(item.groups || []).map((g) => `
        <div class="groupe"><h3>${esc(g.label)} ${g.required ? "*" : ""}</h3>
          <p class="aide">${g.min === g.max ? `Choisissez ${g.min} option${g.min > 1 ? "s" : ""}.` : `Entre ${g.min} et ${g.max} choix.`}</p>
          <div class="pastilles">${g.choices.map((c) => `
            <button class="pastille ${(choix.groupes[g.id] || []).includes(c.label) ? "sel" : ""}"
              data-groupe="${esc(g.id)}" data-choix="${esc(c.label)}">${esc(c.label)}${c.deltaCents ? ` +${eur(c.deltaCents)}` : ""}</button>`).join("")}
          </div>
        </div>`).join("")}

        ${item.sauceRequired ? `
        <div class="groupe"><h3>Vos sauces *</h3>
          <p class="aide">Choisissez 1 ou 2 sauces, ou « Sans sauce ».</p>
          <div class="pastilles">
            <button class="pastille ${choix.sansSauce ? "sel" : ""}" id="sans-sauce">Sans sauce</button>
            ${(commerce.sauces || []).map((s) => `
            <button class="pastille ${choix.sauces.includes(s) ? "sel" : ""}" data-sauce="${esc(s)}">${esc(s)}</button>`).join("")}
          </div>
        </div>` : ""}

        ${(item.ingredients || []).length ? `
        <div class="groupe"><h3>Retirer un ingrédient</h3>
          <p class="aide">Touchez ce que vous ne voulez pas : il sera affiché en rouge « SANS … » pour la cuisine.</p>
          <div class="pastilles">${item.ingredients.map((ing) => `
            <button class="pastille sans ${choix.sans.includes(ing) ? "sel" : ""}" data-sans="${esc(ing)}">${choix.sans.includes(ing) ? "SANS " : ""}${esc(ing)}</button>`).join("")}
          </div>
        </div>` : ""}

        <div id="m-erreur"></div>
        <div style="display:flex;gap:14px;align-items:center;margin-top:24px">
          <span class="qte"><button id="q-moins">−</button><strong>${choix.qte}</strong><button id="q-plus">+</button></span>
          <button class="btn btn-orange" id="m-ajouter" style="flex:1">Ajouter au panier · ${eur(prixUnitaire() * choix.qte)}</button>
        </div>`;
        modal.querySelector("#m-fermer").addEventListener("click", fermerModal);
        modal.querySelectorAll("[data-groupe]").forEach((b) => b.addEventListener("click", () => {
          const g = item.groups.find((x) => x.id === b.dataset.groupe);
          const sel = choix.groupes[g.id] || [];
          if (sel.includes(b.dataset.choix)) {
            if (sel.length > g.min) choix.groupes[g.id] = sel.filter((x) => x !== b.dataset.choix);
          } else if (g.max === 1) choix.groupes[g.id] = [b.dataset.choix];
          else if (sel.length < g.max) choix.groupes[g.id] = [...sel, b.dataset.choix];
          else toast(`Maximum ${g.max} choix pour ${g.label.toLowerCase()}.`);
          rendreModal();
        }));
        const ss = modal.querySelector("#sans-sauce");
        if (ss) ss.addEventListener("click", () => {
          choix.sansSauce = !choix.sansSauce;
          if (choix.sansSauce) choix.sauces = [];
          rendreModal();
        });
        modal.querySelectorAll("[data-sauce]").forEach((b) => b.addEventListener("click", () => {
          const s = b.dataset.sauce;
          if (choix.sauces.includes(s)) choix.sauces = choix.sauces.filter((x) => x !== s);
          else if (choix.sauces.length < 2) { choix.sauces.push(s); choix.sansSauce = false; }
          else { toast("2 sauces maximum par plat."); return; }
          rendreModal();
        }));
        modal.querySelectorAll("[data-sans]").forEach((b) => b.addEventListener("click", () => {
          const ing = b.dataset.sans;
          choix.sans = choix.sans.includes(ing) ? choix.sans.filter((x) => x !== ing) : [...choix.sans, ing];
          rendreModal();
        }));
        modal.querySelector("#q-moins").addEventListener("click", () => { choix.qte = Math.max(1, choix.qte - 1); rendreModal(); });
        modal.querySelector("#q-plus").addEventListener("click", () => { choix.qte = Math.min(20, choix.qte + 1); rendreModal(); });
        modal.querySelector("#m-ajouter").addEventListener("click", () => {
          for (const g of item.groups || []) {
            const n = (choix.groupes[g.id] || []).length;
            if (n < g.min) {
              modal.querySelector("#m-erreur").innerHTML =
                `<div class="erreur">Choisissez ${g.min} option${g.min > 1 ? "s" : ""} pour « ${esc(g.label)} ».</div>`;
              return;
            }
          }
          if (item.sauceRequired && !choix.sansSauce && choix.sauces.length === 0) {
            modal.querySelector("#m-erreur").innerHTML =
              `<div class="erreur">Choisissez au moins une sauce, ou « Sans sauce ».</div>`;
            return;
          }
          const options = [];
          (item.groups || []).forEach((g) => (choix.groupes[g.id] || []).forEach((label) => {
            if (label !== "Seul") options.push(label);
          }));
          panier.push({
            nom: item.name, qte: choix.qte, prix_cents: prixUnitaire(),
            options, sauces: choix.sansSauce ? ["Sans sauce"] : [...choix.sauces], sans: [...choix.sans],
          });
          sauverPanier();
          if (!suggestionVue) { suggestionVue = true; ouvrirSuggestion(); }
          else { fermerModal(); toast(`${item.name} ajouté au panier.`); rendre(); }
        });
      }
      rendreModal();
    }

    // Suggestion en rotation aléatoire : desserts, wings, tenders,
    // frites cheddar, nuggets et boissons du vrai menu.
    // Pas de boisson si un menu (boisson incluse) ou une boisson
    // est déjà au panier ; jamais un produit déjà au panier ni en rupture.
    function articleSuggestion() {
      const toutes = (commerce.categories || []).flatMap((c) => c.items.map((i) => ({ cat: c, item: i })));
      const estBoisson = (nom) => /canette|bouteille|boisson|coca|fanta|sprite|oasis|ice tea|eau/i.test(nom);
      const menuAuPanier = panier.some((l) => (l.options || []).some((o) => /en menu/i.test(o)));
      const boissonAuPanier = panier.some((l) => estBoisson(l.nom));
      const nomsPanier = new Set(panier.map((l) => l.nom));
      const pool = toutes.filter((x) => {
        if (x.item.rupture || nomsPanier.has(x.item.name)) return false;
        const sugg = /wings|tenders|nuggets|frites cheddar|tiramisu|tarte|milkshake/i.test(x.item.name)
          || estBoisson(x.item.name);
        if (!sugg) return false;
        if (estBoisson(x.item.name) && (menuAuPanier || boissonAuPanier)) return false;
        return true;
      });
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function ouvrirSuggestion() {
      const s = articleSuggestion();
      if (!s) { fermerModal(); rendre(); return; }
      const modal = ouvrirModal(`
        <button class="fermer" id="s-fermer" aria-label="Fermer">×</button>
        <h2>Et avec ça ?</h2>
        <p style="color:var(--muted)">Un petit plus pour accompagner votre commande ?</p>
        <div class="choix" style="margin-top:18px">
          <img class="vignette" src="${esc(s.item.image || s.cat.image || "")}" alt="">
          <span class="grow"><span class="titre-choix">${esc(s.item.name)}</span>
          <span class="desc-choix" style="display:block">${eur(s.item.priceCents)}</span></span>
          <button class="btn btn-orange" id="s-ajouter" style="padding:11px 20px">Ajouter</button>
        </div>
        <button class="btn btn-ghost" id="s-non" style="width:100%">Non merci, continuer</button>`);
      const fin = () => { fermerModal(); rendre(); };
      modal.querySelector("#s-fermer").addEventListener("click", fin);
      modal.querySelector("#s-non").addEventListener("click", fin);
      modal.querySelector("#s-ajouter").addEventListener("click", () => {
        panier.push({ nom: s.item.name, qte: 1, prix_cents: s.item.priceCents, options: [], sauces: [], sans: [] });
        sauverPanier(); toast(`${s.item.name} ajouté au panier.`); fin();
      });
    }

    function lignesHtml() {
      return panier.map((l, i) => `
      <div class="ligne-panier">
        <div><strong>${l.qte} × ${esc(l.nom)}</strong>
          <div class="details">
            ${l.options.length ? esc(l.options.join(" · ")) + "<br>" : ""}
            ${l.sauces.length ? "Sauces : " + esc(l.sauces.join(", ")) + "<br>" : ""}
            ${l.sans.map((s) => `<span class="sans-rouge">SANS ${esc(s)}</span>`).join(" · ")}
          </div>
        </div>
        <div style="text-align:right"><strong>${eur(l.prix_cents * l.qte)}</strong><br>
          <button data-retirer="${i}" style="border:0;background:none;color:var(--rouge);font-weight:700;padding:4px 0">Retirer</button></div>
      </div>`).join("");
    }

    function ouvrirPanier() {
      const s = articleSuggestion();
      const modal = ouvrirModal(`
        <button class="fermer" id="p-fermer" aria-label="Fermer">×</button>
        <h2>Mon panier</h2>
        <div id="p-lignes">${lignesHtml()}</div>
        ${s ? `<div class="suggestion"><strong>Et avec ça ?</strong>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:8px">
            <span><span class="sugg-nom">${esc(s.item.name)}</span> · <span class="sugg-prix">${eur(s.item.priceCents)}</span></span>
            <button class="btn btn-orange" id="p-suggestion" style="padding:10px 18px">Ajouter</button>
          </div></div>` : ""}
        ${reductionPoints() ? `<div style="display:flex;justify-content:space-between;margin:14px 0 0;color:var(--orange);font-weight:800">
          <span>⭐ Points utilisés (${tranchesPoints()} point${tranchesPoints() > 1 ? "s" : ""})</span><span>−${eur(reductionPoints())}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:1.2rem;font-weight:800;margin:18px 0">
          <span>Total</span><span>${eur(totalPanier())}</span></div>
        <label class="champ">Votre prénom (optionnel)<input id="p-nom" autocomplete="name" placeholder="Pour vous appeler quand c'est prêt"></label>
        ${slug === "food-716-b" ? `
        <div style="border:2px solid var(--orange);border-radius:14px;padding:14px 16px;margin-bottom:16px">
          <h3 style="margin:0 0 6px">⭐ Points de fidélité</h3>
          <p style="color:var(--muted);margin:0 0 12px">10 € d'achat = 1 point · 1 point = 1 € offert. Sans compte : votre numéro de téléphone suffit.</p>
          <label class="champ">Votre téléphone<input id="fid-tel" type="tel" autocomplete="tel" placeholder="06 12 34 56 78" value="${esc(fideliteTel)}"></label>
          <div id="fid-solde" style="font-weight:800;margin-bottom:8px">${fideliteTel ? `Vous avez ${soldePoints(fideliteTel)} point${soldePoints(fideliteTel) > 1 ? "s" : ""}.` : ""}</div>
          <label style="display:flex;gap:10px;align-items:center;font-weight:700;cursor:pointer">
            <input type="checkbox" id="fid-utiliser" ${fideliteUtiliser ? "checked" : ""} style="width:22px;height:22px">
            Utiliser mes points en réduction (1 point = 1 €)
          </label>
          <p style="color:var(--muted);margin:10px 0 0">Cette commande vous fera gagner ${Math.floor(totalPanier() / 1000)} point${Math.floor(totalPanier() / 1000) > 1 ? "s" : ""} après paiement.</p>
        </div>` : ""}
        <button class="btn btn-orange" id="p-payer" style="width:100%;margin-bottom:12px">Commander et payer en ligne · ${eur(totalPanier())}</button>
        ${slug === "food-716-b" ? `
        <div style="border-top:2px solid var(--gris2);padding-top:18px;margin-bottom:18px">
          <h3 style="margin:0 0 6px">🛵 Se faire livrer</h3>
          <p style="color:var(--muted);margin:0 0 12px">Le livreur vous apporte votre commande. Livraison <strong>3,90 €</strong>, <strong>offerte dès 25 € d'achat</strong>.</p>
          ${totalBrut() >= 2500
            ? `<p style="font-weight:800;color:var(--orange);margin:0 0 12px">🎉 Livraison offerte !</p>`
            : `<p style="font-weight:800;margin:0 0 6px">Plus que ${eur(2500 - totalBrut())} pour la livraison offerte</p>
               <div style="height:10px;background:#333;border-radius:999px;overflow:hidden;margin-bottom:14px">
                 <div style="height:100%;width:${Math.min(100, Math.round(totalBrut() / 25))}%;background:var(--orange)"></div></div>`}
          <label class="champ">Votre nom *<input id="liv-nom" autocomplete="name" placeholder="Nom pour le livreur"></label>
          <label class="champ">Téléphone *<input id="liv-tel" type="tel" autocomplete="tel" placeholder="06 12 34 56 78"></label>
          <label class="champ">Adresse de livraison *<input id="liv-adresse" autocomplete="street-address" placeholder="12 rue des Lilas"></label>
          <div style="display:grid;grid-template-columns:1fr 2fr;gap:14px">
            <label class="champ">Code postal *<input id="liv-code-postal" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" placeholder="90000"></label>
            <label class="champ">Ville *<input id="liv-ville" autocomplete="address-level2" placeholder="Belfort"></label>
          </div>
          <label class="champ">Précisions (optionnel)<input id="liv-precisions" placeholder="Étage, code, repère…"></label>
          <div id="liv-erreur"></div>
          <button class="btn btn-orange" id="p-livraison" style="width:100%">Se faire livrer · payer en ligne · ${eur(totalPanier() + fraisLivraison())}${fraisLivraison() ? " (dont 3,90 € de livraison)" : " · livraison offerte"}</button>
        </div>` : ""}
        <div style="border-top:2px solid var(--gris2);padding-top:18px">
          <h3 style="margin:0 0 6px">Vous mangez sur place ?</h3>
          <p style="color:var(--muted);margin:0 0 12px">Commandez depuis votre table, payez au comptoir.</p>
          <label class="champ">Numéro de table *<input id="p-table" inputmode="numeric" placeholder="Ex. 12"></label>
          <div id="p-erreur"></div>
          <button class="btn btn-noir" id="p-surplace" style="width:100%">Manger sur place · envoyer en cuisine</button>
        </div>`);
      modal.querySelector("#p-fermer").addEventListener("click", fermerModal);
      modal.querySelectorAll("[data-retirer]").forEach((b) => b.addEventListener("click", () => {
        panier.splice(Number(b.dataset.retirer), 1); sauverPanier();
        if (!panier.length) { fermerModal(); rendre(); } else ouvrirPanier();
      }));
      const sug = modal.querySelector("#p-suggestion");
      if (sug) sug.addEventListener("click", () => {
        panier.push({ nom: s.item.name, qte: 1, prix_cents: s.item.priceCents, options: [], sauces: [], sans: [] });
        sauverPanier(); ouvrirPanier();
      });
      const fidTel = modal.querySelector("#fid-tel");
      if (fidTel) fidTel.addEventListener("input", () => {
        fideliteTel = fidTel.value;
        localStorage.setItem("m2p_fidelite_tel_" + slug, fideliteTel);
        const s = soldePoints(fideliteTel);
        modal.querySelector("#fid-solde").textContent =
          normTel(fideliteTel).length >= 8 ? `Vous avez ${s} point${s > 1 ? "s" : ""}.` : "";
      });
      const fidUse = modal.querySelector("#fid-utiliser");
      if (fidUse) fidUse.addEventListener("change", () => { fideliteUtiliser = fidUse.checked; ouvrirPanier(); });
      modal.querySelector("#p-payer").addEventListener("click", () => ouvrirPaiement(modal.querySelector("#p-nom").value.trim()));
      const btnLiv = modal.querySelector("#p-livraison");
      if (btnLiv) btnLiv.addEventListener("click", () => {
        const val = (id) => modal.querySelector("#" + id).value.trim();
        const liv = { nom: val("liv-nom") || modal.querySelector("#p-nom").value.trim(),
          telephone: val("liv-tel") || fideliteTel, adresse: val("liv-adresse"),
          code_postal: val("liv-code-postal").replace(/\s/g, ""),
          ville: val("liv-ville"), precisions: val("liv-precisions") };
        if (!liv.nom || !liv.telephone || !liv.adresse || !liv.ville) {
          modal.querySelector("#liv-erreur").innerHTML =
            `<div class="erreur">Pour la livraison, indiquez votre nom, votre téléphone, votre adresse et votre ville.</div>`;
          return;
        }
        if (!/^\d{5}$/.test(liv.code_postal)) {
          modal.querySelector("#liv-erreur").innerHTML =
            `<div class="erreur">Indiquez votre code postal à 5 chiffres.</div>`;
          modal.querySelector("#liv-code-postal").focus();
          return;
        }
        ouvrirPaiement(liv.nom, liv);
      });
      modal.querySelector("#p-surplace").addEventListener("click", async () => {
        const table = modal.querySelector("#p-table").value.trim();
        if (!table) {
          modal.querySelector("#p-erreur").innerHTML =
            `<div class="erreur">Indiquez votre numéro de table pour commander sur place.</div>`;
          modal.querySelector("#p-table").focus();
          return;
        }
        await envoyerCommande({
          type: "sur_place", table_numero: table,
          client_nom: modal.querySelector("#p-nom").value.trim(),
          paiement_statut: "non_payee", paiement_moyen: "",
        });
      });
    }

    function ouvrirPaiement(nom, livraison) {
      const modal = ouvrirModal(`
        <button class="fermer" id="pay-fermer" aria-label="Fermer">×</button>
        <h2>Paiement</h2>
        <div class="bandeau-demo" style="border-radius:12px;margin:14px 0">Paiement de démonstration — aucun argent réel n'est débité. Le vrai paiement Stripe sera branché à la mise en service.</div>
        ${livraison ? `<div style="display:flex;justify-content:space-between;margin:14px 0 0">
          <span>🛵 Frais de livraison</span><span>${fraisLivraison() ? eur(fraisLivraison()) : "Offerte 🎉"}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:1.2rem;font-weight:800;margin:14px 0">
          <span>Total à payer</span><span>${eur(totalPanier() + (livraison ? fraisLivraison() : 0))}</span></div>
        ${livraison ? `<p style="color:var(--muted);margin:0 0 14px">🛵 Livraison : ${esc(livraison.adresse)}, ${esc(livraison.code_postal || "")} ${esc(livraison.ville)}${fraisLivraison() ? ` · Plus que ${eur(2500 - totalBrut())} d'achat pour la livraison offerte.` : " · Livraison offerte dès 25 € d'achat."}</p>` : ""}
        <button class="btn btn-noir" id="pay-apple" style="width:100%;margin-bottom:10px"> Apple Pay (démo)</button>
        <button class="btn btn-ghost" id="pay-google" style="width:100%;margin-bottom:20px">G Pay · Google Pay (démo)</button>
        <h3 style="margin:0 0 6px">Ou par carte bancaire (démo)</h3>
        <p style="color:var(--muted);margin:0 0 14px">Pour tester, écrivez <strong>test</strong> dans les trois champs.</p>
        <label class="champ">Numéro de carte<input id="pay-numero" inputmode="numeric" placeholder="test" autocomplete="off"></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
          <label class="champ">Expiration<input id="pay-exp" placeholder="test" autocomplete="off"></label>
          <label class="champ">Code à 3 chiffres<input id="pay-cvc" placeholder="test" autocomplete="off"></label>
        </div>
        <div id="pay-erreur"></div>
        <button class="btn btn-orange" id="pay-carte" style="width:100%">Payer ${eur(totalPanier() + (livraison ? fraisLivraison() : 0))} (démo)</button>`);
      modal.querySelector("#pay-fermer").addEventListener("click", fermerModal);
      const payer = (moyen) => envoyerCommande({
        type: "en_ligne", table_numero: null, client_nom: nom,
        paiement_statut: "payee_en_ligne", paiement_moyen: moyen,
        livraison: livraison || null,
      });
      modal.querySelector("#pay-apple").addEventListener("click", () => payer("Apple Pay (démo)"));
      modal.querySelector("#pay-google").addEventListener("click", () => payer("Google Pay (démo)"));
      modal.querySelector("#pay-carte").addEventListener("click", () => {
        const ok = ["pay-numero", "pay-exp", "pay-cvc"]
          .every((id) => modal.querySelector("#" + id).value.trim().toLowerCase() === "test");
        if (!ok) {
          modal.querySelector("#pay-erreur").innerHTML =
            `<div class="erreur">Paiement démo : écrivez « test » dans les trois champs de la carte.</div>`;
          return;
        }
        payer("Carte bancaire (démo)");
      });
    }

    async function envoyerCommande(partiel) {
      const { livraison, ...reste } = partiel;
      const frais = livraison ? fraisLivraison() : 0;
      const lignes = [...panier];
      // Code de confirmation de remise (6 chiffres aléatoires) : affiché
      // en gros au client, le livreur le saisit dans sa page pour valider.
      const codeConfirmation = livraison
        ? String(Math.floor(100000 + Math.random() * 900000)) : null;
      if (livraison) lignes.push({ _meta: "livraison", ...livraison, frais_cents: frais,
        parti: false, code_confirmation: codeConfirmation });
      // Points crédités seulement sur commande payée en ligne (pas sur place non payée).
      const telFid = livraison ? livraison.telephone : fideliteTel;
      let pointsGagnes = 0;
      const reductionUtilisee = reductionPoints();
      if (slug === "food-716-b" && reste.paiement_statut === "payee_en_ligne" && normTel(telFid).length >= 8) {
        pointsGagnes = Math.floor(totalPanier() / 1000);
        lignes.push({ _meta: "fidelite", telephone: telFid, points_gagnes: pointsGagnes,
          points_utilises: tranchesPoints(), reduction_cents: reductionPoints() });
      }
      try {
        const cmd = await window.M2P.creerCommande({
          commerce_slug: slug, lignes, total_cents: totalPanier() + frais,
          statut: "nouvelle", ...reste,
        });
        fideliteUtiliser = false;
        panier = []; sauverPanier();
        if (!suiviIds.includes(cmd.id)) suiviIds.push(cmd.id);
        suiviIndex = suiviIds.length - 1;
        sauverSuivis();
        commandes = await window.M2P.listerCommandes(slug);
        const modal = ouvrirModal(`
          <div style="text-align:center;padding:14px 0">
            <div style="font-size:3.2rem">✓</div>
            <h2>${cmd.type === "sur_place" ? "Commande envoyée en cuisine" : "Commande confirmée"}</h2>
            <p style="color:var(--muted);line-height:1.6">
              Numéro <strong style="color:var(--texte)">${esc(cmd.numero || "")}</strong> · ${eur(cmd.total_cents)}<br>
              ${livraison
                ? `🛵 Livraison : ${esc(livraison.adresse)}, ${esc(livraison.code_postal || "")} ${esc(livraison.ville)}.<br>Payée en ligne (démo) · ${frais ? "livraison " + eur(frais) + " incluse" : "livraison offerte"}.`
                : cmd.type === "sur_place"
                ? `Table ${esc(cmd.table_numero)} · à régler au comptoir.`
                : "Payée en ligne (démo). Présentez votre numéro au comptoir."}
            </p>
            ${codeConfirmation ? `<div class="code-remise"><span class="code-remise-titre">🔑 Votre code de confirmation</span><strong class="code-remise-chiffres">${esc(codeConfirmation)}</strong><span>Donnez ce code au livreur à la réception de votre commande. Il reste affiché dans votre suivi.</span></div>` : ""}
            ${pointsGagnes || reductionUtilisee ? `<p style="font-weight:800;color:var(--orange)">⭐ ${pointsGagnes ? `+${pointsGagnes} point${pointsGagnes > 1 ? "s" : ""} de fidélité` : ""}${reductionUtilisee ? ` · −${eur(reductionUtilisee)} de points utilisés` : ""}</p>` : ""}
            <button class="btn btn-orange" id="ok-suivi" style="width:100%">Suivre ma commande</button>
          </div>`);
        modal.querySelector("#ok-suivi").addEventListener("click", () => { fermerModal(); rendre(); });
        rendre();
      } catch (e) {
        toast("L'envoi a échoué : " + (e.message || e));
      }
    }

    (async () => {
      try {
        commerce = await window.M2P.commerceParSlug(slug);
      } catch (e) {
        app.innerHTML = `<div class="vide"><h1>Menu indisponible</h1><p>${esc(e.message || e)}</p></div>`;
        return;
      }
      if (!commerce) {
        app.innerHTML = `<div class="vide"><h1>Commerce introuvable</h1>
          <p>L'adresse menu2poche.fr/${esc(slug)} ne correspond à aucun commerce.</p>
          <p><a class="btn btn-orange" href="/">Découvrir Menu2Poche</a></p></div>`;
        return;
      }
      document.title = commerce.nom + " — Menu et commande · Menu2Poche";
      commandes = await window.M2P.listerCommandes(slug).catch(() => []);
      rendre();
    })();

    const desabonner = window.M2P.surCommandes(slug, (cs) => {
      const avant = signatureSansPosition(commandes);
      commandes = cs;
      if (!commerce) return;
      if (signatureSansPosition(cs) === avant) {
        // Seule la position GPS du livreur a bougé : on déplace le
        // marqueur en place. Si la carte n'existe pas encore
        // (première position), on re-rend pour la créer.
        const suivies = commandesSuivies();
        const cmd = suivies[Math.min(suiviIndex, suivies.length - 1)];
        if (cmd && majPositionCarte(cmd)) return;
        if (!cmd || !positionLivreur(metaLivraison(cmd))) return;
      }
      rendre();
    });
    const minuteur = setInterval(() => {
      const suivi = commandesSuivies().find((c) => c.statut === "preparation");
      if (commerce && suivi
        && !document.getElementById("modal-fond")
        && !(document.activeElement && document.activeElement.id === "recherche")) rendre();
    }, 30000);
    return () => { desabonner(); clearInterval(minuteur); };
  };
})();
