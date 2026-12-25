// back-up (kopie.js): alleen de beheerder haalt hele verzamelingen op
export default async function({t,H,FS,ROOT,adm2,tr2,sp2}){
 for(const c of ['aanmeldingen','rollen','teamspeler','teamdata','spelersinfo','teamhulp','aanwezig','focus','cluboefeningen','suggesties','suggestienamen','leerlijn','uitnodigingen','spelerlinks','spelscores','ouderscores','spelteams','spelclub','mvp','challenge','totostand','beheerders','beheerlog','verwijderd']){
  const lees=async a=>(await fetch(FS+ROOT+'/'+c+'?pageSize=300',{headers:H(a.idToken)})).status;
  t('kopie: beheerder haalt '+c+' op',await lees(adm2),200);
  if(['teamdata','spelersinfo','teamhulp','aanmeldingen'].includes(c)){t('kopie: trainer haalt alles van '+c+' op',await lees(tr2),403);t('kopie: speler haalt alles van '+c+' op',await lees(sp2),403);}}
}
