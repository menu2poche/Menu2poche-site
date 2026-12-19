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
    // Tournée multi-livraisons : ordre conseillé au plus proche voisin
    // (matrice OSRM), arrêts numérotés, choix libre du livreur.
    let tourneeCache = null; // { cle, ordre, coords, etapes, totalM, totalS, a }
    let tourneeCalculEnCours = null;
    let arretChoisiId = null;
    let carteTournee = null; // { el, map, marqueurLivreur, marqueurs, lignes }
    let tourneeToken = 0;
    // Mode guidage type GPS : zoom rue, instructions virage par
    // virage OSRM, voix optionnelle. Vers l'arrêt choisi de la
    // tournée (ou le premier) quand plusieurs livraisons en route.
    const guidage = {
      cmdId: null, etapeIdx: 1, derniereCleAnnonce: "",
      dernierRecalculHorsRoute: 0,
      // Voix activée par défaut (précision d'Amine), coupable via
      // bouton visible, choix mémorisé sur l'appareil du livreur.
      voix: localStorage.getItem("m2p_guidage_voix") !== "0",
    };
    let gpsPositionPrecedente = null;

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
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch {} }
      relacherWakeLock();
    }
    function arreterGpsSiPlusRien() {
      if (!commandesEnRoute().length && gpsWatchId !== null) arreterGps();
    }

    // Cap (direction de marche) : heading GPS si fourni et en
    // mouvement, sinon direction calculée depuis la position
    // précédente si le livreur a bougé d'au moins 10 m.
    function capGps(pos) {
      const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      let cap = (pos.coords.heading != null && Number.isFinite(pos.coords.heading)
        && (pos.coords.speed == null || pos.coords.speed > 0.8))
        ? pos.coords.heading : null;
      if (cap == null && gpsPositionPrecedente
        && distanceM(gpsPositionPrecedente, p) >= 10) {
        const rad = (d) => d * Math.PI / 180;
        const y = Math.sin(rad(p.lng - gpsPositionPrecedente.lng)) * Math.cos(rad(p.lat));
        const x = Math.cos(rad(gpsPositionPrecedente.lat)) * Math.sin(rad(p.lat))
          - Math.sin(rad(gpsPositionPrecedente.lat)) * Math.cos(rad(p.lat))
          * Math.cos(rad(p.lng - gpsPositionPrecedente.lng));
        cap = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
      }
      if (!gpsPositionPrecedente || distanceM(gpsPositionPrecedente, p) >= 10) {
        gpsPositionPrecedente = p;
      }
      return cap != null ? Math.round(cap)
        : (gpsDernierePosition && gpsDernierePosition.cap != null
          ? gpsDernierePosition.cap : null);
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
            cap: capGps(pos),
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
              cap: capGps(pos),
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
    // Fond de carte moderne : Plan IGN v2 (Géoplateforme IGN,
    // gratuit sans clé, licence ouverte, attribution © IGN).
    // Bâtiments discrets, rues nettes, noms lisibles en zoom rue.
    // CARTO Voyager écarté : tuiles désormais avec filigrane
    // « API KEY REQUIRED » sans clé (vérifié le 19/12/2026).
    function fondCarteModerne(L) {
      return L.tileLayer(
        "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0"
        + "&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png"
        + "&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
        { maxZoom: 19, detectRetina: true,
          attribution: '&copy; <a href="https://cartes.gouv.fr" target="_blank" rel="noopener">IGN</a> · itinéraire &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' });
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
    async function calculerRoute(cmdId, force, resetEtapes) {
      const carte = cartesLivreur[cmdId];
      if (!carte || !carte.coordsClient || !gpsDernierePosition) return;
      const cache = routesCache[cmdId];
      if (!force && cache) {
        if (Date.now() - cache.a < 25000) return;
        if (distanceM(cache.origine, gpsDernierePosition) < 80) return;
      }
      const o = gpsDernierePosition, d = carte.coordsClient;
      try {
        const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${o.lng},${o.lat};${d.lng},${d.lat}?overview=full&geometries=geojson&steps=true`);
        const data = await r.json();
        const route = data && data.routes && data.routes[0];
        if (!route) throw new Error("pas de route");
        // Instructions virage par virage OSRM (manœuvre + rue).
        const etapes = ((route.legs && route.legs[0] && route.legs[0].steps) || [])
          .map((s) => ({
            lat: s.maneuver.location[1], lng: s.maneuver.location[0],
            type: s.maneuver.type || "", modifier: s.maneuver.modifier || "",
            sortie: s.maneuver.exit || null,
            rue: s.name || "", distanceM: s.distance || 0, dureeS: s.duration || 0,
          }));
        routesCache[cmdId] = {
          latlngs: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          distanceM: route.distance, dureeS: route.duration, etapes,
          origine: { lat: o.lat, lng: o.lng }, a: Date.now(),
        };
        if (resetEtapes && guidage.cmdId === cmdId) {
          guidage.etapeIdx = etapes.length > 1 ? 1 : 0;
          guidage.derniereCleAnnonce = "";
        }
      } catch {
        // Repli honnête : distance à vol d'oiseau, pas de tracé.
        routesCache[cmdId] = {
          latlngs: null, distanceM: distanceM(o, d), dureeS: null, etapes: [],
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
          { color: "#ffffff", weight: 12, opacity: .95, lineCap: "round", lineJoin: "round" }).addTo(carte.map);
        carte.ligneRoute = window.L.polyline(cache.latlngs,
          { color: "#ff5a00", weight: 7, opacity: 1, lineCap: "round", lineJoin: "round" }).addTo(carte.map);
        carte.marqueurLivreur.bringToFront();
        if (carte.marqueurClient) carte.marqueurClient.bringToFront();
      }
      majInfoCarte(cmdId, cache.volOiseau
        ? `🧭 ${formatDistance(cache.distanceM)} à vol d'oiseau jusqu'au client (itinéraire routier indisponible)`
        : `🧭 ${formatDistance(cache.distanceM)} · ${formatDuree(cache.dureeS)} jusqu'au client`);
      if (guidage.cmdId === cmdId) majGuidage();
    }

    // ----- Mode guidage type GPS -----
    function instructionEtape(e) {
      const rue = e.rue ? ` sur ${e.rue}` : "";
      const m = e.modifier || "";
      switch (e.type) {
        case "depart": return { icone: "⬆️", texte: e.rue ? `Prenez ${e.rue}` : "Partez tout droit" };
        case "arrive": return { icone: "🏁", texte: "Vous arrivez chez le client" };
        case "roundabout": case "rotary":
          return { icone: "⭕", texte: `Au rond-point, prenez la sortie ${e.sortie || ""}${rue}`.trim() };
        case "fork":
          return m.includes("left") ? { icone: "↖️", texte: `Gardez la gauche${rue}` }
            : m.includes("right") ? { icone: "↗️", texte: `Gardez la droite${rue}` }
            : { icone: "⬆️", texte: `Continuez tout droit${rue}` };
        case "merge": return { icone: "↗️", texte: `Insérez-vous${rue}` };
        case "on ramp": case "off ramp":
          return m.includes("left") ? { icone: "↖️", texte: `Prenez la bretelle à gauche${rue}` }
            : { icone: "↗️", texte: `Prenez la bretelle à droite${rue}` };
        case "end of road":
          return m.includes("left") ? { icone: "⬅️", texte: `Au bout de la rue, tournez à gauche${rue}` }
            : { icone: "➡️", texte: `Au bout de la rue, tournez à droite${rue}` };
        case "new name": case "continue":
          return { icone: "⬆️", texte: e.rue ? `Continuez sur ${e.rue}` : "Continuez tout droit" };
        default: // turn et autres
          if (m === "uturn") return { icone: "↩️", texte: `Faites demi-tour${rue}` };
          if (m === "sharp left") return { icone: "↙️", texte: `Tournez franchement à gauche${rue}` };
          if (m === "sharp right") return { icone: "↘️", texte: `Tournez franchement à droite${rue}` };
          if (m === "slight left") return { icone: "↖️", texte: `Serrez à gauche${rue}` };
          if (m === "slight right") return { icone: "↗️", texte: `Serrez à droite${rue}` };
          if (m === "left") return { icone: "⬅️", texte: `Tournez à gauche${rue}` };
          if (m === "right") return { icone: "➡️", texte: `Tournez à droite${rue}` };
          return { icone: "⬆️", texte: `Continuez tout droit${rue}` };
      }
    }
    const formatDistanceGuidage = (m) => m < 1000
      ? `${Math.max(10, Math.round(m / 10) * 10)} m`
      : `${(m / 1000).toFixed(1).replace(".", ",")} km`;
    function parler(texte) {
      if (!guidage.voix || !window.speechSynthesis) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(texte);
        u.lang = "fr-FR"; u.rate = 1.02;
        const voixFr = window.speechSynthesis.getVoices()
          .find((v) => (v.lang || "").toLowerCase().startsWith("fr"));
        if (voixFr) u.voice = voixFr;
        window.speechSynthesis.speak(u);
      } catch {}
    }
    // Distance du livreur au tracé (écart), en mètres, approximation
    // locale suffisante à l'échelle d'une rue.
    function ecartAuTrace(latlngs, p) {
      if (!latlngs || latlngs.length < 2) return 0;
      const kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110540;
      const px = p.lng * kx, py = p.lat * ky;
      let min = Infinity;
      for (let i = 0; i < latlngs.length - 1; i++) {
        const ax = latlngs[i][1] * kx, ay = latlngs[i][0] * ky;
        const bx = latlngs[i + 1][1] * kx, by = latlngs[i + 1][0] * ky;
        const dx = bx - ax, dy = by - ay;
        const t = dx || dy
          ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
          : 0;
        const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
        if (d < min) min = d;
        if (min < 15) break;
      }
      return min;
    }
    function iconeFlecheGuidage() {
      const cap = gpsDernierePosition && gpsDernierePosition.cap != null
        ? gpsDernierePosition.cap : 0;
      return window.L.divIcon({ className: "marqueur-guidage",
        html: `<span style="transform:rotate(${cap}deg)">⬆</span>`,
        iconSize: [48, 48], iconAnchor: [24, 24] });
    }
    function majGuidage() {
      const cmdId = guidage.cmdId;
      if (!cmdId || !gpsDernierePosition) return;
      const carte = cartesLivreur[cmdId];
      const bandeau = app.querySelector(`[data-guidage-bandeau="${cmdId}"]`);
      if (!carte || !carte.el.isConnected) return;
      // Zoom rue + suivi continu, flèche orientée selon le cap.
      if (carte.map.getZoom() < 17) carte.map.setZoom(18);
      carte.map.panTo([gpsDernierePosition.lat, gpsDernierePosition.lng],
        { animate: true, duration: 0.6 });
      carte.marqueurLivreur.setIcon(iconeFlecheGuidage());
      const cache = routesCache[cmdId];
      if (!cache || !cache.etapes || !cache.etapes.length) {
        if (bandeau) {
          bandeau.hidden = false;
          bandeau.innerHTML = `<span class="guidage-fleche">🧭</span>
            <span class="guidage-texte"><strong>Calcul de l'itinéraire…</strong>
            <small>Instructions virage par virage en préparation</small></span>`;
        }
        calculerRoute(cmdId, true, true);
        return;
      }
      // Écart important du tracé : recalcul (au plus toutes les 15 s).
      if (cache.latlngs && ecartAuTrace(cache.latlngs, gpsDernierePosition) > 60
        && Date.now() - guidage.dernierRecalculHorsRoute > 15000) {
        guidage.dernierRecalculHorsRoute = Date.now();
        if (bandeau) bandeau.querySelector(".guidage-texte strong").textContent =
          "Recalcul de l'itinéraire…";
        parler("Recalcul de l'itinéraire.");
        calculerRoute(cmdId, true, true);
        return;
      }
      const etapes = cache.etapes;
      if (guidage.etapeIdx >= etapes.length) guidage.etapeIdx = etapes.length - 1;
      // Passage auto à l'instruction suivante à l'approche du point.
      let dist = distanceM(gpsDernierePosition, etapes[guidage.etapeIdx]);
      const seuil = Math.max(30, (gpsDernierePosition.precision || 0) + 15);
      while (guidage.etapeIdx < etapes.length - 1 && dist <= seuil) {
        guidage.etapeIdx++;
        dist = distanceM(gpsDernierePosition, etapes[guidage.etapeIdx]);
      }
      const etape = etapes[guidage.etapeIdx];
      const instr = instructionEtape(etape);
      // Distance restante décomptée en direct.
      let restanteM = dist;
      for (let i = guidage.etapeIdx; i < etapes.length; i++) restanteM += etapes[i].distanceM;
      const restanteS = cache.distanceM > 0 && cache.dureeS
        ? cache.dureeS * Math.min(1, restanteM / cache.distanceM) : null;
      const arrive = etape.type === "arrive" && dist <= 60;
      const textePrincipal = arrive ? instr.texte
        : dist <= 60 ? instr.texte
        : `Dans ${formatDistanceGuidage(dist)}, ${instr.texte.charAt(0).toLowerCase()}${instr.texte.slice(1)}`;
      if (bandeau) {
        bandeau.hidden = false;
        bandeau.innerHTML = `<span class="guidage-fleche">${instr.icone}</span>
          <span class="guidage-texte"><strong>${esc(textePrincipal)}</strong>
          <small>${formatDistanceGuidage(restanteM)} restants${restanteS ? " · " + formatDuree(restanteS) : ""} jusqu'au client</small></span>`;
      }
      majInfoCarte(cmdId, `🧭 ${formatDistanceGuidage(restanteM)}${restanteS ? " · " + formatDuree(restanteS) : ""} jusqu'au client`);
      // Voix : nouvelle manœuvre annoncée, rappel à l'approche (≤ 120 m).
      const cle = cmdId + ":" + guidage.etapeIdx + ":" + (dist <= 120 ? "pres" : "loin");
      if (cle !== guidage.derniereCleAnnonce) {
        const premiere = !guidage.derniereCleAnnonce;
        guidage.derniereCleAnnonce = cle;
        if (!premiere || dist <= 300) parler(textePrincipal + ".");
      }
    }
    function activerGuidage(cmdId) {
      // Le clic sert de geste utilisateur pour débloquer la voix.
      if (window.speechSynthesis) { try { window.speechSynthesis.getVoices(); } catch {} }
      guidage.cmdId = cmdId;
      guidage.etapeIdx = routesCache[cmdId] && routesCache[cmdId].etapes
        && routesCache[cmdId].etapes.length > 1 ? 1 : 0;
      guidage.derniereCleAnnonce = "";
      suiviAutoParCmd[cmdId] = true;
      arretChoisiId = cmdId;
      rendre();
      const bloc = app.querySelector(`[data-carte-bloc="${cmdId}"]`);
      if (bloc) bloc.scrollIntoView({ block: "start" });
      const carte = cartesLivreur[cmdId];
      if (carte && gpsDernierePosition) {
        carte.map.setView([gpsDernierePosition.lat, gpsDernierePosition.lng], 18);
      }
      calculerRoute(cmdId, true, true);
      majGuidage();
    }
    function desactiverGuidage() {
      guidage.cmdId = null;
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch {} }
      rendre();
    }
    // Position fraîche : déplace le marqueur sans re-rendre la page,
    // recentre si le suivi auto est actif, recalcule la route si besoin.
    function majCartesPosition() {
      if (!gpsDernierePosition) return;
      for (const cmdId of Object.keys(cartesLivreur)) {
        const carte = cartesLivreur[cmdId];
        if (!carte.el.isConnected) continue;
        carte.marqueurLivreur.setLatLng([gpsDernierePosition.lat, gpsDernierePosition.lng]);
        if (guidage.cmdId === cmdId) { majGuidage(); continue; }
        if (suiviAutoParCmd[cmdId] !== false
          && !carte.map.getBounds().pad(-0.22).contains([gpsDernierePosition.lat, gpsDernierePosition.lng])) {
          carte.map.panTo([gpsDernierePosition.lat, gpsDernierePosition.lng]);
        }
        calculerRoute(cmdId, false);
      }
      if (carteTournee && carteTournee.el.isConnected) {
        carteTournee.marqueurLivreur.setLatLng([gpsDernierePosition.lat, gpsDernierePosition.lng]);
      }
    }
    function detruireCartes() {
      for (const cmdId of Object.keys(cartesLivreur)) {
        try { cartesLivreur[cmdId].map.remove(); } catch {}
        delete cartesLivreur[cmdId];
      }
      if (carteTournee) { try { carteTournee.map.remove(); } catch {} carteTournee = null; }
      tourneeToken++;
    }

    // ----- Tournée optimisée (plus proche voisin) -----
    const livraisonsPretes = () => commandes.filter((c) =>
      (c.created_at || "").slice(0, 10) === window.M2P.today()
      && metaLivraison(c) && c.statut === "prete");

    async function calculerTournee() {
      const livraisons = livraisonsPretes();
      if (livraisons.length < 2 || !gpsDernierePosition) return null;
      const cle = livraisons.map((c) => c.id).sort().join("|")
        + "@" + gpsDernierePosition.lat.toFixed(3) + "," + gpsDernierePosition.lng.toFixed(3);
      if (tourneeCache && tourneeCache.cle === cle && Date.now() - tourneeCache.a < 60000) {
        return tourneeCache;
      }
      if (tourneeCalculEnCours) return tourneeCalculEnCours;
      tourneeCalculEnCours = (async () => {
        const coords = {};
        for (const c of livraisons) {
          const co = await geocoderAdresse(metaLivraison(c));
          if (co) coords[c.id] = co;
        }
        const ids = livraisons.map((c) => c.id).filter((id) => coords[id]);
        if (ids.length < 2) return null;
        const origine = { lat: gpsDernierePosition.lat, lng: gpsDernierePosition.lng };
        const points = [origine, ...ids.map((id) => coords[id])];
        // Matrice des temps de trajet routiers OSRM (gratuit, sans clé).
        let durees = null, distances = null;
        try {
          const chaine = points.map((p) => `${p.lng},${p.lat}`).join(";");
          const r = await fetch(`https://router.project-osrm.org/table/v1/driving/${chaine}?annotations=duration,distance`);
          const data = await r.json();
          if (data && data.durations) { durees = data.durations; distances = data.distances; }
        } catch {}
        const cout = (i, j) => (durees && durees[i] && durees[i][j] != null)
          ? durees[i][j] : distanceM(points[i], points[j]) / 8; // repli ~29 km/h
        // Plus proche voisin : départ livreur, puis arrêt le plus proche
        // de l'arrêt précédent, et ainsi de suite.
        const restants = new Set(ids.map((_, k) => k + 1));
        const ordreIdx = [];
        let courant = 0;
        while (restants.size) {
          let meilleur = null, meilleurCout = Infinity;
          for (const j of restants) {
            const cst = cout(courant, j);
            if (cst < meilleurCout) { meilleurCout = cst; meilleur = j; }
          }
          ordreIdx.push(meilleur); restants.delete(meilleur); courant = meilleur;
        }
        const ordre = ordreIdx.map((i) => ids[i - 1]);
        // Tracé + distance/durée de chaque étape (route OSRM par étape).
        const etapes = {};
        let totalM = 0, totalS = 0, precedent = origine, precedentIdx = 0;
        for (let k = 0; k < ordre.length; k++) {
          const id = ordre[k], dest = coords[id], destIdx = ordreIdx[k];
          let etape = null;
          try {
            const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${precedent.lng},${precedent.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`);
            const data = await r.json();
            const route = data && data.routes && data.routes[0];
            if (route) etape = {
              latlngs: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
              distanceM: route.distance, dureeS: route.duration,
            };
          } catch {}
          if (!etape) etape = {
            latlngs: null,
            distanceM: (distances && distances[precedentIdx] && distances[precedentIdx][destIdx] != null)
              ? distances[precedentIdx][destIdx] : distanceM(precedent, dest),
            dureeS: cout(precedentIdx, destIdx), volOiseau: true,
          };
          etapes[id] = etape;
          totalM += etape.distanceM; totalS += etape.dureeS;
          precedent = dest; precedentIdx = destIdx;
        }
        tourneeCache = { cle, ordre, coords, etapes, totalM, totalS,
          sansAdresse: livraisons.length - ids.length, a: Date.now() };
        return tourneeCache;
      })();
      try { return await tourneeCalculEnCours; }
      finally { tourneeCalculEnCours = null; }
    }

    function choisirArret(cmdId, depuisUtilisateur) {
      arretChoisiId = cmdId;
      // Guidage actif + arrêt touché par le livreur : le guidage
      // bascule vers cet arrêt s'il est déjà en route.
      if (depuisUtilisateur && guidage.cmdId && guidage.cmdId !== cmdId) {
        const c = commandes.find((x) => x.id === cmdId);
        if (c && metaLivraison(c) && metaLivraison(c).parti) {
          activerGuidage(cmdId);
          return;
        }
      }
      app.querySelectorAll("[data-arret]").forEach((b) =>
        b.classList.toggle("choisi", b.dataset.arret === cmdId));
      if (carteTournee) {
        for (const [id, ligne] of Object.entries(carteTournee.lignes)) {
          if (ligne) ligne.setStyle(id === cmdId
            ? { color: "#ff5a00", weight: 9, opacity: 1, lineCap: "round", lineJoin: "round" }
            : { color: "#ffb37a", weight: 6, opacity: .85, lineCap: "round", lineJoin: "round" });
        }
        const marqueur = carteTournee.marqueurs[cmdId];
        if (marqueur) marqueur.openPopup();
      }
    }

    async function initialiserTournee() {
      const el = app.querySelector("[data-carte-tournee]");
      const listeEl = app.querySelector("[data-tournee-liste]");
      if (!el || !listeEl || !gpsDernierePosition) return;
      const token = ++tourneeToken;
      let L;
      try { L = await chargerLeaflet(); } catch {
        listeEl.innerHTML = `<p class="livreur-aide">🧭 Carte de tournée indisponible (connexion).</p>`;
        return;
      }
      const tournee = await calculerTournee();
      if (token !== tourneeToken || !el.isConnected) return;
      if (!tournee) {
        listeEl.innerHTML = `<p class="livreur-aide">🧭 Adresses introuvables sur la carte : suivez l'ordre des commandes ci-dessous.</p>`;
        return;
      }
      if (guidage.cmdId && tournee.ordre.includes(guidage.cmdId)) {
        arretChoisiId = guidage.cmdId;
      } else if (!arretChoisiId || !tournee.ordre.includes(arretChoisiId)) {
        const enRoute = tournee.ordre.find((id) => {
          const c = commandes.find((x) => x.id === id);
          return c && metaLivraison(c).parti;
        });
        arretChoisiId = enRoute || tournee.ordre[0];
      }
      const map = L.map(el, { scrollWheelZoom: false })
        .setView([gpsDernierePosition.lat, gpsDernierePosition.lng], 14);
      fondCarteModerne(L).addTo(map);
      const iconeLivreur = L.divIcon({ className: "marqueur-carte",
        html: "<span>🛵</span>", iconSize: [40, 40], iconAnchor: [20, 20] });
      const marqueurLivreur = L.marker([gpsDernierePosition.lat, gpsDernierePosition.lng],
        { icon: iconeLivreur }).addTo(map).bindPopup("Vous");
      const marqueurs = {}, lignes = {}, bornes = [[gpsDernierePosition.lat, gpsDernierePosition.lng]];
      tournee.ordre.forEach((id, k) => {
        const co = tournee.coords[id];
        const c = commandes.find((x) => x.id === id);
        const liv = c && metaLivraison(c);
        const icone = L.divIcon({ className: "marqueur-arret",
          html: `<span>${k + 1}</span>`, iconSize: [38, 38], iconAnchor: [19, 19] });
        marqueurs[id] = L.marker([co.lat, co.lng], { icon: icone }).addTo(map)
          .bindPopup(`<strong>Arrêt ${k + 1}</strong> — ${esc(liv ? (liv.nom || "") : "")}<br>${esc(liv ? [liv.adresse, liv.ville].filter(Boolean).join(", ") : "")}`);
        marqueurs[id].on("click", () => choisirArret(id, true));
        bornes.push([co.lat, co.lng]);
        const etape = tournee.etapes[id];
        lignes[id] = etape && etape.latlngs
          ? L.polyline(etape.latlngs, { color: "#ffb37a", weight: 6, opacity: .85, lineCap: "round", lineJoin: "round" }).addTo(map)
          : null;
      });
      carteTournee = { el, map, marqueurLivreur, marqueurs, lignes };
      map.fitBounds(bornes, { padding: [40, 40], maxZoom: 15 });
      setTimeout(() => map.invalidateSize(), 60);
      listeEl.innerHTML = `
        <p class="tournee-total">🧭 Parcours conseillé : <strong>${formatDistance(tournee.totalM)} · ${formatDuree(tournee.totalS)}</strong> pour ${tournee.ordre.length} arrêts${tournee.sansAdresse ? ` (${tournee.sansAdresse} adresse introuvable sur la carte)` : ""}. Touchez un arrêt pour le choisir, vous restez libre de l'ordre.</p>
        ${tournee.ordre.map((id, k) => {
          const c = commandes.find((x) => x.id === id);
          const liv = c && metaLivraison(c);
          const etape = tournee.etapes[id];
          return `<button class="tournee-arret" type="button" data-arret="${id}">
            <span class="tournee-numero">${k + 1}</span>
            <span class="tournee-texte"><strong>${esc(c ? c.numero || "" : "")} — ${esc(liv ? liv.nom || "" : "")}</strong>
            <br>${esc(liv ? [liv.adresse, [liv.code_postal, liv.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "")}
            <br><span class="tournee-etape">${k === 0 ? "Depuis votre position" : "Depuis l'arrêt " + k} : ${formatDistance(etape.distanceM)} · ${formatDuree(etape.dureeS)}${etape.volOiseau ? " (estimé)" : ""} · ${liv && liv.parti ? "🛵 en cours de livraison" : "prête à partir"}</span></span>
          </button>`;
        }).join("")}`;
      listeEl.querySelectorAll("[data-arret]").forEach((b) =>
        b.addEventListener("click", () => choisirArret(b.dataset.arret, true)));
      // Numéro d'arrêt aussi sur chaque carte commande ci-dessous.
      tournee.ordre.forEach((id, k) => {
        const badge = app.querySelector(`[data-arret-badge="${id}"]`);
        if (badge) badge.textContent = `Arrêt n°${k + 1}`;
      });
      choisirArret(arretChoisiId);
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
          .setView([gpsDernierePosition.lat, gpsDernierePosition.lng],
            guidage.cmdId === cmdId ? 18 : 16);
        fondCarteModerne(L).addTo(map);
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
        if (guidage.cmdId === cmdId) {
          map.setView([gpsDernierePosition.lat, gpsDernierePosition.lng], 18);
          calculerRoute(cmdId, !(routesCache[cmdId] && routesCache[cmdId].etapes
            && routesCache[cmdId].etapes.length), true);
          majGuidage();
        } else {
          map.fitBounds([[gpsDernierePosition.lat, gpsDernierePosition.lng],
            [coordsClient.lat, coordsClient.lng]], { padding: [42, 42], maxZoom: 16 });
          calculerRoute(cmdId, !routesCache[cmdId]);
        }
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
          <span class="tournee-badge" data-arret-badge="${c.id}"></span>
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
        ${liv.parti ? (gpsDernierePosition ? `<div class="livreur-carte-bloc${guidage.cmdId === c.id ? " plein-ecran guidage-actif" : ""}" data-carte-bloc="${c.id}">
          <div class="guidage-bandeau" data-guidage-bandeau="${c.id}" ${guidage.cmdId === c.id ? "" : "hidden"} role="status" aria-live="polite">
            <span class="guidage-fleche">🧭</span>
            <span class="guidage-texte"><strong>Mode guidage…</strong><small>Calcul de l'itinéraire</small></span>
          </div>
          <div class="livreur-carte" data-carte-livreur="${c.id}" role="img"
            aria-label="Carte GPS intégrée : votre position et l'itinéraire jusqu'au client"></div>
          <div class="livreur-carte-controles">
            <button class="livreur-carte-btn guidage-btn" type="button" data-guidage="${c.id}">${guidage.cmdId === c.id ? "✕ Quitter le guidage" : "🧭 Mode guidage"}</button>
            <button class="livreur-carte-btn" type="button" data-voix-guidage aria-pressed="${guidage.voix}">${guidage.voix ? "🔊 Voix : oui" : "🔇 Voix : non"}</button>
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
        ${livraisons.length >= 2 ? `<div class="tournee">
          <h2>🗺 Tournée optimisée — ${livraisons.length} livraisons</h2>
          <p class="livreur-aide">Ordre conseillé : la livraison la plus proche d'abord, puis la plus proche de celle-ci, et ainsi de suite. Toutes les commandes démarrées suivent votre position en direct chez chaque client.</p>
          ${aPartir.length ? `<button class="btn btn-vert livreur-gros" id="demarrer-tournee" style="width:100%">🛵 Démarrer toute la tournée (${aPartir.length} livraison${aPartir.length > 1 ? "s" : ""})</button>` : ""}
          ${enRoute.length ? `<button class="btn btn-orange livreur-gros" id="guidage-tournee" style="width:100%;margin-top:10px">🧭 Mode guidage vers l'arrêt choisi</button>` : ""}
          ${gpsDernierePosition ? `<div class="livreur-carte tournee-carte" data-carte-tournee role="img" aria-label="Carte de la tournée : arrêts numérotés dans l'ordre conseillé"></div>
          <div data-tournee-liste><p class="livreur-aide">🧭 Calcul du parcours le plus court…</p></div>`
          : `<p class="livreur-aide">📍 Activez le GPS pour calculer l'ordre le plus court de vos arrêts.</p>
             <button class="btn btn-orange livreur-gros" id="activer-gps-tournee" style="width:100%">📍 Activer le GPS et calculer la tournée</button>`}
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
      initialiserTournee();
      const btnGpsTournee = app.querySelector("#activer-gps-tournee");
      if (btnGpsTournee) btnGpsTournee.addEventListener("click", demarrerGps);
      const btnTournee = app.querySelector("#demarrer-tournee");
      if (btnTournee) btnTournee.addEventListener("click", async () => {
        demarrerGps(); // autorisation GPS dans le geste du clic
        btnTournee.disabled = true;
        btnTournee.textContent = "Démarrage de la tournée…";
        // Démarre chaque livraison prête : chaque client passe en
        // « En cours de livraison » et reçoit la position en direct.
        for (const c of livraisonsPretes().filter((x) => !metaLivraison(x).parti)) {
          const lignes = (c.lignes || []).map((l) =>
            l && l._meta === "livraison"
              ? { ...l, parti: true, parti_a: new Date().toISOString(),
                  gps: { statut: gpsStatut === "actif" ? "actif" : "en_attente",
                         ...(gpsDernierePosition || {}) } }
              : l);
          await window.M2P.majCommande(c.id, { lignes }).catch(() => {});
        }
        commandes = await window.M2P.listerCommandes(slug);
        await envoyerPosition(true); // position envoyée à TOUS les clients de la tournée
        toast("Tournée démarrée : chaque client voit « En cours de livraison » et votre position sur sa carte.");
        rendre();
      });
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
      app.querySelectorAll("[data-guidage]").forEach((b) => b.addEventListener("click", () => {
        if (guidage.cmdId === b.dataset.guidage) desactiverGuidage();
        else activerGuidage(b.dataset.guidage);
      }));
      app.querySelectorAll("[data-voix-guidage]").forEach((b) => b.addEventListener("click", () => {
        guidage.voix = !guidage.voix;
        localStorage.setItem("m2p_guidage_voix", guidage.voix ? "1" : "0");
        if (!guidage.voix && window.speechSynthesis) {
          try { window.speechSynthesis.cancel(); } catch {}
        }
        app.querySelectorAll("[data-voix-guidage]").forEach((x) => {
          x.textContent = guidage.voix ? "🔊 Voix : oui" : "🔇 Voix : non";
          x.setAttribute("aria-pressed", String(guidage.voix));
        });
        if (guidage.voix) {
          guidage.derniereCleAnnonce = "";
          parler("Guidage vocal activé.");
          majGuidage();
        }
      }));
      const btnGuidageTournee = app.querySelector("#guidage-tournee");
      if (btnGuidageTournee) btnGuidageTournee.addEventListener("click", () => {
        const cible = (arretChoisiId && commandesEnRoute().some((c) => c.id === arretChoisiId))
          ? arretChoisiId
          : (commandesEnRoute()[0] && commandesEnRoute()[0].id);
        if (cible) activerGuidage(cible);
        else toast("Démarrez d'abord une livraison pour lancer le guidage.");
      });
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
        if (guidage.cmdId === c.id) {
          guidage.cmdId = null;
          if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch {} }
        }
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
