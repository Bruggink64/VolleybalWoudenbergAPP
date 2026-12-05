// Gedeelde hulpfuncties voor alle onderdelen van de app (december 2026, versie 1.0).
// Laadt als eerste script. Elk bestand haalt ze hier op (const esc=VVW.esc) in plaats van een eigen kopie.
(function(){
'use strict';
const T={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
window.VVW=Object.assign(window.VVW||{},{
 // tekst veilig in HTML zetten (ook in attributen tussen ' of ")
 esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>T[c])
});
})();
