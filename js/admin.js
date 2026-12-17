// Espace admin /admin — commerces, QR codes, demandes de devis,
// vue globale des commandes du jour.
(function () {
  const STATUTS_DEVIS = ["Nouvelle", "À rappeler", "Rappelée", "Signée", "Sans suite"];
  const LIB_FORMULE = { simple: "Menu Simple", commande: "Menu + Commande", paiement: "Menu + Commande + Paiement" };

  window.VueAdmin = function (app) {
    let onglet = "commerces";
    let commerces = [], devis = [], commandes = [];
    const connecte = () => sessionStorage.getItem("m2p_admin") === "1";

    function rendreMotDePasse(erreur) {
      app.innerHTML = `
      ${bandeauDemo()}
      <div class="ecran-code">
        <img src="/assets/logo.png" alt="Menu2Poche">
        <h1 style="margin:0 0 8px">Espace équipe Menu2Poche</h1>
        <p style="color:var(--muted);line-height:1.55">Commerces, QR codes, demandes de devis et commandes du jour.</p>
        ${erreur ? `<div class="erreur">${esc(erreur)}</div>` : ""}
        <form id="form-mdp">
          <input class="code-input" id="mdp" type="password" autocomplete="current-password" placeholder="Mot de passe" style="letter-spacing:.1em;font-size:1.15rem">
          <button class="btn btn-orange" style="width:100%">Entrer</button>
        </form>
        ${window.M2P.MODE === "demo" ? `<p style="color:var(--muted);font-size:.9rem;margin-top:18px">Démo locale : mot de passe <strong>${esc(window.M2P.cfg.demoAdminPassword || "menu2poche-admin")}</strong> (modifiable dans config.js).</p>` : ""}
      </div>`;
      app.querySelector("#form-mdp").addEventListener("submit", async (e) => {
        e.preventDefault();
        if (app.querySelector("#mdp").value === (window.M2P.cfg.demoAdminPassword || "menu2poche-admin")) {
          sessionStorage.setItem("m2p_admin", "1");
          await charger(); rendre();
        } else rendreMotDePasse("Mot de passe incorrect.");
      });
    }

    async function charger() {
      [commerces, devis, commandes] = await Promise.all([
        window.M2P.listerCommerces().catch(() => []),
        window.M2P.listerDevis().catch(() => []),
        window.M2P.listerCommandes(null).catch(() => []),
      ]);
    }

    function urlClient(slug) { return location.origin + "/" + slug; }

    async function afficherQr(commerce) {
      const url = urlClient(commerce.slug);
      const modal = ouvrirModal(`
        <button class="fermer" id="qr-fermer" aria-label="Fermer">×</button>
        <div class="qr-box">
          <h2>QR code — ${esc(commerce.nom)}</h2>
          <p style="color:var(--muted)">À imprimer sur les chevalets et plaques.<br><strong style="color:var(--texte)">${esc(url)}</strong></p>
          <div id="qr-zone" style="margin:20px 0"></div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn btn-orange" id="qr-telecharger">Télécharger le QR (PNG)</button>
            <button class="btn btn-ghost" id="qr-copier">Copier l'adresse</button>
          </div>
        </div>`);
      modal.querySelector("#qr-fermer").addEventListener("click", fermerModal);
      modal.querySelector("#qr-copier").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(url); toast("Adresse copiée."); }
        catch { toast(url); }
      });
      const zone = modal.querySelector("#qr-zone");
      if (window.QRCode && window.QRCode.toCanvas) {
        const canvas = document.createElement("canvas");
        await window.QRCode.toCanvas(canvas, url, { width: 280, margin: 2, color: { dark: "#0a0a0a", light: "#ffffff" } });
        zone.appendChild(canvas);
        modal.querySelector("#qr-telecharger").addEventListener("click", () => {
          const a = document.createElement("a");
          a.download = "qr-" + commerce.slug + ".png";
          a.href = canvas.toDataURL("image/png");
          a.click();
        });
      } else {
        zone.innerHTML = `<div class="erreur">Librairie QR non chargée (connexion internet requise). Adresse du menu : ${esc(url)}</div>`;
      }
    }

    function rendre() {
      if (!connecte()) return rendreMotDePasse();
      const jour = window.M2P.today();
      const cmdJour = commandes.filter((c) => (c.created_at || "").slice(0, 10) === jour && c.statut !== "annulee");
      const caJour = cmdJour.filter((c) => c.paiement_statut !== "non_payee")
        .reduce((n, c) => n + c.total_cents, 0);
      const nouvellesDevis = devis.filter((d) => d.statut === "Nouvelle").length;

      app.innerHTML = `
      ${bandeauDemo()}
      <div class="topbar"><div class="wrap">
        <div><h1>Menu<span class="o">2</span>Poche · Équipe</h1>
        <div class="infos">${window.M2P.MODE === "demo" ? "Mode démo local" : "Connecté à Supabase"} · ${esc(window.M2P.cfg.domaine || "menu2poche.fr")}</div></div>
        <button class="btn btn-blanc" id="sortir" style="padding:11px 18px">Verrouiller</button>
      </div></div>
      <div class="wrap" style="padding-bottom:70px">
        <div class="compteurs">
          <div class="compteur orange"><div class="v">${commerces.length}</div><div class="l">Commerces</div></div>
          <div class="compteur"><div class="v">${nouvellesDevis}</div><div class="l">Nouvelles demandes de devis</div></div>
          <div class="compteur"><div class="v">${cmdJour.length}</div><div class="l">Commandes aujourd'hui</div></div>
          <div class="compteur"><div class="v">${eur(caJour)}</div><div class="l">Encaissé aujourd'hui (tous commerces)</div></div>
        </div>
        <div class="onglets">
          <button class="onglet ${onglet === "commerces" ? "sel" : ""}" data-onglet="commerces">Commerces</button>
          <button class="onglet ${onglet === "devis" ? "sel" : ""}" data-onglet="devis">Demandes de devis (${devis.length})</button>
          <button class="onglet ${onglet === "commandes" ? "sel" : ""}" data-onglet="commandes">Commandes du jour</button>
        </div>
        <div id="admin-zone"></div>
      </div>`;

      app.querySelector("#sortir").addEventListener("click", () => {
        sessionStorage.removeItem("m2p_admin"); rendre();
      });
      app.querySelectorAll("[data-onglet]").forEach((b) =>
        b.addEventListener("click", () => { onglet = b.dataset.onglet; rendre(); }));

      const zone = app.querySelector("#admin-zone");
      if (onglet === "commerces") rendreCommerces(zone);
      else if (onglet === "devis") rendreDevis(zone);
      else rendreCommandes(zone, cmdJour);
    }

    function rendreCommerces(zone) {
      zone.innerHTML = `
      <div class="grille g2" style="align-items:start;margin-top:6px">
        <div>
          ${commerces.map((c) => `
          <div class="commande">
            <div class="entete"><strong style="font-size:1.15rem">${esc(c.nom)}</strong>
              <span class="statut st-preparation">${esc(LIB_FORMULE[c.formule] || c.formule)}</span></div>
            <p style="color:var(--muted);line-height:1.6;margin:0">
              ${esc(c.type)}${c.ville ? " · " + esc(c.ville) : ""}${c.telephone ? " · " + esc(c.telephone) : ""}<br>
              Menu client : <a href="/${esc(c.slug)}" style="font-weight:800;color:var(--orange)">${esc(window.M2P.cfg.domaine || "menu2poche.fr")}/${esc(c.slug)}</a><br>
              Espace commerçant : <a href="/${esc(c.slug)}/commercant" style="font-weight:800;color:var(--orange)">/${esc(c.slug)}/commercant</a>
              ${window.M2P.MODE === "demo" ? `<br>Code commerçant (démo) : <strong>${esc(c.code_commercant)}</strong>` : ""}
            </p>
            <div class="actions">
              <button class="btn btn-orange" data-qr="${esc(c.slug)}" style="padding:11px 20px">QR code</button>
              <a class="btn btn-ghost" href="/${esc(c.slug)}" style="padding:11px 20px">Voir le menu</a>
              <a class="btn btn-ghost" href="/${esc(c.slug)}/commercant" style="padding:11px 20px">Espace commerçant</a>
            </div>
          </div>`).join("") || `<div class="vide">Aucun commerce pour l'instant.</div>`}
        </div>
        <form class="carte" id="form-commerce">
          <h3 style="font-size:1.25rem">Créer un commerce</h3>
          <p style="margin-bottom:18px">Son menu sera accessible à l'adresse choisie, avec son espace commerçant protégé par code.</p>
          <label class="champ">Nom du commerce *<input name="nom" required placeholder="Ex. Pizza Roma"></label>
          <label class="champ">Adresse du menu (slug) *<input name="slug" required placeholder="pizza-roma" pattern="[a-z0-9]+(-[a-z0-9]+)*">
            <small style="color:var(--muted)">Minuscules, chiffres et tirets. Ex. menu2poche.fr/pizza-roma</small></label>
          <label class="champ">Type<input name="type" placeholder="Restaurant, snack, bar, pizzeria…"></label>
          <label class="champ">Ville<input name="ville" placeholder="Ville"></label>
          <label class="champ">Téléphone<input name="telephone" type="tel" placeholder="03 00 00 00 00"></label>
          <label class="champ">Formule
            <select name="formule">
              <option value="simple">Menu Simple — 100 € + 9,90 €/mois</option>
              <option value="commande">Menu + Commande — 150 € + 19,90 €/mois</option>
              <option value="paiement" selected>Menu + Commande + Paiement — 200 € + 29,90 €/mois</option>
            </select></label>
          <label class="champ">Code commerçant *<input name="code" required inputmode="numeric" placeholder="Ex. 1234">
            <small style="color:var(--muted)">Le code que le patron tapera sur sa tablette.</small></label>
          <div id="commerce-erreur"></div>
          <button class="btn btn-orange" style="width:100%">Créer le commerce</button>
          <p style="color:var(--muted);font-size:.9rem">La carte du nouveau commerce se remplit ensuite dans Supabase (tables categories et articles) ou par le seed SQL. En démo locale, un commerce créé sans carte affiche un menu vide.</p>
        </form>
      </div>`;
      zone.querySelectorAll("[data-qr]").forEach((b) => b.addEventListener("click", () => {
        const c = commerces.find((x) => x.slug === b.dataset.qr);
        if (c) afficherQr(c);
      }));
      zone.querySelector("#form-commerce").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          const c = await window.M2P.creerCommerce({
            nom: fd.get("nom").trim(), slug: fd.get("slug").trim().toLowerCase(),
            type: fd.get("type").trim(), ville: fd.get("ville").trim(),
            telephone: fd.get("telephone").trim(), formule: fd.get("formule"),
            code_commercant: fd.get("code").trim(),
          });
          await charger(); rendre();
          toast(`Commerce ${c.nom} créé : /${c.slug}`);
          afficherQr(c);
        } catch (ex) {
          zone.querySelector("#commerce-erreur").innerHTML =
            `<div class="erreur">${esc(ex.message || ex)}</div>`;
        }
      });
    }

    function rendreDevis(zone) {
      if (!devis.length) {
        zone.innerHTML = `<div class="vide"><p style="font-size:2.4rem;margin:0">📩</p>
          <p>Aucune demande de devis pour l'instant.<br>Les demandes envoyées depuis la page d'accueil apparaîtront ici.</p></div>`;
        return;
      }
      const triees = [...devis].sort((a, b) =>
        String(a.jour_rappel || "").localeCompare(String(b.jour_rappel || "")));
      zone.innerHTML = triees.map((d) => `
      <div class="commande ${d.statut === "Nouvelle" ? "nouvelle" : ""}">
        <div class="entete">
          <strong style="font-size:1.12rem">${esc(d.commerce)} — ${esc(d.ville)}</strong>
          <span class="statut ${d.statut === "Nouvelle" ? "st-nouvelle" : d.statut === "Signée" ? "st-prete" : "st-preparation"}">${esc(d.statut)}</span>
          <span style="color:var(--muted);font-weight:700">Rappel : ${esc(d.jour_rappel || "")} · ${esc(d.creneau_rappel || "")}</span>
        </div>
        <p style="line-height:1.65;margin:0">
          ${esc(d.contact)} · <a href="tel:${esc(String(d.telephone || "").replace(/\s/g, ""))}" style="font-weight:800;color:var(--orange)">${esc(d.telephone)}</a>
          ${d.email ? " · " + esc(d.email) : ""}<br>
          <strong>${esc(d.formule)}</strong> · Création + options : <strong>${eur(d.total_creation_cents || 0)}</strong>
          · Abonnement : <strong>${eur(d.abonnement_cents || 0)}/mois</strong>
          ${d.signature_jour_meme ? " · Signature le jour même" : ""}<br>
          ${(d.options || []).length ? "Options : " + d.options.map((o) => `${esc(o.nom)} × ${o.quantite}`).join(", ") + "<br>" : ""}
          ${d.message ? `<span style="color:var(--muted)">« ${esc(d.message)} »</span>` : ""}
        </p>
        <div class="actions">
          ${STATUTS_DEVIS.map((s) => `<button class="btn ${d.statut === s ? "btn-noir" : "btn-ghost"}"
            data-devis-statut="${d.id}|${esc(s)}" style="padding:10px 16px">${esc(s)}</button>`).join("")}
        </div>
      </div>`).join("");
      zone.querySelectorAll("[data-devis-statut]").forEach((b) => b.addEventListener("click", async () => {
        const [id, statut] = b.dataset.devisStatut.split("|");
        await window.M2P.majDevis(id, { statut });
        await charger(); rendre();
      }));
    }

    function rendreCommandes(zone, cmdJour) {
      if (!cmdJour.length) {
        zone.innerHTML = `<div class="vide"><p>Aucune commande aujourd'hui, tous commerces confondus.</p></div>`;
        return;
      }
      const parCommerce = {};
      cmdJour.forEach((c) => { (parCommerce[c.commerce_slug] = parCommerce[c.commerce_slug] || []).push(c); });
      zone.innerHTML = Object.entries(parCommerce).map(([slug, cs]) => {
        const commerce = commerces.find((c) => c.slug === slug);
        const encaisse = cs.filter((c) => c.paiement_statut !== "non_payee")
          .reduce((n, c) => n + c.total_cents, 0);
        return `<h2 class="cat-titre">${esc(commerce ? commerce.nom : slug)} — ${cs.length} commande${cs.length > 1 ? "s" : ""} · ${eur(encaisse)} encaissés</h2>
        <table class="simple"><thead><tr><th>Heure</th><th>Numéro</th><th>Type</th><th>Statut</th><th>Paiement</th><th>Total</th></tr></thead>
        <tbody>${cs.map((c) => `<tr>
          <td>${heure(c.created_at)}</td><td><strong>${esc(c.numero || "")}</strong></td>
          <td>${c.type === "sur_place" ? "Table " + esc(c.table_numero) : "En ligne"}</td>
          <td>${esc(c.statut)}</td>
          <td>${c.paiement_statut === "payee_en_ligne" ? "Payée en ligne" : c.paiement_statut === "payee_comptoir" ? "Payée au comptoir" : "<span class='sans-rouge'>Non payée</span>"}</td>
          <td><strong>${eur(c.total_cents)}</strong></td></tr>`).join("")}
        </tbody></table>`;
      }).join("");
    }

    (async () => {
      if (!connecte()) return rendreMotDePasse();
      app.innerHTML = `<div class="vide"><p>Chargement…</p></div>`;
      await charger(); rendre();
    })();
  };
})();
