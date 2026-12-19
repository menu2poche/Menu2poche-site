// ============================================================
// Couche de données Menu2Poche.
// - Si config.js contient l'URL + la clé anon Supabase : vraie
//   base Postgres + Realtime (commandes en direct).
// - Sinon : MODE DÉMO LOCAL, tout vit dans localStorage et les
//   onglets du même navigateur se parlent (événement storage +
//   BroadcastChannel). Idéal pour tester client / commerçant /
//   admin côte à côte sur le même appareil.
// ============================================================
(function () {
  const cfg = window.M2P_CONFIG || {};
  const supabaseReady = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  let sb = null;
  if (supabaseReady) {
    try { sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey); }
    catch (e) { console.warn("Supabase non initialisé, mode démo local.", e); sb = null; }
  }
  const MODE = sb ? "supabase" : "demo";

  const K = { commerces: "m2p_commerces", commandes: "m2p_commandes", devis: "m2p_devis",
    gvPrestations: "m2p_gv_prestations", gvReglages: "m2p_gv_reglages",
    gvRdv: "m2p_gv_rdv", gvDevis: "m2p_gv_devis" };
  const bc = ("BroadcastChannel" in window) ? new BroadcastChannel("menu2poche") : null;

  const uid = () => (crypto.randomUUID ? crypto.randomUUID()
    : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2));
  const today = () => new Date().toISOString().slice(0, 10);

  function lire(cle, defaut) {
    try { const v = JSON.parse(localStorage.getItem(cle)); return v ?? defaut; }
    catch { return defaut; }
  }
  function ecrire(cle, valeur) {
    localStorage.setItem(cle, JSON.stringify(valeur));
    if (bc) bc.postMessage({ cle });
  }

  // Commerce de démonstration intégré (carte réelle Food 716).
  function commerceDemo() {
    return {
      id: "demo-food-716", slug: "food-716", nom: "Food 716", type: "Snack",
      ville: "Belfort", telephone: "09 54 21 90 20", formule: "paiement",
      code_commercant: cfg.demoMerchantCode || "7160",
      infos: "Halal · Ouvert 7j/7 · Lun–jeu 11h–01h · Ven 11h–13h / 15h–02h · Sam 11h–02h · Dim 11h–01h",
      hero: "/assets/food716/hero.jpg", sauces: window.FOOD716.sauces,
      categories: window.FOOD716.categories, actif: true,
    };
  }
  function seedDemo() {
    const commerces = lire(K.commerces, null);
    if (!commerces || !commerces.length) {
      const b = { ...commerceDemo(), id: "demo-food-716-b", slug: "food-716-b", nom: "Food 716 B" };
      ecrire(K.commerces, [commerceDemo(), b]);
    }
    if (!localStorage.getItem(K.commandes)) ecrire(K.commandes, []);
    if (!localStorage.getItem(K.devis)) ecrire(K.devis, []);
  }
  if (MODE === "demo") seedDemo();

  // ---------- normalisation ----------
  // Ruptures stockées en marqueur en fin du champ infos du commerce
  // (pas de colonne dédiée en base) : [[RUPTURES:slug1,slug2]]
  // Le marqueur est retiré des infos affichées.
  function normCommerce(c) {
    let infos = c.infos || "";
    let ruptures = c.ruptures || [];
    const m = infos.match(/\[\[RUPTURES:([^\]]*)\]\]/);
    if (m) {
      ruptures = m[1] ? m[1].split(",").filter(Boolean) : [];
      infos = infos.replace(m[0], "").trim();
    }
    return {
      id: c.id, slug: c.slug, nom: c.nom, type: c.type || "", ville: c.ville || "",
      telephone: c.telephone || "", formule: c.formule || "commande",
      code_commercant: c.code_commercant || "", infos,
      hero: c.hero || "/assets/food716/hero.jpg",
      sauces: c.sauces || window.FOOD716.sauces,
      categories: c.categories || [], actif: c.actif !== false,
      ruptures,
    };
  }
  function normCommande(c) {
    return {
      id: c.id, commerce_slug: c.commerce_slug, numero: c.numero,
      type: c.type, table_numero: c.table_numero || null, client_nom: c.client_nom || "",
      lignes: c.lignes || [], total_cents: c.total_cents, statut: c.statut || "nouvelle",
      paiement_statut: c.paiement_statut, paiement_moyen: c.paiement_moyen || "",
      created_at: c.created_at || new Date().toISOString(),
    };
  }

  // ---------- API ----------
  async function listerCommerces() {
    if (MODE === "demo") return lire(K.commerces, []).map(normCommerce);
    const { data, error } = await sb.from("commerces").select("*").order("nom");
    if (error) throw error;
    return (data || []).map(normCommerce);
  }

  async function commerceParSlug(slug) {
    if (MODE === "demo") {
      const c = lire(K.commerces, []).find((x) => x.slug === slug);
      if (!c) return null;
      const commerce = normCommerce(c);
      commerce.categories = (commerce.categories || []).map((cat) => ({
        ...cat,
        items: (cat.items || []).map((i) => ({ ...i, rupture: (commerce.ruptures || []).includes(i.id) })),
      }));
      return commerce;
    }
    const { data, error } = await sb.from("commerces").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const commerce = normCommerce(data);
    // Menu depuis categories + articles (si le seed a été exécuté).
    const { data: cats } = await sb.from("categories").select("*")
      .eq("commerce_id", data.id).order("position");
    if (cats && cats.length) {
      const { data: arts } = await sb.from("articles").select("*")
        .eq("commerce_id", data.id).order("position");
      commerce.categories = cats.map((cat) => ({
        id: cat.slug, label: cat.label, note: cat.note || "", image: cat.image || "",
        items: (arts || []).filter((a) => a.categorie_id === cat.id).map((a) => ({
          id: a.slug, name: a.nom, priceCents: a.prix_cents, desc: a.description || "",
          image: a.image || "", ingredients: a.ingredients || [],
          sauceRequired: Boolean(a.sauce_obligatoire), groups: a.groupes || [],
          badge: a.badge || undefined,
          rupture: (commerce.ruptures || []).includes(a.slug),
        })),
      }));
    } else if (slug === "food-716" || slug === "food-716-b") {
      // Repli : carte intégrée tant que le seed n'est pas exécuté.
      commerce.categories = window.FOOD716.categories;
    }
    if (MODE === "demo" || !(cats && cats.length)) {
      commerce.categories = (commerce.categories || []).map((cat) => ({
        ...cat,
        items: (cat.items || []).map((i) => ({ ...i, rupture: (commerce.ruptures || []).includes(i.id) })),
      }));
    }
    return commerce;
  }

  async function creerCommerce(c) {
    const commerce = normCommerce({ ...c, id: uid(), categories: c.categories || [], sauces: c.sauces || window.FOOD716.sauces });
    if (MODE === "demo") {
      const tous = lire(K.commerces, []);
      if (tous.some((x) => x.slug === commerce.slug)) throw new Error("Cette adresse est déjà prise.");
      tous.push(commerce); ecrire(K.commerces, tous);
      return commerce;
    }
    const { data, error } = await sb.from("commerces").insert({
      slug: commerce.slug, nom: commerce.nom, type: commerce.type, ville: commerce.ville,
      telephone: commerce.telephone, formule: commerce.formule,
      code_commercant: commerce.code_commercant, infos: commerce.infos,
    }).select().single();
    if (error) throw error;
    return normCommerce(data);
  }

  async function majCommerce(slug, patch) {
    if (MODE === "demo") {
      const tous = lire(K.commerces, []);
      const i = tous.findIndex((x) => x.slug === slug);
      if (i >= 0) { tous[i] = { ...tous[i], ...patch }; ecrire(K.commerces, tous); }
      return;
    }
    const { data, error } = await sb.from("commerces").update(patch)
      .eq("slug", slug).select();
    if (error) throw error;
    if (!data || !data.length) throw new Error("Mise à jour refusée par la base (droits).");
  }

  async function listerCommandes(slug) {
    if (MODE === "demo") {
      return lire(K.commandes, []).filter((c) => !slug || c.commerce_slug === slug).map(normCommande);
    }
    let q = sb.from("commandes").select("*").order("created_at", { ascending: true });
    if (slug) q = q.eq("commerce_slug", slug);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map(normCommande);
  }

  async function creerCommande(cmd) {
    if (MODE === "demo") {
      const toutes = lire(K.commandes, []);
      const duJour = toutes.filter((c) => c.commerce_slug === cmd.commerce_slug
        && (c.created_at || "").slice(0, 10) === today());
      const prefixe = cmd.commerce_slug === "food-716" ? "716" : cmd.commerce_slug === "food-716-b" ? "716B" : "CMD";
      const commande = normCommande({
        ...cmd, id: uid(),
        numero: prefixe + "-" + String(duJour.length + 1).padStart(3, "0"),
        created_at: new Date().toISOString(),
      });
      toutes.push(commande); ecrire(K.commandes, toutes);
      return commande;
    }
    const { data, error } = await sb.from("commandes").insert({
      commerce_slug: cmd.commerce_slug, type: cmd.type, table_numero: cmd.table_numero,
      client_nom: cmd.client_nom, lignes: cmd.lignes, total_cents: cmd.total_cents,
      statut: "nouvelle", paiement_statut: cmd.paiement_statut, paiement_moyen: cmd.paiement_moyen,
    }).select().single();
    if (error) throw error;
    return normCommande(data);
  }

  async function majCommande(id, patch) {
    if (MODE === "demo") {
      const toutes = lire(K.commandes, []);
      const i = toutes.findIndex((c) => c.id === id);
      if (i >= 0) { toutes[i] = { ...toutes[i], ...patch }; ecrire(K.commandes, toutes); }
      return;
    }
    const { error } = await sb.from("commandes").update(patch).eq("id", id);
    if (error) throw error;
  }

  async function reinitialiserJournee(slug) {
    if (MODE === "demo") {
      ecrire(K.commandes, lire(K.commandes, []).filter((c) => c.commerce_slug !== slug));
      return;
    }
    const { error } = await sb.from("commandes").delete().eq("commerce_slug", slug);
    if (error) throw error;
  }

  async function listerDevis() {
    if (MODE === "demo") return lire(K.devis, []);
    const { data, error } = await sb.from("devis_demandes").select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function creerDevis(d) {
    const demande = { ...d, id: uid(), statut: "Nouvelle", created_at: new Date().toISOString() };
    if (MODE === "demo") {
      const toutes = lire(K.devis, []); toutes.unshift(demande); ecrire(K.devis, toutes);
      return demande;
    }
    const { id, ...sansId } = demande;
    const { data, error } = await sb.from("devis_demandes").insert(sansId).select().single();
    if (error) throw error;
    return data;
  }

  async function majDevis(id, patch) {
    if (MODE === "demo") {
      const toutes = lire(K.devis, []);
      const i = toutes.findIndex((d) => d.id === id);
      if (i >= 0) { toutes[i] = { ...toutes[i], ...patch }; ecrire(K.devis, toutes); }
      return;
    }
    const { error } = await sb.from("devis_demandes").update(patch).eq("id", id);
    if (error) throw error;
  }

  // Abonnement temps réel aux commandes d'un commerce.
  // callback(commande, evenement) ; retourne une fonction de désabonnement.
  function surCommandes(slug, callback) {
    if (MODE === "demo") {
      const handler = () => listerCommandes(slug).then((cs) => callback(cs, "demo"));
      const onStorage = (e) => { if (e.key === K.commandes) handler(); };
      const onBc = (e) => { if (e.data && e.data.cle === K.commandes) handler(); };
      window.addEventListener("storage", onStorage);
      if (bc) bc.addEventListener("message", onBc);
      return () => {
        window.removeEventListener("storage", onStorage);
        if (bc) bc.removeEventListener("message", onBc);
      };
    }
    const channel = sb.channel("commandes-" + slug)
      .on("postgres_changes",
        { event: "*", schema: "public", table: "commandes", filter: "commerce_slug=eq." + slug },
        () => listerCommandes(slug).then((cs) => callback(cs, "realtime")))
      .subscribe();
    return () => sb.removeChannel(channel);
  }


  // ---------- Garage Vollmer ----------
  // Horaires par défaut (index 0 = dimanche). Plages [début, fin] en heures décimales.
  const garageHorairesDefaut = [
    { matin: null, aprem: null },                 // dimanche fermé
    { matin: [8, 12], aprem: [14, 18] },          // lundi
    { matin: [8, 12], aprem: [14, 18] },          // mardi
    { matin: [8, 12], aprem: [14, 18] },          // mercredi
    { matin: [8, 12], aprem: [14, 18] },          // jeudi
    { matin: [8, 12], aprem: [14, 17] },          // vendredi
    { matin: null, aprem: null },                 // samedi fermé
  ];
  // Prix d'exemple cohérents, modifiables dans l'espace garagiste.
  const garagePrestationsDefaut = [
    { id: "gv-pneu", nom: "Montage + équilibrage pneu", description: "Par pneu, valve et équilibrage compris.", prix_cents: 1500, suffixe: "/ pneu", duree: "30 min", actif: true, position: 1 },
    { id: "gv-permutation", nom: "Permutation des pneus", description: "Inversion avant / arrière pour une usure régulière.", prix_cents: 2900, suffixe: "", duree: "30 min", actif: true, position: 2 },
    { id: "gv-parallele", nom: "Parallélisme", description: "Géométrie du train avant, réglage compris.", prix_cents: 5900, suffixe: "", duree: "45 min", actif: true, position: 3 },
    { id: "gv-diagnostic", nom: "Diagnostic électronique", description: "Lecture des défauts et recherche de panne, valise multimarque.", prix_cents: 4900, suffixe: "", duree: "1 h", actif: true, position: 4 },
    { id: "gv-phares", nom: "Rénovation des phares", description: "Polissage des optiques jaunies, les deux phares.", prix_cents: 5900, suffixe: "", duree: "1 h", actif: true, position: 5 },
    { id: "gv-clim", nom: "Recharge climatisation", description: "Contrôle d'étanchéité et recharge du circuit.", prix_cents: 6900, suffixe: "", duree: "45 min", actif: true, position: 6 },
    { id: "gv-vidange", nom: "Vidange + filtre à huile", description: "Huile moteur et filtre, remise à niveau des fluides. Selon véhicule.", prix_cents: 7900, suffixe: "dès", duree: "45 min", actif: true, position: 7 },
    { id: "gv-revision", nom: "Révision complète", description: "Vidange, filtres, points de contrôle constructeur. Selon véhicule.", prix_cents: 14900, suffixe: "dès", duree: "2 h", actif: true, position: 8 },
    { id: "gv-plaquettes", nom: "Plaquettes de frein", description: "Jeu de plaquettes avant ou arrière, pose comprise. Selon véhicule.", prix_cents: 8900, suffixe: "dès", duree: "1 h", actif: true, position: 9 },
    { id: "gv-batterie", nom: "Batterie", description: "Test de charge gratuit, remplacement si nécessaire. Selon modèle.", prix_cents: 9900, suffixe: "dès", duree: "30 min", actif: true, position: 10 },
    { id: "gv-prect", nom: "Contrôle avant contrôle technique", description: "Vérification des points de contre-visite les plus fréquents.", prix_cents: 3900, suffixe: "", duree: "45 min", actif: true, position: 11 },
    { id: "gv-essuie", nom: "Balais d'essuie-glace", description: "Paire de balais, pose offerte.", prix_cents: 2900, suffixe: "dès", duree: "15 min", actif: true, position: 12 },
  ];
  function seedGarageDemo() {
    if (!localStorage.getItem(K.gvPrestations)) ecrire(K.gvPrestations, garagePrestationsDefaut);
    if (!localStorage.getItem(K.gvReglages)) ecrire(K.gvReglages, { horaires: garageHorairesDefaut });
    if (!localStorage.getItem(K.gvRdv)) ecrire(K.gvRdv, []);
    if (!localStorage.getItem(K.gvDevis)) ecrire(K.gvDevis, []);
  }
  if (MODE === "demo") seedGarageDemo();

  async function garagePrestations() {
    if (MODE === "demo") return lire(K.gvPrestations, garagePrestationsDefaut)
      .slice().sort((a, b) => (a.position || 0) - (b.position || 0));
    const { data, error } = await sb.from("garage_prestations").select("*").order("position");
    if (error) throw error;
    return data && data.length ? data : garagePrestationsDefaut;
  }
  async function garageMajPrestation(id, patch) {
    if (MODE === "demo") {
      const toutes = lire(K.gvPrestations, garagePrestationsDefaut);
      const i = toutes.findIndex((x) => x.id === id);
      if (i >= 0) { toutes[i] = { ...toutes[i], ...patch }; ecrire(K.gvPrestations, toutes); }
      return;
    }
    const { error } = await sb.from("garage_prestations").update(patch).eq("id", id);
    if (error) throw error;
  }
  async function garageReglages() {
    if (MODE === "demo") return lire(K.gvReglages, { horaires: garageHorairesDefaut });
    const { data, error } = await sb.from("garage_reglages").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return data && data.horaires ? { horaires: data.horaires } : { horaires: garageHorairesDefaut };
  }
  async function garageMajReglages(patch) {
    if (MODE === "demo") {
      ecrire(K.gvReglages, { ...lire(K.gvReglages, { horaires: garageHorairesDefaut }), ...patch });
      return;
    }
    const { error } = await sb.from("garage_reglages")
      .upsert({ id: 1, horaires: patch.horaires, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
  async function garageListerRdv() {
    if (MODE === "demo") return lire(K.gvRdv, []);
    const { data, error } = await sb.from("garage_rendez_vous").select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async function garageCreerRdv(d) {
    const rdv = { prestation: d.prestation, date: d.date, heure: d.heure, nom: d.nom,
      telephone: d.telephone, email: d.email || "", vehicule: d.vehicule || "",
      message: d.message || "", statut: "nouveau" };
    if (MODE === "demo") {
      const tous = lire(K.gvRdv, []);
      const cree = { ...rdv, id: uid(), created_at: new Date().toISOString() };
      tous.unshift(cree); ecrire(K.gvRdv, tous); return cree;
    }
    const { data, error } = await sb.from("garage_rendez_vous").insert(rdv).select().single();
    if (error) throw error;
    return data;
  }
  async function garageMajRdv(id, patch) {
    if (MODE === "demo") {
      const tous = lire(K.gvRdv, []);
      const i = tous.findIndex((x) => x.id === id);
      if (i >= 0) { tous[i] = { ...tous[i], ...patch }; ecrire(K.gvRdv, tous); }
      return;
    }
    const { error } = await sb.from("garage_rendez_vous").update(patch).eq("id", id);
    if (error) throw error;
  }
  async function garageListerDevis() {
    if (MODE === "demo") return lire(K.gvDevis, []);
    const { data, error } = await sb.from("garage_devis").select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async function garageCreerDevis(d) {
    const devis = { marque: d.marque, modele: d.modele, annee: d.annee || "",
      motorisation: d.motorisation || "", kilometrage: d.kilometrage || "",
      immatriculation: d.immatriculation || "", panne: d.panne, nom: d.nom,
      telephone: d.telephone, email: d.email || "", statut: "nouveau" };
    if (MODE === "demo") {
      const tous = lire(K.gvDevis, []);
      const cree = { ...devis, id: uid(), created_at: new Date().toISOString() };
      tous.unshift(cree); ecrire(K.gvDevis, tous); return cree;
    }
    const { data, error } = await sb.from("garage_devis").insert(devis).select().single();
    if (error) throw error;
    return data;
  }
  async function garageMajDevis(id, patch) {
    if (MODE === "demo") {
      const tous = lire(K.gvDevis, []);
      const i = tous.findIndex((x) => x.id === id);
      if (i >= 0) { tous[i] = { ...tous[i], ...patch }; ecrire(K.gvDevis, tous); }
      return;
    }
    const { error } = await sb.from("garage_devis").update(patch).eq("id", id);
    if (error) throw error;
  }

  window.M2P = {
    MODE, cfg, uid, today,
    listerCommerces, commerceParSlug, creerCommerce, majCommerce,
    listerCommandes, creerCommande, majCommande, reinitialiserJournee,
    listerDevis, creerDevis, majDevis, surCommandes,
    garageHorairesDefaut, garagePrestationsDefaut,
    garagePrestations, garageMajPrestation, garageReglages, garageMajReglages,
    garageListerRdv, garageCreerRdv, garageMajRdv,
    garageListerDevis, garageCreerDevis, garageMajDevis,
    reinitialiserDemo() {
      if (MODE !== "demo") return;
      [K.commerces, K.commandes, K.devis].forEach((k) => localStorage.removeItem(k));
      seedDemo();
    },
  };
})();
