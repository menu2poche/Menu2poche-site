// Routeur + utilitaires partagés Menu2Poche.
// Routes : /  ·  /admin  ·  /:slug  ·  /:slug/commercant
(function () {
  const app = document.getElementById("app");

  window.esc = (s) => String(s ?? "").replace(/[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.eur = (cents) => (cents / 100).toFixed(2).replace(".", ",") + " €";
  window.heure = (iso) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  window.toast = (msg) => {
    const root = document.getElementById("toast-root");
    root.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    setTimeout(() => { root.innerHTML = ""; }, 3200);
  };

  window.ouvrirModal = (html) => {
    const root = document.getElementById("modal-root");
    root.innerHTML = `<div class="modal-fond" id="modal-fond"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    document.getElementById("modal-fond").addEventListener("click", (e) => {
      if (e.target.id === "modal-fond") fermerModal();
    });
    return root.querySelector(".modal");
  };
  window.fermerModal = () => { document.getElementById("modal-root").innerHTML = ""; };

  window.bandeauDemo = () => window.M2P.MODE === "demo"
    ? `<div class="bandeau-demo">Mode démo local — les données restent dans ce navigateur. Branchez Supabase dans config.js pour le vrai système multi-appareils.</div>`
    : "";

  let desabonnement = null;
  function router() {
    if (desabonnement) { try { desabonnement(); } catch {} desabonnement = null; }
    fermerModal();
    document.body.classList.remove("f716");
    const path = location.pathname.replace(/\/+$/, "") || "/";
    const seg = path.split("/").filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (seg.length === 0) return window.VueAccueil(app);
    if (seg[0] === "admin") return window.VueAdmin(app);
    if (seg[0] === "garage-vollmer" && seg.length === 1) {
      desabonnement = window.VueGarage(app) || null;
      return;
    }
    if (seg[0] === "garage-vollmer" && seg.length === 2 && seg[1] === "admin") {
      return window.VueGarageAdmin(app);
    }
    if (seg.length === 2 && seg[1] === "commercant") {
      desabonnement = window.VueCommercant(app, seg[0]) || null;
      return;
    }
    if (seg.length === 2 && seg[1] === "livreur") {
      desabonnement = window.VueLivreur(app, seg[0]) || null;
      return;
    }
    if (seg.length === 1) {
      desabonnement = window.VueClient(app, seg[0]) || null;
      return;
    }
    app.innerHTML = `<div class="vide"><h1>Page introuvable</h1>
      <p>Cette adresse n'existe pas.</p><p><a class="btn btn-orange" href="/">Retour à l'accueil</a></p></div>`;
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="/"]');
    if (!a || a.target === "_blank") return;
    e.preventDefault();
    history.pushState(null, "", a.getAttribute("href"));
    router();
  });
  window.addEventListener("popstate", router);
  window.naviguer = (url) => { history.pushState(null, "", url); router(); };
  router();
})();
