// Page d'accueil publique + devis en ligne (demande de rappel
// enregistrée via M2P.creerDevis : Supabase ou démo locale).
(function () {
  const FORMULES = [
    { id: "simple", nom: "Menu Simple Digital", creation: 10000, abo: 990, pop: false,
      points: ["Menu par catégories, photos et descriptions", "6 langues pour vos clients de passage",
        "Suggestions de plats, boissons et desserts", "QR code prêt à imprimer",
        "Lien vers votre fiche Google et vos réseaux", "Modifications illimitées sous 24 h, toute l'année",
        "Mise en ligne sous 48 h"] },
    { id: "commande", nom: "Menu + Prise de Commande", creation: 15000, abo: 1990, pop: false,
      points: ["Tout le Menu Simple Digital", "Commande à table et à emporter",
        "Sauces et ingrédients personnalisables", "Espace commerçant protégé par code",
        "Alerte sonore à chaque commande", "Statuts en direct et historique de la journée",
        "Commandes gérées et stockées sur nos serveurs", "Paiement au comptoir"] },
    { id: "paiement", nom: "Menu + Commande + Paiement en Ligne", creation: 20000, abo: 2990, pop: true,
      points: ["Tout Menu + Prise de Commande", "Paiement carte, Apple Pay et Google Pay",
        "Vous ne préparez que des commandes déjà payées", "Zéro fausse commande, zéro client absent",
        "Argent reversé directement sur votre compte bancaire"] },
  ];
  const OPTIONS = [
    { id: "chevalets10", nom: "Pack 10 chevalets acrylique QR", prix: 5900, prixJourMeme: 3900, qte: true,
      img: "/assets/food716/hero.jpg", desc: "Chevalets acrylique prêts à poser sur vos tables, QR code de votre menu. 39 € si signature le jour même." },
    { id: "chevalets20", nom: "Pack 20 chevalets acrylique QR", prix: 9900, qte: true,
      img: "/assets/food716/burger.jpg", desc: "Pour équiper toute la salle d'un coup." },
    { id: "plaque", nom: "Plaque comptoir premium gravée NFC", prix: 4900, qte: true,
      img: "/assets/food716/pizza.jpg", desc: "Plaque gravée bois ou plexi avec QR code et puce NFC, à poser au comptoir." },
    { id: "plaques-metal", nom: "Plaques métalliques QR", surDevis: true, qte: true,
      img: "/assets/food716/tacos.jpg", desc: "Plaques métal gravées, prix selon quantité — nous vous rappelons avec le tarif." },
    { id: "papier", nom: "Impressions papier plastifié QR", surDevis: true, qte: true,
      img: "/assets/food716/sandwich.jpg", desc: "Cartes QR plastifiées à poser sur les tables, prix selon quantité." },
    { id: "tablette-achat", nom: "Tablette + support (achat)", prix: 25000, qte: true,
      img: "/assets/food716/assiette.jpg", desc: "Tablette configurée avec votre espace commerçant, prête à recevoir les commandes." },
    { id: "tablette-location", nom: "Tablette + support (location)", abo: 1500, qte: true,
      img: "/assets/food716/panini.jpg", desc: "15 €/mois sans engagement, résiliable à tout moment. Casse ou perte : remboursement intégral de 250 €." },
  ];

  window.VueAccueil = function (app) {
    const tel = window.M2P.cfg.telephone || "07 52 22 94 57";
    const telHref = "tel:+33" + tel.replace(/\D/g, "").replace(/^0/, "");
    app.innerHTML = `
    ${bandeauDemo()}
    <header class="site"><div class="wrap bar">
      <a href="/"><img class="logo" src="/assets/logo.png" alt="Menu2Poche"></a>
      <nav>
        <a class="hide-m" href="#formules">Formules</a>
        <a class="hide-m" href="#options">Options</a>
        <a class="hide-m" href="/food-716">Exemple Food 716</a>
        <a href="${telHref}">${esc(tel)}</a>
        <a class="btn btn-orange" style="padding:11px 20px" href="#devis">Demander un devis</a>
      </nav>
    </div></header>

    <div class="hero"><div class="wrap">
      <span class="chip">Menus digitaux QR code · Partout en France</span>
      <h1>Votre menu, dans la poche<br>de <span class="o">vos clients</span>.</h1>
      <p class="lead">Nous créons votre menu digital à partir de votre carte papier : vos clients scannent le QR code sur la table, voient votre carte en 6 langues, commandent et paient depuis leur téléphone. Nous nous occupons de tout, vous n'avez rien à installer.</p>
      <div class="cta">
        <a class="btn btn-orange" href="#devis">Faire mon devis en ligne</a>
        <a class="btn btn-blanc" href="/food-716">Voir un exemple réel</a>
      </div>
      <div class="points"><span>Sans engagement</span><span>Mise en ligne sous 48 h</span><span>Modifications sous 24 h</span><span>Notre équipe vous accompagne de A à Z</span></div>
    </div></div>

    <section class="bloc"><div class="wrap">
      <span class="chip">Comment ça marche</span>
      <h2 class="titre">Nous créons, vous servez.</h2>
      <p class="sous">Vous nous envoyez une photo de votre carte, nous la transformons en menu digital complet, et vos clients y accèdent par une adresse simple du type menu2poche.fr/votre-commerce.</p>
      <div class="grille g3">
        <div class="carte"><div class="num">1</div><h3>Vous nous envoyez votre carte</h3><p>Une simple photo suffit. Nous saisissons plats, prix et allergènes, et vous validez avant la mise en ligne.</p></div>
        <div class="carte"><div class="num">2</div><h3>Nous mettons votre menu en ligne</h3><p>Catégories, photos, 6 langues, suggestions qui vendent, et vos QR codes prêts à imprimer pour les tables.</p></div>
        <div class="carte"><div class="num">3</div><h3>Vos clients commandent</h3><p>À table ou à emporter, avec ou sans paiement en ligne. Les commandes arrivent en direct sur votre tablette, avec une alerte sonore.</p></div>
      </div>
    </div></section>

    <section class="bloc gris" id="formules"><div class="wrap">
      <span class="chip">Nos formules</span>
      <h2 class="titre">Choisissez votre niveau.</h2>
      <p class="sous">Le menu seul à moins de 10 € par mois, la commande à table, ou la commande payée en ligne où vous ne préparez que ce qui est déjà payé. Sans engagement, résiliable à tout moment.</p>
      <div class="grille g3">
        ${FORMULES.map((f) => `
        <div class="carte formule ${f.pop ? "pop" : ""}">
          ${f.pop ? '<span class="badge-pop">Le plus complet</span>' : ""}
          <h3>${esc(f.nom)}</h3>
          <div class="prix">${eur(f.creation)}</div>
          <div class="abo">de création, puis ${eur(f.abo)}/mois sans engagement</div>
          ${f.id === "paiement" ? '<div class="abo" style="margin-top:6px">Commission par paiement : 2,75 % + 0,25 € *</div>' : ""}
          <ul>${f.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <button class="btn ${f.pop ? "btn-orange" : "btn-noir"}" data-devis-formule="${f.id}">Choisir cette formule</button>
        </div>`).join("")}
      </div>
      <div class="frais"><strong>* Comment fonctionnent les frais de paiement :</strong>
        sur chaque commande payée en ligne, les frais totaux sont de <strong>2,75 % + 0,25 €</strong>,
        qui se décomposent en commission Menu2Poche de 1,25 % et frais Stripe de 1,5 % + 0,25 €.
        Stripe encaisse la carte, Apple Pay et Google Pay, et reverse l'argent directement sur le compte bancaire de votre entreprise.
        Exemple : sur une commande de 20 €, les frais sont de 0,80 € et il vous reste 19,20 €.
        Aucun frais sur les commandes payées au comptoir. À comparer aux 25 à 30 % des plateformes de livraison.</div>
    </div></section>

    <section class="bloc" id="options"><div class="wrap">
      <span class="chip">Options</span>
      <h2 class="titre">Équipez vos tables et votre comptoir.</h2>
      <p class="sous">Chevalets, plaques et tablette : nous vous livrons tout prêt à l'emploi, avec votre QR code déjà imprimé.</p>
      <div class="grille g4">
        ${OPTIONS.slice(0, 4).map((o) => `
        <div class="carte opt"><img src="${o.img}" alt="${esc(o.nom)}" loading="lazy">
          <h3>${esc(o.nom)}</h3><p>${esc(o.desc)}</p>
          <div class="prix-opt">${o.surDevis ? "Sur devis" : eur(o.prix)}</div></div>`).join("")}
      </div>
    </div></section>

    <section class="bloc noir"><div class="wrap">
      <span class="chip">Exemple réel</span>
      <h2 class="titre">Food 716, en images et en vrai.</h2>
      <p class="sous">Côté client : la carte complète, les sauces au choix, les ingrédients retirables, le paiement en ligne ou la commande à table. Côté commerçant : les commandes en direct, le bandeau rouge des commandes à table non payées, et l'historique de la journée.</p>
      <div class="cta" style="display:flex;gap:14px;flex-wrap:wrap;margin-top:28px">
        <a class="btn btn-orange" href="/food-716">Ouvrir le menu Food 716</a>
        <a class="btn btn-blanc" href="#devis">Je veux la même chose</a>
      </div>
    </div></section>

    <section class="bloc" id="devis"><div class="wrap">
      <span class="chip">Devis en ligne</span>
      <h2 class="titre">Faites votre devis, nous vous rappelons.</h2>
      <p class="sous">Choisissez votre formule et vos options, dites-nous quel jour vous rappeler : notre équipe vous rappelle au créneau choisi, sans engagement.</p>
      <div id="devis-zone"></div>
    </div></section>

    <footer class="site"><div class="wrap">
      <img src="/assets/logo.png" alt="Menu2Poche">
      <p><strong style="color:#fff">Menu2Poche</strong> — Nous créons des menus digitaux QR code pour les commerces, partout en France.</p>
      <p>Une question ? Appelez-nous au <a href="${telHref}" style="color:var(--orange2);font-weight:800">${esc(tel)}</a></p>
      <p style="font-size:.88rem">TVA non applicable, article 293 B du CGI. Le menu digital vient en complément de l'affichage papier obligatoire. Prix et allergènes validés par le commerçant avant publication.</p>
    </div></footer>
    <div class="barre-appel">
      <a class="btn btn-blanc" href="${telHref}">Appeler</a>
      <a class="btn btn-orange" href="#devis">Demander un devis</a>
    </div>`;

    const etat = { formule: "paiement", options: {}, jourMeme: false };
    OPTIONS.forEach((o) => { etat.options[o.id] = { coche: false, qte: 1 }; });

    function totaux() {
      const f = FORMULES.find((x) => x.id === etat.formule);
      let creation = f.creation, abo = f.abo, surDevis = false;
      OPTIONS.forEach((o) => {
        const s = etat.options[o.id];
        if (!s.coche) return;
        if (o.surDevis) surDevis = true;
        if (o.prix) creation += (etat.jourMeme && o.prixJourMeme ? o.prixJourMeme : o.prix) * s.qte;
        if (o.abo) abo += o.abo * s.qte;
      });
      return { f, creation, abo, surDevis };
    }

    function rendreDevis() {
      const zone = document.getElementById("devis-zone");
      const t = totaux();
      zone.innerHTML = `
      <form id="form-devis" novalidate>
      <div class="grille g2" style="align-items:start">
        <div>
          <h3 style="margin:0 0 14px">1. Votre formule</h3>
          ${FORMULES.map((f) => `
          <label class="choix ${etat.formule === f.id ? "sel" : ""}">
            <input type="radio" name="formule" value="${f.id}" ${etat.formule === f.id ? "checked" : ""}>
            <span class="grow"><span class="titre-choix">${esc(f.nom)}</span>
            <span class="desc-choix" style="display:block">${eur(f.creation)} de création + ${eur(f.abo)}/mois${f.id === "paiement" ? " · commission par paiement 2,75 % + 0,25 € *" : ""}</span></span>
          </label>`).join("")}
          <h3 style="margin:26px 0 14px">2. Vos options</h3>
          ${OPTIONS.map((o) => {
            const s = etat.options[o.id];
            const prix = o.surDevis ? "Sur devis" : o.abo ? eur(o.abo) + "/mois" : eur(etat.jourMeme && o.prixJourMeme ? o.prixJourMeme : o.prix);
            return `
          <div class="choix ${s.coche ? "sel" : ""}">
            <input type="checkbox" data-opt="${o.id}" ${s.coche ? "checked" : ""} aria-label="${esc(o.nom)}">
            <img class="vignette" src="${o.img}" alt="" loading="lazy">
            <span class="grow"><span class="titre-choix">${esc(o.nom)} — ${prix}</span>
            <span class="desc-choix" style="display:block">${esc(o.desc)}</span>
            ${s.coche ? `<span class="qte" style="margin-top:10px">
              <button type="button" data-qte="${o.id}|-1">−</button><strong>${s.qte}</strong>
              <button type="button" data-qte="${o.id}|1">+</button></span>` : ""}
            </span>
          </div>`;
          }).join("")}
          <label class="choix ${etat.jourMeme ? "sel" : ""}">
            <input type="checkbox" id="jour-meme" ${etat.jourMeme ? "checked" : ""}>
            <span class="grow"><span class="titre-choix">Signature le jour même</span>
            <span class="desc-choix" style="display:block">Le pack 10 chevalets passe de 59 € à 39 €.</span></span>
          </label>
        </div>
        <div>
          <h3 style="margin:0 0 14px">3. Vos coordonnées</h3>
          <label class="champ">Nom du commerce *<input name="commerce" required autocomplete="organization" placeholder="Ex. Snack du Centre"></label>
          <label class="champ">Votre nom *<input name="contact" required autocomplete="name" placeholder="Prénom et nom"></label>
          <label class="champ">Téléphone *<input name="telephone" required type="tel" autocomplete="tel" placeholder="06 00 00 00 00"></label>
          <label class="champ">E-mail<input name="email" type="email" autocomplete="email" placeholder="vous@exemple.fr"></label>
          <label class="champ">Ville *<input name="ville" required placeholder="Votre ville"></label>
          <h3 style="margin:26px 0 14px">4. Quand vous rappeler ?</h3>
          <label class="champ">Jour souhaité *<input name="jour" type="date" required min="${new Date().toISOString().slice(0, 10)}"></label>
          <label class="champ">Créneau
            <select name="creneau"><option>Matin</option><option selected>Après-midi</option><option>Soirée</option></select></label>
          <label class="champ">Un mot pour notre équipe<textarea name="message" rows="3" placeholder="Ex. Nous avons 12 tables et une carte papier à jour."></textarea></label>
          <div class="recap" id="recap">
            <div class="ligne"><span>${esc(t.f.nom)} — création</span><span>${eur(t.f.creation)}</span></div>
            ${OPTIONS.filter((o) => etat.options[o.id].coche).map((o) => {
              const s = etat.options[o.id];
              const v = o.surDevis ? "Sur devis" : o.abo ? eur(o.abo * s.qte) + "/mois"
                : eur((etat.jourMeme && o.prixJourMeme ? o.prixJourMeme : o.prix) * s.qte);
              return `<div class="ligne"><span>${esc(o.nom)} × ${s.qte}</span><span>${v}</span></div>`;
            }).join("")}
            <div class="ligne total"><span>Total création + options</span><span class="o">${eur(t.creation)}${t.surDevis ? " + sur devis" : ""}</span></div>
            <div class="ligne"><span>Abonnement mensuel, sans engagement</span><span class="o">${eur(t.abo)}/mois</span></div>
            <div class="ligne"><span>Acompte à la signature (50 % du prix de création)</span><span>${eur(t.f.creation / 2)}</span></div>
            <div class="ligne"><span>Reste à la mise en ligne</span><span>${eur(Math.max(0, t.creation - t.f.creation / 2))}</span></div>
            ${etat.formule === "paiement" ? `<div class="ligne" style="font-size:.9rem"><span>* Frais de paiement : 2,75 % + 0,25 € par commande payée en ligne (commission Menu2Poche 1,25 % + frais Stripe 1,5 % + 0,25 €). Aucun frais au comptoir.</span></div>` : ""}
          </div>
          <div id="devis-erreur"></div>
          <button class="btn btn-orange" type="submit" style="width:100%;margin-top:18px">Envoyer ma demande de devis</button>
          <p style="color:var(--muted);font-size:.9rem;text-align:center">Sans engagement. Ou appelez-nous au <a href="${telHref}" style="font-weight:800">${esc(tel)}</a>.</p>
        </div>
      </div></form>`;

      zone.querySelectorAll('input[name="formule"]').forEach((r) =>
        r.addEventListener("change", () => { etat.formule = r.value; rendreDevis(); }));
      zone.querySelectorAll("[data-opt]").forEach((c) =>
        c.addEventListener("change", () => { etat.options[c.dataset.opt].coche = c.checked; rendreDevis(); }));
      zone.querySelectorAll("[data-qte]").forEach((b) =>
        b.addEventListener("click", () => {
          const [id, d] = b.dataset.qte.split("|");
          etat.options[id].qte = Math.max(1, Math.min(99, etat.options[id].qte + Number(d)));
          rendreDevis();
        }));
      zone.querySelector("#jour-meme").addEventListener("change", (e) => {
        etat.jourMeme = e.target.checked; rendreDevis();
      });
      zone.querySelector("#form-devis").addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const champs = ["commerce", "contact", "telephone", "ville", "jour"];
        const manquant = champs.find((c) => !String(fd.get(c) || "").trim());
        const err = document.getElementById("devis-erreur");
        if (manquant) {
          err.innerHTML = `<div class="erreur">Merci de remplir tous les champs marqués d'un astérisque.</div>`;
          e.target.querySelector(`[name="${manquant}"]`).focus();
          return;
        }
        const t2 = totaux();
        const demande = {
          commerce: fd.get("commerce"), contact: fd.get("contact"), telephone: fd.get("telephone"),
          email: fd.get("email") || "", ville: fd.get("ville"),
          formule: t2.f.nom,
          options: OPTIONS.filter((o) => etat.options[o.id].coche)
            .map((o) => ({ nom: o.nom, quantite: etat.options[o.id].qte })),
          signature_jour_meme: etat.jourMeme,
          total_creation_cents: t2.creation, abonnement_cents: t2.abo,
          jour_rappel: fd.get("jour"), creneau_rappel: fd.get("creneau"),
          message: fd.get("message") || "",
        };
        try {
          await window.M2P.creerDevis(demande);
        } catch (ex) {
          err.innerHTML = `<div class="erreur">L'envoi a échoué (${esc(ex.message || ex)}). Appelez-nous au ${esc(tel)}, nous prenons votre demande par téléphone.</div>`;
          return;
        }
        const jourFr = new Date(demande.jour_rappel + "T12:00:00")
          .toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
        zone.innerHTML = `<div class="carte" style="max-width:640px;margin:0 auto;text-align:center">
          <div style="font-size:3rem">✓</div>
          <h3 style="font-size:1.5rem">Demande envoyée</h3>
          <p>Merci ${esc(demande.contact)} ! Notre équipe vous rappelle le <strong>${esc(jourFr)}</strong> (${esc(demande.creneau_rappel.toLowerCase())}) au ${esc(demande.telephone)}.</p>
          <div class="recap" style="text-align:left;margin-top:22px">
            <div class="ligne"><span>Commerce</span><span>${esc(demande.commerce)} — ${esc(demande.ville)}</span></div>
            <div class="ligne"><span>Formule</span><span>${esc(demande.formule)}</span></div>
            ${demande.options.map((o) => `<div class="ligne"><span>${esc(o.nom)}</span><span>× ${o.quantite}</span></div>`).join("")}
            <div class="ligne total"><span>Total création + options</span><span class="o">${eur(demande.total_creation_cents)}</span></div>
            <div class="ligne"><span>Abonnement mensuel</span><span class="o">${eur(demande.abonnement_cents)}/mois</span></div>
          </div>
          <p style="margin-top:20px">Une question d'ici là ? <a href="${telHref}" style="font-weight:800;color:var(--orange)">${esc(tel)}</a></p>
        </div>`;
        zone.scrollIntoView({ behavior: "smooth" });
      });
    }
    rendreDevis();

    app.querySelectorAll("[data-devis-formule]").forEach((b) =>
      b.addEventListener("click", () => {
        etat.formule = b.dataset.devisFormule;
        rendreDevis();
        document.getElementById("devis").scrollIntoView({ behavior: "smooth" });
      }));
    if (location.hash === "#devis" || location.hash === "#formules" || location.hash === "#options") {
      const cible = document.querySelector(location.hash);
      if (cible) setTimeout(() => cible.scrollIntoView(), 60);
    }
  };
})();
