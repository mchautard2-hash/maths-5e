// ===== Compteur de visites =====
// Envoie seulement « une visite » au script du professeur (le même que pour le site de 6e, où les deux compteurs sont séparés).
// Aucun identifiant : l'appareil garde l'heure de sa dernière page, pour ne pas compter deux fois la même visite.
const COMPTEUR_URL = 'https://script.google.com/macros/s/AKfycbzi3AuxRvMu0Y4i1bO7jDaLs0biveklpcmOfh8BICZqc74T4qDZRpi9stNsf73QHspE/exec';
const Visites = {
  exclu() { try { return localStorage.getItem('sansCompteur') === '1'; } catch (e) { return true; } },
  exclure(oui) { try { oui ? localStorage.setItem('sansCompteur', '1') : localStorage.removeItem('sansCompteur'); if (oui) localStorage.removeItem('visite5e'); } catch (e) {} },
  // '' : même visite ; '1' : nouvelle visite ; '2' : nouvelle visite, la première du jour sur cet appareil
  type(avant, maintenant) {
    if (avant && maintenant - avant < 30 * 60000) return '';
    return avant && new Date(avant).toDateString() === new Date(maintenant).toDateString() ? '1' : '2';
  },
  signaler() {
    if (!/github\.io$/.test(location.hostname) || navigator.webdriver || !COMPTEUR_URL || this.exclu()) return;
    if (/^#\/(prof|licence)/.test(location.hash)) return;
    const t = Date.now(); let v;
    try { v = this.type(+localStorage.getItem('visite5e') || 0, t); localStorage.setItem('visite5e', t); } catch (e) { return; }
    if (v) fetch(`${COMPTEUR_URL}?visite5=${v}`, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {});
  },
  page() {
    document.title = 'Espace du professeur';
    $('#app').innerHTML = `${fil([['Accueil', '#/'], ['Espace du professeur']])}<h1>Espace du professeur</h1><h2>Bilan des visites</h2>
      <p>Quand vous ouvrez le bilan, vos propres visites sur cet appareil ne sont plus comptées.</p>
      <form class="ansform" action="${COMPTEUR_URL}" method="get" target="_blank" onsubmit="Visites.exclure(true)"><input type="hidden" name="site" value="5"><input type="password" name="bilan" placeholder="Code du bilan" aria-label="Code du bilan" autocomplete="off" required><button class="btn">Voir le bilan</button></form>${Recueil.html()}`;
    Recueil.brancher();
  }
};
