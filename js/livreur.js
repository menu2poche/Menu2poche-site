// Espace livreur /:slug/livreur — commandes livraison prêtes ou
// en cours, itinéraire, appel client, confirmation de remise par
// le code à 6 chiffres affiché au client dans son suivi.
(function () {
  window.VueLivreur = function (app, slug) {
    if (slug === "food-716" || slug === "food-716-b") document.body.classList.add("f716");
    let commerce = null;
    let commandes = [];
    // Valeurs saisies / erreurs conservées entre re-rendus temps réel.
    const saisies = {};
    const erreurs = {};
    // Suivi GPS temps réel : watchPosition démarré au clic « Je pars »
    // (autorisation navigateur), position envoyée ~toutes les 12 s
    // dans la méta livraison, arrêt à la validation de la remise.
    let gpsWatchId = null;
    let gpsStatut = "inactif"; // inactif | attente | actif | refuse | indisponible
    let gpsDernierePosition = null;
    let gpsDernierEnvoi = 0;
    let gpsTimer = null;
    let gpsAutoTente = false;
    // Wake Lock : garde l'écran allumé pendant la course pour que la
    // position continue à partir chez le client (si le navigateur
    // le permet ; relâché automatiquement quand la page est cachée).
    let wakeLock = null;
    let wakeLockEnCours = false;
    let gpsPartageVoulu = false; // partage demandé (clic ou auto accordé)
    // Carte GPS intégrée (Leaflet + OpenStreetMap + itinéraire OSRM)
    // dans chaque livraison en cours : le livreur n'a pas besoin de
    // quitter la page, donc le partage de position reste actif.
    let leafletPromise = null;
    const cartesLivreur = {}; // cmdId -> { el, map, marqueurLivreur, marqueurClient, coordsClient, ligneRoute, ligneContour }
    const suiviAutoParCmd = {}; // cmdId -> bool (recentrage auto)
    const geocodages = {}; // adresse -> coords | null | Promise
    const routesCache = {}; // cmdId -> { latlngs, distanceM, dureeS, origine, a }

    const cleSession = "m2p_livreur_" + slug;
    const connecte = () => localStorage.getItem(cleSession) === "1";
    const metaLivraison = (c) => (c.lignes || []).find((l) => l && l._meta === "livraison") || null;

    function rendreCode(erreur) {
      app.innerHTML = `
      ${bandeauDemo()}
      <div class="ecran-code">
        <div style="font-size:3rem;margin-bottom:8px">🛵</div>
        <h1 style="margin:0 0 8px">Espace livreur</h1>
        <p style="color:var(--muted);line-height:1.55">${esc(commerce ? commerce.nom : slug)} — entrez votre code d'accès pour voir les livraisons.</p>
        ${erreur ? `<div class="erreur">${esc(erreur)}</div>` : ""}
        <form id="form-code">
          <input class="code-input" id="code" inputmode="numeric" autocomplete="off" placeholder="••••" aria-label="Code livreur">
          <button class="btn btn-orange" style="width:100%">Ouvrir mon espace livreur</button>
        </form>
      </div>`;
      app.querySelector("#form-code").addEventListener("submit", (e) => {
        e.preventDefault();
        const code = app.querySelector("#code").value.replace(/\D/g, "");
        if (commerce && code === String(commerce.code_commercant)) {
          localStorage.setItem(cleSession, "1");
          rendre();
        } else rendreCode("Code incorrect, réessayez.");
      });
      app.querySelector("#code").focus();
    }

    const commandesEnRoute = () => commandes.filter((c) => {
      const liv = metaLivraison(c);
      return liv && liv.parti && c.statut === "prete";
    });

    // Écrit le patch GPS dans la méta livraison des commandes en route
    // (relecture fraîche avant écriture pour ne rien écraser).
    async function majGpsCommandes(gps) {
      const fraiches = await window.M2P.listerCommandes(slug).catch(() => commandes);
      commandes = fraiches;
      for (const c of commandesEnRoute()) {
        const lignes = (c.lignes || []).map((l) =>
          l && l._meta === "livraison" ? { ...l, gps: { ...(l.gps || {}), ...gps } } : l);
        await window.M2P.majCommande(c.id, { lignes }).catch(() => {});
      }
    }

    async function envoyerPosition(force) {
      if (!gpsDernierePosition || !commandesEnRoute().length) return;
      const maintenant = Date.now();
      if (!force && maintenant - gpsDernierEnvoi < 12000) {
        if (!gpsTimer) gpsTimer = setTimeout(() => {
          gpsTimer = null; envoyerPosition(true);
        }, 12000 - (maintenant - gpsDernierEnvoi));
        return;
      }
      gpsDernierEnvoi = maintenant;
      await majGpsCommandes({ statut: "actif", ...gpsDernierePosition });
    }

    async function demanderWakeLock() {
      if (!navigator.wakeLock || wakeLock || wakeLockEnCours || document.hidden) return;
      wakeLockEnCours = true;
      try {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
        if (commerce && connecte()) rendre(); // afficher « écran maintenu allumé »
      } catch { wakeLock = null; }
      wakeLockEnCours = false;
    }
    function relacherWakeLock() {
      if (wakeLock) { try { wakeLock.release(); } catch {} wakeLock = null; }
    }

    function arreterGps() {
      if (gpsWatchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(gpsWatchId);
      gpsWatchId = null;
      if (gpsTimer) { clearTimeout(gpsTimer); gpsTimer = null; }
      gpsStatut = "inactif";
      gpsPartageVoulu = false;
      relacherWakeLock();
    }
    function arreterGpsSiPlusRien() {
      if (!commandesEnRoute().length && gpsWatchId !== null) arreterGps();
    }

    function demarrerGps() {
      gpsPartageVoulu = true;
      demanderWakeLock();
      if (gpsWatchId !== null) return;
      if (!navigator.geolocation) {
        gpsStatut = "indisponible";
        majGpsCommandes({ statut: "indisponible" });
        toast("GPS indisponible sur cet appareil : le client suivra les étapes sans carte.");
        rendre();
        return;
      }
      gpsStatut = "attente";
      gpsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          const premier = gpsStatut !== "actif";
          gpsStatut = "actif";
          gpsDernierePosition = {
            lat: pos.coords.latitude, lng: pos.coords.longitude,
            precision: Math.round(pos.coords.accuracy || 0),
            maj_a: new Date().toISOString(),
          };
          envoyerPosition(premier);
          if (premier) rendre(); else majCartesPosition();
        },
        (err) => {
          if (err.code === 1) { // autorisation refusée
            arreterGps();
            gpsStatut = "refuse";
            majGpsCommandes({ statut: "refuse" });
            toast("GPS refusé : le client ne verra pas la carte en direct, mais les étapes du suivi fonctionnent.");
            rendre();
          } else {
            gpsStatut = gpsDernierePosition ? "actif" : "indisponible";
            if (!gpsDernierePosition) majGpsCommandes({ statut: "indisponible" });
            rendre();
          }
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
      rendre();
    }

    // Commande marquée partie par le commerçant : si l'autorisation GPS
    // a déjà été accordée sur cet appareil, on démarre sans clic.
    // Sinon le bandeau propose un bouton « Activer le suivi GPS ».
    function verifierGpsAuto() {
      if (gpsAutoTente || gpsWatchId !== null || !commandesEnRoute().length) return;
      gpsAutoTente = true;
      try {
        navigator.permissions.query({ name: "geolocation" })
          .then((p) => { if (p.state === "granted") demarrerGps(); })
          .catch(() => {});
      } catch {}
    }

    // Au retour sur la page (après Waze / Google Maps / écran éteint) :
    // re-demander le Wake Lock, relancer le partage si besoin et
    // envoyer tout de suite une position fraîche au client.
    function surVisibilite() {
      if (document.hidden || !commandesEnRoute().length) return;
      demanderWakeLock();
      if (!gpsPartageVoulu || gpsStatut === "refuse") return;
      if (gpsWatchId === null) demarrerGps();
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            gpsStatut = "actif";
            gpsDernierePosition = {
              lat: pos.coords.latitude, lng: pos.coords.longitude,
              precision: Math.round(pos.coords.accuracy || 0),
              maj_a: new Date().toISOString(),
            };
            envoyerPosition(true);
            majCartesPosition();
          },
          () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
      }
    }

    const signatureSansPosition = (cs) => JSON.stringify(cs.map((c) => ({
      ...c,
      lignes: (c.lignes || []).map((l) => l && l._meta === "livraison" && l.gps
        ? { ...l, gps: { statut: l.gps.statut || "" } } : l),
    })));

    // ----- Carte GPS intégrée à la page livreur -----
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
    const distanceM = (a, b) => {
      const R = 6371000, rad = (d) => d * Math.PI / 180;
      const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
      const h = Math.sin(dLat / 2) ** 2
        + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(h));
    };
    const formatDistance = (m) => m < 1000
      ? `${Math.max(50, Math.round(m / 50) * 50)} m`
      : `${(m / 1000).toFixed(1).replace(".", ",")} km`;
    const formatDuree = (s) => {
      const min = Math.max(1, Math.round(s / 60));
      return min < 60 ? `environ ${min} min`
        : `environ ${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`;
    };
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
    function majInfoCarte(cmdId, texte) {
      const el = app.querySelector(`[data-carte-info="${cmdId}"]`);
      if (el) el.textContent = texte;
    }
    // Itinéraire routier OSRM (gratuit, sans clé), recalculé au plus
    // toutes les 25 s et seulement si le livreur a bougé d'au moins 80 m.
    async function calculerRoute(cmdId, force) {
      const carte = cartesLivreur[cmdId];
      if (!carte || !carte.coordsClient || !gpsDernierePosition) return;
      const cache = routesCache[cmdId];
      if (!force && cache) {
        if (Date.now() - cache.a < 25000) return;
        if (distanceM(cache.origine, gpsDernierePosition) < 80) return;
      }
      const o = gpsDernierePosition, d = carte.coordsClient;
      try {
        const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${o.lng},${o.lat};${d.lng},${d.lat}?overview=full&geometries=geojson`);
        const data = await r.json();
        const route = data && data.routes && data.routes[0];
        if (!route) throw new Error("pas de route");
        routesCache[cmdId] = {
          latlngs: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          distanceM: route.distance, dureeS: route.duration,
          origine: { lat: o.lat, lng: o.lng }, a: Date.now(),
        };
      } catch {
        // Repli honnête : distance à vol d'oiseau, pas de tracé.
        routesCache[cmdId] = {
          latlngs: null, distanceM: distanceM(o, d), dureeS: null,
          origine: { lat: o.lat, lng: o.lng }, a: Date.now(), volOiseau: true,
        };
      }
      dessinerRoute(cmdId);
    }
    function dessinerRoute(cmdId) {
      const carte = cartesLivreur[cmdId];
      const cache = routesCache[cmdId];
      if (!carte || !cache || !carte.el.isConnected) return;
      if (carte.ligneRoute) { carte.ligneRoute.remove(); carte.ligneRoute = null; }
      if (carte.ligneContour) { carte.ligneContour.remove(); carte.ligneContour = null; }
      if (cache.latlngs) {
        carte.ligneContour = window.L.polyline(cache.latlngs,
          { color: "#ffffff", weight: 9, opacity: .85 }).addTo(carte.map);
        carte.ligneRoute = window.L.polyline(cache.latlngs,
          { color: "#ff5a00", weight: 6, opacity: .95 }).addTo(carte.map);
        carte.marqueurLivreur.bringToFront();
        if (carte.marqueurClient) carte.marqueurClient.bringToFront();
      }
      majInfoCarte(cmdId, cache.volOiseau
        ? `🧭 ${formatDistance(cache.distanceM)} à vol d'oiseau jusqu'au client (itinéraire routier indisponible)`
        : `🧭 ${formatDistance(cache.distanceM)} · ${formatDuree(cache.dureeS)} jusqu'au client`);
    }
    // Position fraîche : déplace le marqueur sans re-rendre la page,
    // recentre si le suivi auto est actif, recalcule la route si besoin.
    function majCartesPosition() {
      if (!gpsDernierePosition) return;
      for (const cmdId of Object.keys(cartesLivreur)) {
        const carte = cartesLivreur[cmdId];
        if (!carte.el.isConnected) continue;
        carte.marqueurLivreur.setLatLng([gpsDernierePosition.lat, gpsDernierePosition.lng]);
        if (suiviAutoParCmd[cmdId] !== false
          && !carte.map.getBounds().pad(-0.22).contains([gpsDernierePosition.lat, gpsDernierePosition.lng])) {
          carte.map.panTo([gpsDernierePosition.lat, gpsDernierePosition.lng]);
        }
        calculerRoute(cmdId, false);
      }
    }
    function detruireCartes() {
      for (const cmdId of Object.keys(cartesLivreur)) {
        try { cartesLivreur[cmdId].map.remove(); } catch {}
        delete cartesLivreur[cmdId];
      }
    }
    async function initialiserCartesLivreur() {
      const els = app.querySelectorAll("[data-carte-livreur]");
      if (!els.length || !gpsDernierePosition) return;
      let L;
      try { L = await chargerLeaflet(); } catch {
        els.forEach((el) => majInfoCarte(el.dataset.carteLivreur,
          "🧭 Carte indisponible (connexion) : utilisez le bouton Itinéraire ci-dessous."));
        return;
      }
      for (const el of els) {
        const cmdId = el.dataset.carteLivreur;
        if (!el.isConnected || cartesLivreur[cmdId]) continue;
        const c = commandes.find((x) => x.id === cmdId);
        const liv = c && metaLivraison(c);
        if (!liv) continue;
        const map = L.map(el, { scrollWheelZoom: false })
          .setView([gpsDernierePosition.lat, gpsDernierePosition.lng], 16);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
        }).addTo(map);
        const icone = (emoji) => L.divIcon({ className: "marqueur-carte",
          html: `<span>${emoji}</span>`, iconSize: [40, 40], iconAnchor: [20, 20] });
        const marqueurLivreur = L.marker([gpsDernierePosition.lat, gpsDernierePosition.lng],
          { icon: icone("🛵") }).addTo(map).bindPopup("Vous");
        cartesLivreur[cmdId] = { el, map, marqueurLivreur, marqueurClient: null,
          coordsClient: null, ligneRoute: null, ligneContour: null };
        if (suiviAutoParCmd[cmdId] === undefined) suiviAutoParCmd[cmdId] = true;
        // Le livreur déplace la carte à la main : on coupe le suivi auto.
        map.on("dragstart", () => {
          suiviAutoParCmd[cmdId] = false;
          const btn = app.querySelector(`[data-suivi-auto="${cmdId}"]`);
          if (btn) btn.textContent = "🎯 Suivi auto : non";
        });
        setTimeout(() => map.invalidateSize(), 60);
        const coordsClient = await geocoderAdresse(liv);
        const carte = cartesLivreur[cmdId];
        if (!carte || carte.el !== el || !el.isConnected) continue;
        if (!coordsClient) {
          majInfoCarte(cmdId, "🧭 Adresse du client introuvable sur la carte : utilisez le bouton Itinéraire ci-dessous.");
          continue;
        }
        carte.coordsClient = coordsClient;
        carte.marqueurClient = L.marker([coordsClient.lat, coordsClient.lng],
          { icon: icone("🏠") }).addTo(map).bindPopup("Adresse du client");
        if (routesCache[cmdId]) dessinerRoute(cmdId);
        map.fitBounds([[gpsDernierePosition.lat, gpsDernierePosition.lng],
          [coordsClient.lat, coordsClient.lng]], { padding: [42, 42], maxZoom: 16 });
        calculerRoute(cmdId, !routesCache[cmdId]);
      }
    }

    function ouvrirChoixGPS(c) {
      const liv = metaLivraison(c);
      if (!liv) return;
      const adresseComplete = [liv.adresse, [liv.code_postal, liv.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ");
      if (!adresseComplete) return;
      const destination = encodeURIComponent(adresseComplete);
      const choix = [
        ["Google Maps", "https://www.google.com/maps/dir/?api=1&destination=" + destination],
        ["Waze", "https://waze.com/ul?q=" + destination + "&navigate=yes"],
        ["Apple Plans", "https://maps.apple.com/?daddr=" + destination],
      ];

      document.querySelector(".gps-fond")?.remove();
      const fond = document.createElement("div");
      fond.className = "modal-fond gps-fond";
      fond.setAttribute("role", "dialog");
      fond.setAttribute("aria-modal", "true");
      fond.setAttribute("aria-label", "Choisir votre GPS");
      fond.innerHTML = `<div class="modal gps-modal">
        <button class="fermer" type="button" aria-label="Fermer">×</button>
        <h2>🧭 Choisir votre GPS</h2>
        <p class="gps-adresse">📍 ${esc(adresseComplete)}</p>
        <div class="gps-choix">
          ${choix.map(([nom, lien]) => `<a class="btn btn-orange gps-option" href="${lien}" target="_blank" rel="noopener">${nom}</a>`).join("")}
        </div>
        <button class="btn btn-blanc gps-annuler" type="button">Annuler</button>
      </div>`;

      const fermer = () => {
        document.removeEventListener("keydown", surTouche);
        fond.remove();
      };
      const surTouche = (e) => { if (e.key === "Escape") fermer(); };
      fond.addEventListener("click", (e) => { if (e.target === fond) fermer(); });
      fond.querySelector(".fermer").addEventListener("click", fermer);
      fond.querySelector(".gps-annuler").addEventListener("click", fermer);
      fond.querySelectorAll(".gps-option").forEach((a) => a.addEventListener("click", fermer));
      document.addEventListener("keydown", surTouche);
      document.body.appendChild(fond);
      fond.querySelector(".gps-option").focus();
    }

    function carteLivraison(c) {
      const liv = metaLivraison(c);
      const tel = String(liv.telephone || "").replace(/[^+\d]/g, "");
      const payee = c.paiement_statut === "payee_en_ligne" || c.paiement_statut === "payee_comptoir";
      return `<div class="commande ${liv.parti ? "" : "nouvelle"}">
        <div class="entete">
          <strong style="font-size:1.25rem">${esc(c.numero || "")}</strong>
          <span class="statut st-${esc(c.statut)}">${liv.parti ? "En cours de livraison" : "Prête à partir"}</span>
          <span style="color:var(--muted);font-weight:700">${heure(c.created_at)}</span>
          <strong style="font-size:1.25rem">${eur(c.total_cents)}</strong>
        </div>
        <div class="livreur-adresse">
          <div class="livreur-nom">👤 ${esc(liv.nom || c.client_nom || "")}</div>
          <button class="livreur-rue livreur-adresse-lien" type="button" data-gps="${c.id}" aria-label="Ouvrir l'adresse dans un GPS">📍 ${esc(liv.adresse || "")}<br>${esc(liv.code_postal || "")} ${esc(liv.ville || "")}<span class="livreur-gps-indice">Toucher pour ouvrir le GPS</span></button>
          ${liv.precisions ? `<div class="livreur-precisions">Précisions : ${esc(liv.precisions)}</div>` : ""}
          <div class="livreur-precisions">${payee ? "✅ Déjà payée en ligne" : "💶 À encaisser à la livraison"} · Frais de livraison : ${liv.frais_cents ? eur(liv.frais_cents) : "offerte"}</div>
        </div>
        <ul>${(c.lignes || []).filter((l) => !l._meta).map((l) => `<li><strong>${l.qte} × ${esc(l.nom)}</strong>
          ${l.options && l.options.length ? `<br><span style="color:var(--muted)">${esc(l.options.join(" · "))}</span>` : ""}
          ${l.sauces && l.sauces.length ? `<br><span style="color:var(--muted)">Sauces : ${esc(l.sauces.join(", "))}</span>` : ""}
          ${l.sans && l.sans.length ? `<br>${l.sans.map((s) => `<span class="sans-rouge">SANS ${esc(s)}</span>`).join(" · ")}` : ""}
        </li>`).join("")}</ul>
        <div class="livreur-actions">
          <button class="btn btn-orange livreur-gros" type="button" data-gps="${c.id}">🧭 Itinéraire</button>
          ${tel ? `<a class="btn btn-blanc livreur-gros" href="tel:${esc(tel)}">📞 Appeler</a>` : ""}
          ${liv.parti ? "" : `<button class="btn btn-vert livreur-gros" data-partir="${c.id}">🛵 Je pars</button>`}
        </div>
        ${liv.parti ? (gpsDernierePosition ? `<div class="livreur-carte-bloc" data-carte-bloc="${c.id}">
          <div class="livreur-carte" data-carte-livreur="${c.id}" role="img"
            aria-label="Carte GPS intégrée : votre position et l'itinéraire jusqu'au client"></div>
          <div class="livreur-carte-controles">
            <button class="livreur-carte-btn" type="button" data-suivi-auto="${c.id}">🎯 Suivi auto : ${suiviAutoParCmd[c.id] === false ? "non" : "oui"}</button>
            <button class="livreur-carte-btn" type="button" data-plein-ecran="${c.id}">⛶ Plein écran</button>
          </div>
          <p class="livreur-carte-info" data-carte-info="${c.id}">🧭 Calcul de l'itinéraire jusqu'au client…</p>
        </div>` : `<p class="livreur-aide">🧭 ${gpsStatut === "refuse"
          ? "GPS refusé : pas de carte intégrée, utilisez le bouton Itinéraire ci-dessus."
          : "Carte GPS intégrée en attente de votre position…"}</p>`) : ""}
        ${liv.parti ? `<p class="livreur-aide">${gpsStatut === "actif"
          ? "📍 GPS actif : le client voit votre position en direct sur la carte. Gardez cette page ouverte pendant la livraison pour que le client suive votre position."
          : gpsStatut === "refuse"
          ? "📍 GPS refusé : le client suit les étapes sans carte. Vous pouvez réactiver le GPS dans les réglages du navigateur."
          : "📍 Suivi GPS en attente d'autorisation ou de signal."}</p>` : ""}
        <div class="livreur-remise">
          <label for="code-${c.id}">🔑 Code de confirmation du client (6 chiffres)</label>
          <div class="livreur-remise-ligne">
            <input id="code-${c.id}" class="livreur-code-input" data-code-remise="${c.id}"
              inputmode="numeric" autocomplete="off" maxlength="6" placeholder="••••••"
              value="${esc(saisies[c.id] || "")}" aria-label="Code de confirmation de la commande ${esc(c.numero || "")}">
            <button class="btn btn-orange livreur-gros" data-valider="${c.id}">Valider la remise</button>
          </div>
          ${erreurs[c.id] ? `<div class="erreur" style="margin-top:10px">${esc(erreurs[c.id])}</div>` : ""}
          <p class="livreur-aide">Demandez le code au client à la remise de la commande, puis validez.</p>
        </div>
      </div>`;
    }

    function rendre() {
      if (!commerce) return;
      if (!connecte()) return rendreCode();
      const jour = window.M2P.today();
      const duJour = commandes.filter((c) => (c.created_at || "").slice(0, 10) === jour);
      const livraisons = duJour.filter((c) => metaLivraison(c) && c.statut === "prete");
      const aPartir = livraisons.filter((c) => !metaLivraison(c).parti);
      const enRoute = livraisons.filter((c) => metaLivraison(c).parti);
      const livrees = duJour.filter((c) => metaLivraison(c) && c.statut === "servie").length;
      const enPrep = duJour.filter((c) => metaLivraison(c)
        && (c.statut === "nouvelle" || c.statut === "preparation")).length;

      detruireCartes();
      app.innerHTML = `
      ${bandeauDemo()}
      <div class="topbar"><div class="wrap">
        <div><h1>${esc(commerce.nom)} <span class="o">· Livreur</span></h1>
        <div class="infos">Livraisons en direct · ${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</div></div>
        <button class="btn btn-blanc" id="bouton-sortir" style="padding:11px 18px">Verrouiller</button>
      </div></div>
      <div class="wrap" style="padding-bottom:70px;max-width:760px">
        <div class="compteurs" style="grid-template-columns:repeat(3,1fr)">
          <div class="compteur orange"><div class="v">${aPartir.length}</div><div class="l">Prêtes à partir</div></div>
          <div class="compteur"><div class="v">${enRoute.length}</div><div class="l">En cours de livraison</div></div>
          <div class="compteur"><div class="v">${livrees}</div><div class="l">Livrées aujourd'hui</div></div>
        </div>
        ${enRoute.length ? `<div class="livreur-gps-bandeau">
          <span>${gpsStatut === "actif"
            ? `📍 <strong>GPS actif</strong> — le client voit votre position en direct${wakeLock ? " · écran maintenu allumé" : ""}. <strong>Gardez cette page ouverte pendant la livraison pour que le client suive votre position.</strong>`
            : gpsStatut === "refuse"
            ? "📍 <strong>GPS refusé</strong> — le client suit les étapes sans carte en direct."
            : gpsStatut === "indisponible"
            ? "📍 <strong>GPS indisponible</strong> pour l'instant — le client suit les étapes sans carte."
            : "📍 <strong>Suivi GPS</strong> — activez-le pour que le client voie votre position en direct, comme Uber Eats."}</span>
          ${gpsStatut !== "actif" ? `<button class="btn btn-orange" id="activer-gps" style="padding:12px 18px">📍 Activer le suivi GPS</button>` : ""}
        </div>` : ""}
        ${enPrep ? `<p style="color:#ffb37a;font-weight:700">⏱ ${enPrep} livraison${enPrep > 1 ? "s" : ""} encore en cuisine, elle${enPrep > 1 ? "s" : ""} apparaîtra${enPrep > 1 ? "ont" : ""} ici dès qu'elle${enPrep > 1 ? "s" : ""} sera prête.</p>` : ""}
        ${livraisons.length ? livraisons.map(carteLivraison).join("")
          : `<div class="vide"><p style="font-size:2.4rem;margin:0">🛵</p>
             <p>Aucune livraison prête pour l'instant.<br>Les commandes prêtes apparaîtront ici automatiquement.</p></div>`}
      </div>`;

      app.querySelector("#bouton-sortir").addEventListener("click", () => {
        arreterGps();
        localStorage.removeItem(cleSession); rendre();
      });
      const btnGps = app.querySelector("#activer-gps");
      if (btnGps) btnGps.addEventListener("click", demarrerGps);
      if (enRoute.length && gpsWatchId !== null) demanderWakeLock();
      verifierGpsAuto();
      app.querySelectorAll("[data-gps]").forEach((b) => b.addEventListener("click", () => {
        const c = commandes.find((x) => x.id === b.dataset.gps);
        if (c) ouvrirChoixGPS(c);
      }));
      initialiserCartesLivreur();
      app.querySelectorAll("[data-suivi-auto]").forEach((b) => b.addEventListener("click", () => {
        const cmdId = b.dataset.suiviAuto;
        suiviAutoParCmd[cmdId] = suiviAutoParCmd[cmdId] === false;
        b.textContent = `🎯 Suivi auto : ${suiviAutoParCmd[cmdId] ? "oui" : "non"}`;
        const carte = cartesLivreur[cmdId];
        if (suiviAutoParCmd[cmdId] && carte && gpsDernierePosition) {
          carte.map.panTo([gpsDernierePosition.lat, gpsDernierePosition.lng]);
        }
      }));
      app.querySelectorAll("[data-plein-ecran]").forEach((b) => b.addEventListener("click", () => {
        const cmdId = b.dataset.pleinEcran;
        const bloc = app.querySelector(`[data-carte-bloc="${cmdId}"]`);
        if (!bloc) return;
        const actif = bloc.classList.toggle("plein-ecran");
        b.textContent = actif ? "✕ Fermer" : "⛶ Plein écran";
        const carte = cartesLivreur[cmdId];
        if (carte) setTimeout(() => carte.map.invalidateSize(), 80);
      }));
      app.querySelectorAll("[data-code-remise]").forEach((inp) =>
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/\D/g, "").slice(0, 6);
          saisies[inp.dataset.codeRemise] = inp.value;
        }));
      app.querySelectorAll("[data-partir]").forEach((b) => b.addEventListener("click", async () => {
        const c = commandes.find((x) => x.id === b.dataset.partir);
        if (!c) return;
        demarrerGps(); // demande l'autorisation GPS dans le geste du clic
        const lignes = (c.lignes || []).map((l) =>
          l && l._meta === "livraison"
            ? { ...l, parti: true, parti_a: new Date().toISOString(),
                gps: { statut: gpsStatut === "actif" ? "actif" : "en_attente",
                       ...(gpsDernierePosition || {}) } }
            : l);
        await window.M2P.majCommande(c.id, { lignes });
        commandes = await window.M2P.listerCommandes(slug);
        envoyerPosition(true);
        toast("C'est parti : le client voit « En cours de livraison » et votre position sur la carte.");
        rendre();
      }));
      app.querySelectorAll("[data-valider]").forEach((b) => b.addEventListener("click", async () => {
        const c = commandes.find((x) => x.id === b.dataset.valider);
        if (!c) return;
        const liv = metaLivraison(c);
        const saisi = String(saisies[c.id] || "").replace(/\D/g, "");
        if (liv.code_confirmation && saisi !== String(liv.code_confirmation)) {
          erreurs[c.id] = "Code incorrect : vérifiez le code affiché sur le téléphone du client, puis réessayez.";
          rendre();
          const inp = app.querySelector(`[data-code-remise="${c.id}"]`);
          if (inp) inp.focus();
          return;
        }
        const lignes = (c.lignes || []).map((l) =>
          l && l._meta === "livraison"
            ? { ...l, parti: true, livree_a: new Date().toISOString(), code_valide: true,
                gps: { statut: "termine" } } : l);
        await window.M2P.majCommande(c.id, { statut: "servie", lignes });
        delete saisies[c.id]; delete erreurs[c.id];
        commandes = await window.M2P.listerCommandes(slug);
        arreterGpsSiPlusRien();
        toast(`Commande ${c.numero || ""} livrée, merci !`);
        rendre();
      }));
    }

    (async () => {
      app.innerHTML = `<div class="vide"><p>Chargement…</p></div>`;
      try { commerce = await window.M2P.commerceParSlug(slug); }
      catch (e) { app.innerHTML = `<div class="vide"><h1>Erreur</h1><p>${esc(e.message || e)}</p></div>`; return; }
      if (!commerce) {
        app.innerHTML = `<div class="vide"><h1>Commerce introuvable</h1><p><a class="btn btn-orange" href="/">Retour à l'accueil</a></p></div>`;
        return;
      }
      document.title = commerce.nom + " — Espace livreur · Menu2Poche";
      commandes = await window.M2P.listerCommandes(slug).catch(() => []);
      rendre();
    })();

    const desabonner = window.M2P.surCommandes(slug, (cs) => {
      const avant = signatureSansPosition(commandes);
      commandes = cs;
      arreterGpsSiPlusRien();
      // Simple déplacement GPS : pas de re-rendu (saisie du code préservée).
      if (commerce && connecte() && signatureSansPosition(cs) !== avant) rendre();
    });
    document.addEventListener("visibilitychange", surVisibilite);
    return () => {
      desabonner();
      document.removeEventListener("visibilitychange", surVisibilite);
      arreterGps();
    };
  };
})();
