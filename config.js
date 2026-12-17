// ============================================================
// Configuration Menu2Poche — le seul fichier à modifier pour
// brancher Supabase. Collez vos deux clés publiques ci-dessous
// (Supabase > Project Settings > API). Tant qu'elles sont vides,
// le site tourne en MODE DÉMO LOCAL (données dans le navigateur,
// localStorage) : parfait pour tester, rien n'est partagé.
// La clé "anon" est publique par conception : la sécurité vient
// des politiques RLS du fichier schema.sql. Ne mettez JAMAIS la
// clé "service_role" ici.
// ============================================================
window.M2P_CONFIG = {
  supabaseUrl: "https://liyoraoifbvfyaggllxt.supabase.co",      // ex. "https://abcdefgh.supabase.co"
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxpeW9yYW9pZmJ2ZnlhZ2dsbHh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NzU0NTAsImV4cCI6MjExMzA1MTQ1MH0.j_l5rSnAgofb31XT1anrBiIsFc-MYnDQLodPSCdGpog",  // clé "anon public"

  // Codes de démonstration (mode démo local uniquement).
  // À changer / durcir avant de vrais clients : voir README.md.
  demoAdminPassword: "menu2poche-admin",
  demoMerchantCode: "7160", // code commerçant Food 716 en démo
  demoGarageCode: "1988",   // code espace garagiste Garage Vollmer (année de création)

  telephone: "07 52 22 94 57",
  domaine: "menu2poche.fr",
};
