// Espace commerçant /:slug/commercant — code d'accès, commandes
// en direct, alerte sonore, file active, historique de la journée.
(function () {
  window.VueCommercant = function (app, slug) {
    if (slug === "food-716" || slug === "food-716-b") document.body.classList.add("f716");
    let commerce = null;
    let commandes = [];
    let onglet = "file";
    let sonActif = localStorage.getItem("m2p_son_" + slug) === "1";
    let idsConnus = null;
    let audioCtx = null;

    const cleSession = "m2p_commercant_" + slug;
    const connecte = () => localStorage.getItem(cleSession) === "1";

    function bip() {
      if (!sonActif) return;
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.22, 0.44].forEach((t) => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.frequency.value = 880; o.type = "sine";
          g.gain.setValueAtTime(0.001, audioCtx.currentTime + t);
          g.gain.exponentialRampToValueAtTime(0.35, audioCtx.currentTime + t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + t + 0.2);
          o.connect(g).connect(audioCtx.destination);
          o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.22);
        });
      } catch {}
    }

    function duJour() {
      const j = window.M2P.today();
      return commandes.filter((c) => (c.created_at || "").slice(0, 10) === j);
    }
    const metaPrep = (c) => (c.lignes || []).find((l) => l && l._meta === "preparation") || null;
    const metaLivraison = (c) => (c.lignes || []).find((l) => l && l._meta === "livraison") || null;
    const metaFidelite = (c) => (c.lignes || []).find((l) => l && l._meta === "fidelite") || null;
    const estPayee = (c) => c.paiement_statut === "payee_en_ligne" || c.paiement_statut === "payee_comptoir";
    const terminee = (c) => c.statut === "servie" && estPayee(c)
      || (c.statut === "prete" && estPayee(c) && !metaLivraison(c));
    // Dès que le livreur est parti (marqué par le commerçant ou « Je pars »
    // côté livreur), la commande livraison quitte la file active commerçant.
    // Elle reste en base : visible côté livreur, suivi client et historique.
    const livreurParti = (c) => { const liv = metaLivraison(c); return !!(liv && liv.parti); };

    function rendreCode(erreur) {
      app.innerHTML = `
      ${bandeauDemo()}
      <div class="ecran-code">
        <img src="/assets/logo.png" alt="Menu2Poche">
        <h1 style="margin:0 0 8px">Espace commerçant</h1>
        <p style="color:var(--muted);line-height:1.55">${esc(commerce ? commerce.nom : slug)} — entrez votre code d'accès pour voir les commandes.</p>
        ${erreur ? `<div class="erreur">${esc(erreur)}</div>` : ""}
        <form id="form-code">
          <input class="code-input" id="code" inputmode="numeric" autocomplete="off" placeholder="••••" aria-label="Code commerçant">
          <button class="btn btn-orange" style="width:100%">Ouvrir mon espace</button>
        </form>
        ${window.M2P.MODE === "demo" ? `<p style="color:var(--muted);font-size:.9rem;margin-top:18px">Démo locale : code commerçant <strong>${esc(window.M2P.cfg.demoMerchantCode || "7160")}</strong> (modifiable dans config.js).</p>` : ""}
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

    function carteCommande(c) {
      const liv = metaLivraison(c);
      const libStatut = { nouvelle: "Nouvelle", preparation: "En préparation", prete: "Prête", servie: "Servie", annulee: "Annulée" };
      const libAffiche = liv && c.statut === "servie" ? "Livrée"
        : liv && liv.parti && c.statut === "prete" ? "Livreur parti" : (libStatut[c.statut] || c.statut);
      return `<div class="commande ${c.statut === "nouvelle" ? "nouvelle" : ""}">
        ${c.type === "sur_place" && c.paiement_statut === "non_payee"
          ? `<div class="bandeau-nonpaye">COMMANDE À TABLE — NON PAYÉE · Table ${esc(c.table_numero)} · ${eur(c.total_cents)}</div>` : ""}
        <div class="entete">
          <strong style="font-size:1.15rem">${esc(c.numero || "")}</strong>
          <span class="statut st-${esc(c.statut)}">${esc(libAffiche)}</span>
          ${liv ? `<span class="badge-paye">🛵 LIVRAISON</span>` : ""}
          ${c.paiement_statut === "payee_en_ligne" ? `<span class="badge-paye">PAYÉE · ${esc(c.paiement_moyen || "en ligne")}</span>` : ""}
          ${c.paiement_statut === "payee_comptoir" ? `<span class="badge-paye">Payée au comptoir</span>` : ""}
          <span style="color:var(--muted);font-weight:700">${heure(c.created_at)}${c.client_nom ? " · " + esc(c.client_nom) : ""}${liv ? " · Livraison" : c.type === "sur_place" ? " · Table " + esc(c.table_numero) : " · À emporter"}</span>
          <strong style="font-size:1.15rem">${eur(c.total_cents)}</strong>
        </div>
        ${metaPrep(c) && c.statut === "preparation" ? `<div class="prep-badge">⏱ Prête dans environ ${metaPrep(c).minutes} min (annoncé au client)</div>` : ""}
        ${liv ? `<div class="livraison-bloc">🛵 <strong>Livraison</strong> — ${esc(liv.nom || "")} · ${esc(liv.telephone || "")}<br>
          <strong>${esc(liv.adresse || "")}, ${esc(liv.code_postal || "")} ${esc(liv.ville || "")}</strong>
          ${liv.precisions ? `<br>Précisions : ${esc(liv.precisions)}` : ""}
          <br><span style="opacity:.85">Frais de livraison : ${liv.frais_cents ? eur(liv.frais_cents) : "offerte (dès 25 €)"}${liv.parti ? " · Livreur parti" + (liv.parti_a ? " à " + heure(liv.parti_a) : "") : ""}</span>
          ${liv.gps && liv.gps.statut === "actif" ? `<br>📍 GPS livreur actif : le client voit sa position en direct.` : ""}
          ${liv.code_confirmation ? `<br>🔑 Code de confirmation client : <strong style="font-size:1.15rem;letter-spacing:.12em">${esc(liv.code_confirmation)}</strong> <span style="opacity:.85">(si le client l'a perdu)</span>` : ""}</div>` : ""}
        ${metaFidelite(c) ? `<div class="prep-badge">⭐ Fidélité ${esc(metaFidelite(c).telephone || "")} : +${metaFidelite(c).points_gagnes || 0} point${(metaFidelite(c).points_gagnes || 0) > 1 ? "s" : ""}${metaFidelite(c).points_utilises ? ` · −${metaFidelite(c).points_utilises} points utilisés (−${eur(metaFidelite(c).reduction_cents || 0)})` : ""}</div>` : ""}
        <ul>${(c.lignes || []).filter((l) => !l._meta).map((l) => `<li><strong>${l.qte} × ${esc(l.nom)}</strong>
          ${l.options && l.options.length ? `<br><span style="color:var(--muted)">${esc(l.options.join(" · "))}</span>` : ""}
          ${l.sauces && l.sauces.length ? `<br><span style="color:var(--muted)">Sauces : ${esc(l.sauces.join(", "))}</span>` : ""}
          ${l.sans && l.sans.length ? `<br>${l.sans.map((s) => `<span class="sans-rouge">SANS ${esc(s)}</span>`).join(" · ")}` : ""}
        </li>`).join("")}</ul>
        <div class="actions">
          ${c.statut === "nouvelle" ? `<button class="btn btn-orange" data-statut="${c.id}|preparation">Commencer la préparation</button>` : ""}
          ${c.statut === "preparation" ? `<button class="btn btn-vert" data-statut="${c.id}|prete">Marquer comme prête</button>` : ""}
          ${c.statut === "prete" && liv && !liv.parti ? `<button class="btn btn-orange" data-livreur="${c.id}">🛵 Le livreur est parti</button>` : ""}
          ${c.statut === "prete" && liv && liv.parti ? `<button class="btn btn-noir" data-statut="${c.id}|servie">Livrée</button>` : ""}
          ${c.statut === "prete" && estPayee(c) && !liv ? `<button class="btn btn-noir" data-statut="${c.id}|servie">Servie / récupérée</button>` : ""}
          ${c.type === "sur_place" && c.paiement_statut === "non_payee"
            ? `<button class="btn btn-vert" data-encaisser="${c.id}">Marquer comme payée au comptoir · ${eur(c.total_cents)}</button>` : ""}
          ${c.statut !== "annulee" && c.statut !== "servie"
            ? `<button class="btn btn-rouge-ghost" data-statut="${c.id}|annulee">Annuler</button>` : ""}
        </div>
      </div>`;
    }

    function ouvrirTempsPreparation(c) {
      const modal = ouvrirModal(`
        <button class="fermer" id="tp-fermer" aria-label="Fermer">×</button>
        <h2>Temps de préparation estimé</h2>
        <p style="color:var(--muted);line-height:1.55">Commande ${esc(c.numero || "")} — dans combien de temps sera-t-elle prête ? Le client verra ce délai dans son suivi, pour savoir quand partir de chez lui.</p>
        <div class="tp-grille">
          ${[5,10,15,20,25,30,35,40,45,50,55,60].map((m) =>
            `<button class="tp-case" data-minutes="${m}">${m} min</button>`).join("")}
        </div>`);
      modal.querySelector("#tp-fermer").addEventListener("click", fermerModal);
      modal.querySelectorAll("[data-minutes]").forEach((b) =>
        b.addEventListener("click", async () => {
          const minutes = Number(b.dataset.minutes);
          const lignes = (c.lignes || []).filter((l) => !l._meta || l._meta === "livraison" || l._meta === "fidelite");
          lignes.push({ _meta: "preparation", minutes, debut: new Date().toISOString() });
          fermerModal();
          await window.M2P.majCommande(c.id, { statut: "preparation", lignes });
          commandes = await window.M2P.listerCommandes(slug);
          toast(`Préparation lancée : prête dans environ ${minutes} minutes.`);
          rendre();
        }));
    }

    function rendreProduits() {
      const cats = commerce.categories || [];
      if (!cats.length) return `<div class="vide"><p>Aucun produit chargé.</p></div>`;
      return cats.map((cat) => `
        <h2 class="cat-titre">${esc(cat.label)}</h2>
        <div class="prod-liste">${cat.items.map((i) => `
          <div class="prod-ligne ${i.rupture ? "en-rupture" : ""}">
            <img src="${esc(i.image || cat.image || "")}" alt="" loading="lazy">
            <div class="prod-infos"><strong>${esc(i.name)}</strong>
              <span>${eur(i.priceCents)}${i.rupture ? ` · <span class="prod-rupture-txt">En rupture</span>` : ""}</span></div>
            <button class="btn ${i.rupture ? "btn-vert" : "btn-rouge-ghost"}" data-rupture="${esc(i.id)}" style="padding:10px 16px">
              ${i.rupture ? "Remettre en stock" : "Mettre en rupture"}</button>
          </div>`).join("")}
        </div>`).join("");
    }

    function rendreFidelite() {
      const parTel = new Map();
      commandes.filter((c) => c.statut !== "annulee").forEach((c) => {
        const m = metaFidelite(c); if (!m) return;
        const cle = String(m.telephone || "").replace(/\D/g, "");
        const e = parTel.get(cle) || { tel: m.telephone, solde: 0, commandes: 0 };
        e.solde += (m.points_gagnes || 0) - (m.points_utilises || 0);
        e.commandes += 1; parTel.set(cle, e);
      });
      const liste = [...parTel.values()].sort((a, b) => b.solde - a.solde);
      if (!liste.length) return `<div class="vide"><p>Aucun client fidèle pour l'instant.<br>10 € d'achat = 1 point · 1 point = 1 € offert, avec le numéro de téléphone.</p></div>`;
      return `<p style="color:var(--muted)">10 € d'achat = 1 point · 1 point = 1 € offert. Soldes calculés depuis les commandes payées.</p>
        <div class="prod-liste">${liste.map((e) => `
          <div class="prod-ligne"><div class="prod-infos">
            <strong>⭐ ${esc(e.tel)}</strong>
            <span>${e.commandes} commande${e.commandes > 1 ? "s" : ""} avec points</span></div>
            <strong style="font-size:1.15rem;color:var(--orange)">${e.solde} point${e.solde > 1 ? "s" : ""}</strong>
          </div>`).join("")}</div>`;
    }

    function rendre() {
      if (!commerce) return;
      if (!connecte()) return rendreCode();
      const jour = duJour();
      const file = jour.filter((c) => c.statut !== "annulee" && !terminee(c) && !livreurParti(c));
      const nouvelles = file.filter((c) => c.statut === "nouvelle").length;
      const enLigne = jour.filter((c) => c.paiement_statut === "payee_en_ligne" && c.statut !== "annulee");
      const comptoir = jour.filter((c) => c.paiement_statut === "payee_comptoir" && c.statut !== "annulee");
      const reste = jour.filter((c) => c.paiement_statut === "non_payee" && c.statut !== "annulee");
      const somme = (cs) => cs.reduce((n, c) => n + c.total_cents, 0);

      app.innerHTML = `
      ${bandeauDemo()}
      <div class="topbar"><div class="wrap">
        <div><h1>${esc(commerce.nom)} <span class="o">· Commerçant</span></h1>
        <div class="infos">Commandes en direct · ${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn ${sonActif ? "btn-orange" : "btn-blanc"}" id="bouton-son" style="padding:11px 18px">${sonActif ? "🔔 Alerte sonore activée" : "🔕 Activer l'alerte sonore"}</button>
          <button class="btn btn-blanc" id="bouton-sortir" style="padding:11px 18px">Verrouiller</button>
        </div>
      </div></div>
      <div class="wrap" style="padding-bottom:70px">
        <div class="compteurs">
          <div class="compteur orange"><div class="v">${nouvelles}</div><div class="l">Nouvelles commandes</div></div>
          <div class="compteur"><div class="v">${eur(somme(enLigne))}</div><div class="l">Encaissé en ligne (${enLigne.length})</div></div>
          <div class="compteur"><div class="v">${eur(somme(comptoir))}</div><div class="l">Payé au comptoir (${comptoir.length})</div></div>
          <div class="compteur"><div class="v">${eur(somme(reste))}</div><div class="l">Reste à encaisser (${reste.length})</div></div>
        </div>
        <div class="onglets">
          <button class="onglet ${onglet === "file" ? "sel" : ""}" data-onglet="file">Commandes en cours (${file.length})</button>
          <button class="onglet ${onglet === "historique" ? "sel" : ""}" data-onglet="historique">Toutes les commandes de la journée</button>
          <button class="onglet ${onglet === "produits" ? "sel" : ""}" data-onglet="produits">Produits${(commerce.ruptures || []).length ? ` (${commerce.ruptures.length} en rupture)` : ""}</button>
          ${slug === "food-716-b" ? `<button class="onglet ${onglet === "fidelite" ? "sel" : ""}" data-onglet="fidelite">⭐ Fidélité</button>` : ""}
        </div>
        ${onglet === "fidelite" ? rendreFidelite()
        : onglet === "produits" ? rendreProduits()
        : onglet === "file" ? (file.length ? file.map(carteCommande).join("")
          : `<div class="vide"><p style="font-size:2.4rem;margin:0">🍽️</p><p>Aucune commande en cours.<br>Les nouvelles commandes apparaîtront ici automatiquement${sonActif ? ", avec l'alerte sonore" : ""}.</p></div>`)
        : `
          <h2 class="cat-titre">Payées en ligne — ${eur(somme(enLigne))}</h2>
          ${enLigne.length ? enLigne.map(carteCommande).join("") : `<p style="color:var(--muted)">Aucune commande payée en ligne aujourd'hui.</p>`}
          <h2 class="cat-titre">Payées au comptoir — ${eur(somme(comptoir))}</h2>
          ${comptoir.length ? comptoir.map(carteCommande).join("") : `<p style="color:var(--muted)">Aucune commande payée au comptoir aujourd'hui.</p>`}
          ${reste.length ? `<h2 class="cat-titre">Reste à encaisser — ${eur(somme(reste))}</h2>${reste.map(carteCommande).join("")}` : ""}
          <div class="recap" style="margin-top:26px">
            <div class="ligne"><span>Payées en ligne</span><span>${eur(somme(enLigne))}</span></div>
            <div class="ligne"><span>Payées au comptoir</span><span>${eur(somme(comptoir))}</span></div>
            <div class="ligne total"><span>Total de la journée</span><span class="o">${eur(somme(enLigne) + somme(comptoir))}</span></div>
            <div class="ligne"><span>Reste à encaisser (non compté)</span><span>${eur(somme(reste))}</span></div>
          </div>`}
        <div style="margin-top:44px;border-top:2px solid var(--gris2);padding-top:24px">
          <button class="btn btn-rouge-ghost" id="bouton-reset">Réinitialiser la journée</button>
          <span style="color:var(--muted);margin-left:12px">Efface les commandes du jour (${jour.length} commande${jour.length > 1 ? "s" : ""}, ${eur(somme(enLigne) + somme(comptoir))} encaissés).</span>
        </div>
      </div>`;

      app.querySelector("#bouton-son").addEventListener("click", () => {
        sonActif = !sonActif;
        localStorage.setItem("m2p_son_" + slug, sonActif ? "1" : "0");
        if (sonActif) bip();
        rendre();
      });
      app.querySelector("#bouton-sortir").addEventListener("click", () => {
        localStorage.removeItem(cleSession); rendre();
      });
      app.querySelectorAll("[data-onglet]").forEach((b) =>
        b.addEventListener("click", () => { onglet = b.dataset.onglet; rendre(); }));
      app.querySelectorAll("[data-rupture]").forEach((b) => b.addEventListener("click", async () => {
        const id = b.dataset.rupture;
        const ruptures = new Set(commerce.ruptures || []);
        if (ruptures.has(id)) ruptures.delete(id); else ruptures.add(id);
        const liste = [...ruptures];
        const infos = (commerce.infos || "") + (liste.length ? ` [[RUPTURES:${liste.join(",")}]]` : "");
        try {
          await window.M2P.majCommerce(slug, { infos });
          commerce = await window.M2P.commerceParSlug(slug);
          toast(ruptures.has(id) ? "Produit mis en rupture : il apparaît grisé côté client." : "Produit remis en stock.");
        } catch (e) { toast("Échec de la mise à jour : " + (e.message || e)); }
        rendre();
      }));
      app.querySelectorAll("[data-statut]").forEach((b) => b.addEventListener("click", async () => {
        const [id, statut] = b.dataset.statut.split("|");
        if (statut === "preparation") {
          const c = commandes.find((x) => x.id === id);
          if (c) return ouvrirTempsPreparation(c);
        }
        if (statut === "annulee" && !confirm("Annuler cette commande ?")) return;
        await window.M2P.majCommande(id, { statut });
        commandes = await window.M2P.listerCommandes(slug);
        rendre();
      }));
      app.querySelectorAll("[data-livreur]").forEach((b) => b.addEventListener("click", async () => {
        const c = commandes.find((x) => x.id === b.dataset.livreur);
        if (!c) return;
        const lignes = (c.lignes || []).map((l) =>
          l && l._meta === "livraison"
            ? { ...l, parti: true, parti_a: new Date().toISOString(),
                gps: l.gps && l.gps.statut === "actif" ? l.gps : { statut: "en_attente" } }
            : l);
        await window.M2P.majCommande(c.id, { lignes });
        commandes = await window.M2P.listerCommandes(slug);
        toast("Le livreur est parti : commande retirée de la file, le client le voit dans son suivi.");
        rendre();
      }));
      app.querySelectorAll("[data-encaisser]").forEach((b) => b.addEventListener("click", async () => {
        const c = commandes.find((x) => x.id === b.dataset.encaisser);
        if (!c || !confirm(`Confirmer l'encaissement de ${eur(c.total_cents)} au comptoir (table ${c.table_numero}) ?`)) return;
        await window.M2P.majCommande(c.id, { paiement_statut: "payee_comptoir", paiement_moyen: "Comptoir" });
        commandes = await window.M2P.listerCommandes(slug);
        toast("Commande marquée comme payée au comptoir.");
        rendre();
      }));
      app.querySelector("#bouton-reset").addEventListener("click", async () => {
        if (!confirm(`Réinitialiser la journée ? Les ${jour.length} commandes du jour seront effacées.`)) return;
        await window.M2P.reinitialiserJournee(slug);
        commandes = await window.M2P.listerCommandes(slug);
        idsConnus = new Set();
        toast("Journée réinitialisée.");
        rendre();
      });
    }

    (async () => {
      app.innerHTML = `<div class="vide"><p>Chargement…</p></div>`;
      try { commerce = await window.M2P.commerceParSlug(slug); }
      catch (e) { app.innerHTML = `<div class="vide"><h1>Erreur</h1><p>${esc(e.message || e)}</p></div>`; return; }
      if (!commerce) {
        app.innerHTML = `<div class="vide"><h1>Commerce introuvable</h1><p><a class="btn btn-orange" href="/">Retour à l'accueil</a></p></div>`;
        return;
      }
      document.title = commerce.nom + " — Espace commerçant · Menu2Poche";
      commandes = await window.M2P.listerCommandes(slug).catch(() => []);
      idsConnus = new Set(commandes.map((c) => c.id));
      rendre();
    })();

    const signatureSansPosition = (cs) => JSON.stringify(cs.map((c) => ({
      ...c,
      lignes: (c.lignes || []).map((l) => l && l._meta === "livraison" && l.gps
        ? { ...l, gps: { statut: l.gps.statut || "" } } : l),
    })));
    return window.M2P.surCommandes(slug, (cs) => {
      const nouvelles = cs.filter((c) => idsConnus && !idsConnus.has(c.id) && c.statut === "nouvelle");
      const avant = signatureSansPosition(commandes);
      commandes = cs;
      idsConnus = new Set(cs.map((c) => c.id));
      if (nouvelles.length && connecte()) bip();
      // Simple position GPS du livreur : pas de re-rendu du tableau.
      if (commerce && connecte() && signatureSansPosition(cs) !== avant) rendre();
    });
  };
})();
