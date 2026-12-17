// ============================================================
// Garage Vollmer — page client /garage-vollmer
// + espace garagiste /garage-vollmer/admin
// Style épuré bleu foncé / blanc / noir. Données via M2P
// (Supabase si configuré, sinon mode démo local).
// ============================================================
(function () {
  const TEL = "03 84 21 00 75";
  const TEL_LIEN = "tel:+33384210075";
  const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

  function statutOuverture(horaires) {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
    const jour = horaires[now.getDay()];
    const mins = now.getHours() * 60 + now.getMinutes();
    const plages = [jour && jour.matin, jour && jour.aprem].filter(Boolean);
    for (const [d, f] of plages) {
      if (mins >= d * 60 && mins < f * 60)
        return { ouvert: true, texte: "Ouvert · ferme à " + fmtH(f) };
      if (mins < d * 60)
        return { ouvert: false, texte: "Fermé · ouvre à " + fmtH(d) };
    }
    for (let i = 1; i <= 7; i++) {
      const j = horaires[(now.getDay() + i) % 7];
      const p = [j && j.matin, j && j.aprem].filter(Boolean)[0];
      if (p) return { ouvert: false, texte: "Fermé · ouvre " + (i === 1 ? "demain" : JOURS[(now.getDay() + i) % 7].toLowerCase()) + " à " + fmtH(p[0]) };
    }
    return { ouvert: false, texte: "Fermé" };
  }
  function fmtH(h) {
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return hh + "h" + (mm ? String(mm).padStart(2, "0") : "");
  }
  function horairesTexte(horaires) {
    const ordre = [1, 2, 3, 4, 5, 6, 0];
    return ordre.map((i) => {
      const j = horaires[i] || {};
      const plages = [j.matin, j.aprem].filter(Boolean)
        .map(([d, f]) => fmtH(d) + "–" + fmtH(f)).join(" · ");
      return `<tr><td>${JOURS[i]}</td><td>${plages || "Fermé"}</td></tr>`;
    }).join("");
  }
  function entete(statut) {
    return `<header class="gv-header"><div class="wrap gv-bar">
      <a class="gv-logo" href="/garage-vollmer">Garage <span>Vollmer</span></a>
      <nav class="gv-nav">
        <a href="#gv-prestations" class="hide-m">Prestations</a>
        <a href="#gv-rdv" class="hide-m">Rendez-vous</a>
        <a href="#gv-devis" class="hide-m">Devis</a>
        <span class="gv-pastille ${statut.ouvert ? "ouverte" : "fermee"}"><i></i>${esc(statut.texte)}</span>
        <a class="gv-tel" href="${TEL_LIEN}">☎ ${TEL}</a>
      </nav></div></header>`;
  }

  // ---------------- Page client ----------------
  window.VueGarage = function (app) {
    document.title = "Garage Vollmer — Belfort | Entretien et réparation automobile";
    app.innerHTML = `<div class="gv"><div class="wrap" style="padding:60px 20px">Chargement…</div></div>`;
    let timer = null;
    (async () => {
      let prestations, reglages;
      try {
        [prestations, reglages] = await Promise.all([
          window.M2P.garagePrestations(), window.M2P.garageReglages(),
        ]);
      } catch (e) {
        prestations = window.M2P.garagePrestationsDefaut;
        reglages = { horaires: window.M2P.garageHorairesDefaut };
      }
      const horaires = reglages.horaires;
      const statut = statutOuverture(horaires);
      const actives = prestations.filter((p) => p.actif !== false);
      app.innerHTML = `<div class="gv">
        ${bandeauDemo()}
        ${entete(statut)}
        <section class="gv-hero"><div class="wrap">
          <span class="gv-chip">Belfort · Depuis 1988</span>
          <h1>Votre voiture entre<br>de bonnes mains.</h1>
          <p class="gv-lead">Entretien, réparation et pneumatiques toutes marques,
          au cœur de Belfort. Prix annoncés avant l'intervention, travail soigné,
          et un accueil qui prend le temps de vous expliquer.</p>
          <div class="gv-cta">
            <a class="btn gv-btn-bleu" href="#gv-rdv">Prendre rendez-vous</a>
            <a class="btn gv-btn-blanc" href="#gv-devis">Demander un devis</a>
          </div>
          <div class="gv-points">
            <span>★ 4,6/5 · environ 85 avis Google</span>
            <span>Toutes marques</span>
            <span>Devis gratuit</span>
          </div>
        </div></section>

        <section class="gv-bloc" id="gv-prestations"><div class="wrap">
          <span class="gv-chip">Nos prestations</span>
          <h2>Des prix clairs, sans surprise</h2>
          <p class="gv-sous">Tarifs indicatifs pour les prestations courantes.
          Pour le reste, demandez un devis gratuit : nous vous répondons
          avec un prix ferme avant toute intervention.</p>
          <div class="gv-grille">
            ${actives.map((p) => `<article class="gv-carte">
              <h3>${esc(p.nom)}</h3>
              <p>${esc(p.description || "")}</p>
              <div class="gv-prix">${eur(p.prix_cents)}${p.suffixe ? `<small> ${esc(p.suffixe)}</small>` : ""}</div>
              ${p.duree ? `<div class="gv-duree">⏱ ${esc(p.duree)}</div>` : ""}
              <a class="gv-lien" href="#gv-rdv" data-prestation="${esc(p.nom)}">Réserver →</a>
            </article>`).join("")}
          </div>
        </div></section>

        <section class="gv-bloc gv-gris" id="gv-rdv"><div class="wrap gv-deux">
          <div>
            <span class="gv-chip">Rendez-vous</span>
            <h2>Réservez votre créneau</h2>
            <p class="gv-sous">Choisissez la prestation et le moment qui vous
            arrange. Nous confirmons votre rendez-vous par téléphone.</p>
            <div class="gv-infos">
              <p><strong>Adresse</strong><br>8 rue Saint-Privat, 90000 Belfort</p>
              <p><strong>Téléphone</strong><br><a href="${TEL_LIEN}">${TEL}</a></p>
              <p><span class="gv-pastille ${statut.ouvert ? "ouverte" : "fermee"}"><i></i>${esc(statut.texte)}</span></p>
              <table class="gv-horaires">${horairesTexte(horaires)}</table>
            </div>
          </div>
          <form class="gv-form" id="gv-form-rdv">
            <label class="champ">Prestation
              <select name="prestation" required>
                ${actives.map((p) => `<option>${esc(p.nom)}</option>`).join("")}
                <option>Autre / je ne sais pas</option>
              </select></label>
            <div class="gv-ligne">
              <label class="champ">Date souhaitée<input type="date" name="date" required></label>
              <label class="champ">Heure souhaitée
                <select name="heure" required>
                  ${["08:00","09:00","10:00","11:00","14:00","15:00","16:00","17:00"]
                    .map((h) => `<option>${h}</option>`).join("")}
                </select></label>
            </div>
            <label class="champ">Votre nom<input name="nom" required autocomplete="name"></label>
            <div class="gv-ligne">
              <label class="champ">Téléphone<input name="telephone" type="tel" required autocomplete="tel"></label>
              <label class="champ">E-mail (facultatif)<input name="email" type="email" autocomplete="email"></label>
            </div>
            <label class="champ">Votre véhicule (marque, modèle, année)
              <input name="vehicule" placeholder="Ex. Peugeot 308, 2019"></label>
            <label class="champ">Message (facultatif)<textarea name="message" rows="3"></textarea></label>
            <button class="btn gv-btn-bleu gv-plein" type="submit">Envoyer ma demande de rendez-vous</button>
            <p class="gv-note">Sans engagement. Nous vous rappelons pour confirmer.</p>
          </form>
        </div></section>

        <section class="gv-bloc" id="gv-devis"><div class="wrap gv-deux">
          <div>
            <span class="gv-chip">Devis gratuit</span>
            <h2>Un bruit, un voyant,<br>une panne ?</h2>
            <p class="gv-sous">Décrivez votre véhicule et le problème rencontré :
            plus vous êtes précis, plus notre devis sera juste. Réponse rapide
            pendant nos horaires d'ouverture.</p>
            <ul class="gv-liste">
              <li>Devis gratuit et sans engagement</li>
              <li>Prix ferme annoncé avant l'intervention</li>
              <li>Anciennes pièces présentées sur demande</li>
            </ul>
          </div>
          <form class="gv-form" id="gv-form-devis">
            <div class="gv-ligne">
              <label class="champ">Marque<input name="marque" required placeholder="Ex. Citroën"></label>
              <label class="champ">Modèle<input name="modele" required placeholder="Ex. C4 Picasso"></label>
            </div>
            <div class="gv-ligne">
              <label class="champ">Année<input name="annee" inputmode="numeric" placeholder="Ex. 2016"></label>
              <label class="champ">Motorisation<input name="motorisation" placeholder="Ex. 1.6 HDi 120"></label>
            </div>
            <div class="gv-ligne">
              <label class="champ">Kilométrage<input name="kilometrage" inputmode="numeric" placeholder="Ex. 145 000 km"></label>
              <label class="champ">Immatriculation (facultatif)<input name="immatriculation" placeholder="Ex. AB-123-CD"></label>
            </div>
            <label class="champ">Décrivez la panne ou le travail souhaité
              <textarea name="panne" rows="4" required
                placeholder="Ex. Bruit de claquement à l'avant droit sur les dos d'âne, depuis une semaine…"></textarea></label>
            <label class="champ">Votre nom<input name="nom" required autocomplete="name"></label>
            <div class="gv-ligne">
              <label class="champ">Téléphone<input name="telephone" type="tel" required autocomplete="tel"></label>
              <label class="champ">E-mail (facultatif)<input name="email" type="email" autocomplete="email"></label>
            </div>
            <button class="btn gv-btn-bleu gv-plein" type="submit">Envoyer ma demande de devis</button>
            <p class="gv-note">Vos informations ne servent qu'à traiter votre demande.</p>
          </form>
        </div></section>

        <footer class="gv-footer"><div class="wrap">
          <p class="gv-logo">Garage <span>Vollmer</span></p>
          <p>8 rue Saint-Privat, 90000 Belfort · <a href="${TEL_LIEN}">${TEL}</a></p>
          <p class="gv-note">Entretien et réparation automobile toutes marques, depuis 1988.</p>
          <p class="gv-note"><a href="/garage-vollmer/admin">Espace garagiste</a> · Site créé par <a href="/">Menu2Poche</a></p>
        </div></footer>
        <div class="gv-barre">
          <a class="btn gv-btn-blanc" href="${TEL_LIEN}">☎ Appeler</a>
          <a class="btn gv-btn-bleu" href="#gv-rdv">Rendez-vous</a>
        </div>
      </div>`;

      // Liens "Réserver" : pré-sélectionner la prestation.
      app.querySelectorAll("[data-prestation]").forEach((a) =>
        a.addEventListener("click", () => {
          const sel = app.querySelector('#gv-form-rdv select[name="prestation"]');
          if (sel) sel.value = a.dataset.prestation;
        }));

      const envoyer = (formId, fn, msg) => {
        const form = app.querySelector(formId);
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const btn = form.querySelector("button[type=submit]");
          btn.disabled = true; btn.textContent = "Envoi en cours…";
          try {
            await fn(Object.fromEntries(new FormData(form).entries()));
            form.innerHTML = `<div class="gv-merci"><div class="gv-merci-ico">✓</div>
              <h3>Demande envoyée !</h3><p>${msg}</p>
              <p><a href="${TEL_LIEN}">Une urgence ? Appelez-nous au ${TEL}</a></p></div>`;
            toast("Demande envoyée au Garage Vollmer");
          } catch (err) {
            btn.disabled = false; btn.textContent = "Réessayer l'envoi";
            toast("Envoi impossible : " + (err.message || err));
          }
        });
      };
      envoyer("#gv-form-rdv", (d) => window.M2P.garageCreerRdv(d),
        "Nous vous rappelons très vite pour confirmer votre rendez-vous.");
      envoyer("#gv-form-devis", (d) => window.M2P.garageCreerDevis(d),
        "Nous étudions votre demande et revenons vers vous avec un prix.");

      // Pastille en direct : rafraîchir chaque minute.
      timer = setInterval(() => {
        const s = statutOuverture(horaires);
        app.querySelectorAll(".gv-pastille").forEach((el) => {
          el.className = "gv-pastille " + (s.ouvert ? "ouverte" : "fermee");
          el.innerHTML = "<i></i>" + esc(s.texte);
        });
      }, 60000);
    })();
    return () => { if (timer) clearInterval(timer); };
  };

  // ---------------- Espace garagiste ----------------
  window.VueGarageAdmin = function (app) {
    document.title = "Garage Vollmer — Espace garagiste";
    const codeAttendu = (window.M2P_CONFIG || {}).demoGarageCode || "1988";
    if (sessionStorage.getItem("gv_admin") !== "1") {
      app.innerHTML = `<div class="gv"><div class="wrap gv-connexion">
        ${bandeauDemo()}
        <p class="gv-logo">Garage <span>Vollmer</span></p>
        <h1>Espace garagiste</h1>
        <p class="gv-sous">Entrez votre code d'accès pour gérer vos
        rendez-vous, vos demandes de devis, vos prix et vos horaires.</p>
        <form id="gv-code-form">
          <label class="champ">Code d'accès
            <input name="code" type="password" inputmode="numeric" autocomplete="current-password" required></label>
          <button class="btn gv-btn-bleu gv-plein" type="submit">Se connecter</button>
        </form>
        <p class="gv-note"><a href="/garage-vollmer">← Retour au site</a></p>
      </div></div>`;
      app.querySelector("#gv-code-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const code = new FormData(e.target).get("code");
        if (String(code).trim() === codeAttendu) {
          sessionStorage.setItem("gv_admin", "1");
          window.VueGarageAdmin(app);
        } else toast("Code incorrect");
      });
      return;
    }

    app.innerHTML = `<div class="gv"><div class="wrap" style="padding:40px 20px">Chargement…</div></div>`;
    (async () => {
      let prestations, reglages, rdvs, devis;
      try {
        [prestations, reglages, rdvs, devis] = await Promise.all([
          window.M2P.garagePrestations(), window.M2P.garageReglages(),
          window.M2P.garageListerRdv(), window.M2P.garageListerDevis(),
        ]);
      } catch (e) {
        app.innerHTML = `<div class="gv"><div class="wrap" style="padding:40px 20px">
          <h1>Base de données non prête</h1>
          <p>Exécutez <code>schema-garage-vollmer.sql</code> dans Supabase
          (SQL Editor), puis rechargez cette page.</p>
          <p class="gv-note">${esc(e.message || e)}</p></div></div>`;
        return;
      }
      const statutLabel = { nouveau: "Nouveau", confirme: "Confirmé", en_cours: "En cours",
        devis_envoye: "Devis envoyé", termine: "Terminé", annule: "Annulé", sans_suite: "Sans suite" };
      const selectStatut = (type, item, options) =>
        `<select class="gv-statut" data-type="${type}" data-id="${item.id}">
          ${options.map((o) => `<option value="${o}" ${item.statut === o ? "selected" : ""}>${statutLabel[o]}</option>`).join("")}
        </select>`;
      const dateFr = (iso) => iso ? new Date(iso).toLocaleDateString("fr-FR",
        { weekday: "short", day: "numeric", month: "short" }) : "";

      app.innerHTML = `<div class="gv">
        ${bandeauDemo()}
        <header class="gv-header"><div class="wrap gv-bar">
          <a class="gv-logo" href="/garage-vollmer">Garage <span>Vollmer</span></a>
          <nav class="gv-nav"><span class="hide-m">Espace garagiste</span>
            <button class="gv-tel" id="gv-deconnexion" type="button">Se déconnecter</button></nav>
        </div></header>
        <div class="wrap gv-admin">
          <section>
            <h2>Rendez-vous (${rdvs.length})</h2>
            ${rdvs.length ? rdvs.map((r) => `<article class="gv-demande">
              <div class="gv-demande-tete"><strong>${esc(r.prestation)}</strong>
                ${selectStatut("rdv", r, ["nouveau", "confirme", "termine", "annule"])}</div>
              <p>📅 ${esc(r.date || "")} à ${esc(r.heure || "")} · ${esc(r.nom)}
                 · <a href="tel:${esc(r.telephone)}">${esc(r.telephone)}</a>
                 ${r.email ? "· " + esc(r.email) : ""}</p>
              ${r.vehicule ? `<p>🚗 ${esc(r.vehicule)}</p>` : ""}
              ${r.message ? `<p>${esc(r.message)}</p>` : ""}
              <p class="gv-note">Reçu le ${dateFr(r.created_at)}</p>
            </article>`).join("") : `<p class="gv-sous">Aucun rendez-vous pour le moment.</p>`}
          </section>
          <section>
            <h2>Demandes de devis (${devis.length})</h2>
            ${devis.length ? devis.map((d) => `<article class="gv-demande">
              <div class="gv-demande-tete"><strong>${esc(d.marque)} ${esc(d.modele)}${d.annee ? " · " + esc(d.annee) : ""}</strong>
                ${selectStatut("devis", d, ["nouveau", "en_cours", "devis_envoye", "termine", "sans_suite"])}</div>
              <p>${[d.motorisation, d.kilometrage, d.immatriculation].filter(Boolean).map(esc).join(" · ")}</p>
              <p>🔧 ${esc(d.panne)}</p>
              <p>${esc(d.nom)} · <a href="tel:${esc(d.telephone)}">${esc(d.telephone)}</a>
                 ${d.email ? "· " + esc(d.email) : ""}</p>
              <p class="gv-note">Reçu le ${dateFr(d.created_at)}</p>
            </article>`).join("") : `<p class="gv-sous">Aucune demande de devis pour le moment.</p>`}
          </section>
          <section>
            <h2>Prix des prestations</h2>
            <p class="gv-sous">Modifiez un prix puis enregistrez : le site public
            se met à jour immédiatement. Décochez pour masquer une prestation.</p>
            <form id="gv-form-prix">
              ${prestations.map((p) => `<div class="gv-prix-ligne">
                <label><input type="checkbox" name="actif_${p.id}" ${p.actif !== false ? "checked" : ""}> ${esc(p.nom)}</label>
                <span><input type="number" step="0.01" min="0" name="prix_${p.id}"
                  value="${(p.prix_cents / 100).toFixed(2)}"> €</span>
              </div>`).join("")}
              <button class="btn gv-btn-bleu" type="submit">Enregistrer les prix</button>
            </form>
          </section>
          <section>
            <h2>Horaires d'ouverture</h2>
            <p class="gv-sous">Laissez une plage vide pour fermer ce créneau
            (ex. samedi et dimanche). La pastille ouvert/fermé du site suit
            ces horaires en direct.</p>
            <form id="gv-form-horaires">
              ${[1, 2, 3, 4, 5, 6, 0].map((i) => {
                const j = reglages.horaires[i] || {};
                const t = (plage, k) => plage
                  ? String(Math.floor(plage[k])).padStart(2, "0") + ":" + String(Math.round((plage[k] % 1) * 60)).padStart(2, "0") : "";
                return `<div class="gv-horaire-ligne"><span>${JOURS[i]}</span>
                  <input type="time" name="j${i}_md" value="${t(j.matin, 0)}">
                  <input type="time" name="j${i}_mf" value="${t(j.matin, 1)}">
                  <span>·</span>
                  <input type="time" name="j${i}_ad" value="${t(j.aprem, 0)}">
                  <input type="time" name="j${i}_af" value="${t(j.aprem, 1)}"></div>`;
              }).join("")}
              <button class="btn gv-btn-bleu" type="submit">Enregistrer les horaires</button>
            </form>
          </section>
        </div></div>`;

      app.querySelector("#gv-deconnexion").addEventListener("click", () => {
        sessionStorage.removeItem("gv_admin");
        window.naviguer("/garage-vollmer");
      });
      app.querySelectorAll(".gv-statut").forEach((sel) =>
        sel.addEventListener("change", async () => {
          try {
            if (sel.dataset.type === "rdv") await window.M2P.garageMajRdv(sel.dataset.id, { statut: sel.value });
            else await window.M2P.garageMajDevis(sel.dataset.id, { statut: sel.value });
            toast("Statut mis à jour");
          } catch (e) { toast("Erreur : " + (e.message || e)); }
        }));
      app.querySelector("#gv-form-prix").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          for (const p of prestations) {
            await window.M2P.garageMajPrestation(p.id, {
              prix_cents: Math.round(parseFloat(fd.get("prix_" + p.id) || "0") * 100),
              actif: fd.get("actif_" + p.id) === "on",
            });
          }
          toast("Prix enregistrés, site mis à jour");
        } catch (err) { toast("Erreur : " + (err.message || err)); }
      });
      app.querySelector("#gv-form-horaires").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const conv = (v) => { if (!v) return null; const [h, m] = v.split(":").map(Number); return h + m / 60; };
        const horaires = [];
        for (let i = 0; i < 7; i++) {
          const md = conv(fd.get(`j${i}_md`)), mf = conv(fd.get(`j${i}_mf`));
          const ad = conv(fd.get(`j${i}_ad`)), af = conv(fd.get(`j${i}_af`));
          horaires[i] = {
            matin: md !== null && mf !== null ? [md, mf] : null,
            aprem: ad !== null && af !== null ? [ad, af] : null,
          };
        }
        try {
          await window.M2P.garageMajReglages({ horaires });
          toast("Horaires enregistrés, site mis à jour");
        } catch (err) { toast("Erreur : " + (err.message || err)); }
      });
    })();
  };
})();
