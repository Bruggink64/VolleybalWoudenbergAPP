# Mail van de app vanuit de postbus van de vereniging (Cloudflare)

`worker.js` verstuurt alle mail van de app vanuit VolleybalApp@volleybalwoudenberg.nl, via Microsoft Graph:

| Adres | Mail | Wie mag het vragen |
|---|---|---|
| `/bevestig` | e-mailadres bevestigen | het account zelf |
| `/wachtwoord` | nieuw wachtwoord | iedereen, maar alleen naar een adres met een account |
| `/uitnodig` | speler-, ouder- of trainerlink | trainer van dat team of beheerder, met een bestaande link |
| `/vervalt` | training gaat niet (of toch wel) door | trainer van dat team of beheerder; gaat naar de ouders met akkoord |

Werkt `/bevestig` of `/wachtwoord` niet, dan verstuurt de app vanzelf de gewone mail van Firebase.
Alle teksten staan vast in `worker.js` en elke soort heeft een maximum per dag. Rechten controleert Firestore met het inlogbewijs van de vrager.
Zet je App Check voor Firestore op afdwingen, dan kan de Worker dat niet meer: `/uitnodig` en `/vervalt` stoppen dan.
Test: `node tools/test-mail.mjs`.

## 1. Microsoft (Entra en Exchange)
1. Entra > App-registraties > Nieuwe registratie, naam `VolleybalApp mail`, alleen deze organisatie, geen omleidings-URI.
   Voeg GEEN API-machtiging `Mail.Send` toe: die geldt voor alle postbussen. De beperking tot één postbus gaat via Exchange:
2. PowerShell (`Install-Module ExchangeOnlineManagement`), met de Application ID en Object ID van **Bedrijfstoepassingen** (niet die van App-registraties):

```powershell
Connect-ExchangeOnline
$app = "<Application ID>"; $obj = "<Object ID uit Bedrijfstoepassingen>"
New-ServicePrincipal -AppId $app -ObjectId $obj -DisplayName "VolleybalApp mail"
New-ManagementScope -Name "Alleen VolleybalApp" -RecipientRestrictionFilter "PrimarySmtpAddress -eq 'VolleybalApp@volleybalwoudenberg.nl'"
New-ManagementRoleAssignment -App $obj -Role "Application Mail.Send" -CustomResourceScope "Alleen VolleybalApp"
Test-ServicePrincipalAuthorization -Identity $obj -Resource "VolleybalApp@volleybalwoudenberg.nl"   # InScope moet True zijn
```
   Vraagt Exchange om `Enable-OrganizationCustomization`, voer dat dan eerst uit. Het kan even duren voordat de rechten werken.
3. App-registratie > Certificaten en geheimen > Nieuw clientgeheim. Zet de vervaldatum in je agenda.

## 2. Google (Firebase)
1. Google Cloud > IAM > Rollen: aangepaste rol met alleen `firebaseauth.users.sendEmail` en `firebaseauth.users.get` (adressen van ouders opzoeken, akkoord Yannick 24-12-2026).
2. IAM > Serviceaccounts: account `bevestigingsmail` met alleen die rol, en daarna een JSON-sleutel.
   Bewaar die goed: wie hem heeft, kan ook links maken om een wachtwoord te wijzigen en de adressen van accounts lezen.

## 3. Cloudflare
1. KV-opslag `mail-rem` en een Worker `volleybalapp-mail` met de code van `worker.js`. Koppel de KV-opslag als `REM`.
2. Variabelen: `MAILVAN` (VolleybalApp@volleybalwoudenberg.nl), `MS_TENANT` (volleybalwoudenberg.nl), `MS_CLIENT` (Application ID).
3. Geheimen: `MS_SECRET` (waarde van het clientgeheim) en `FIREBASE_SA` (hele inhoud van het JSON-bestand). Verwijder daarna het bestand van je pc.
4. Zet het adres van de Worker in `suggestie.js` bij `MAILHULP`.

Stand 24-12-2026: rol en serviceaccount (Google), KV-opslag, Worker, `MAILVAN` en `MS_TENANT` zijn klaargezet. Wijzig je `worker.js`, plak hem dan ook in Cloudflare en kies Deploy.

Zet sleutels nooit in de code of in een bericht. Fout zoeken: Cloudflare > Worker > Logs, "Microsoft-inlog antwoordt 401" betekent dat het clientgeheim verlopen is.
