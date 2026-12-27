#!/usr/bin/env bash
# Eenmalig, door de beheerder, in Google Cloud Shell (gratis): laat alleen de workflow regels-live.yml op main de Firestore-regels
# lezen en publiceren. Er komt geen sleutel of wachtwoord aan te pas. Mag gerust nog een keer: wat er al is, blijft staan.
# Weer uitzetten: gcloud iam service-accounts disable regels-publiceren@vv-woudenberg-trainersapp.iam.gserviceaccount.com
set -euo pipefail
P=vv-woudenberg-trainersapp; REPO=1461376584; EIGENAAR=357827274
W='Bruggink64/VolleybalWoudenbergAPP/.github/workflows/regels-live.yml@refs/heads/main'
SA=regels-publiceren@$P.iam.gserviceaccount.com
NR=$(gcloud projects describe $P --format='value(projectNumber)')
POOL=projects/$NR/locations/global/workloadIdentityPools/github
er() { "$@" >/dev/null 2>&1; }

gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebaserules.googleapis.com --project=$P

# een eigen rol: alleen regels lezen, nakijken en publiceren. Geen gegevens van leden, niets verwijderen.
er gcloud iam roles describe regelsPubliceren --project=$P || gcloud iam roles create regelsPubliceren --project=$P --title='Regels publiceren' \
  --permissions=firebaserules.releases.get,firebaserules.releases.update,firebaserules.rulesets.get,firebaserules.rulesets.create,firebaserules.rulesets.test
er gcloud iam service-accounts describe $SA --project=$P || { gcloud iam service-accounts create regels-publiceren --project=$P --display-name='Regels publiceren (GitHub)'; sleep 10; }
gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=projects/$P/roles/regelsPubliceren --condition=None >/dev/null

# alleen deze ene workflow, op main, in deze ene repo
er gcloud iam workload-identity-pools describe github --project=$P --location=global || gcloud iam workload-identity-pools create github --project=$P --location=global --display-name='GitHub'
er gcloud iam workload-identity-pools providers describe regels --project=$P --location=global --workload-identity-pool=github || \
gcloud iam workload-identity-pools providers create-oidc regels --project=$P --location=global --workload-identity-pool=github \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
  --attribute-condition="assertion.repository_id == '$REPO' && assertion.repository_owner_id == '$EIGENAAR' && assertion.ref == 'refs/heads/main' && assertion.event_name == 'workflow_dispatch' && assertion.workflow_ref == '$W'"
gcloud iam service-accounts add-iam-policy-binding $SA --project=$P --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/$POOL/attribute.repository_id/$REPO" >/dev/null

echo; echo "Klaar. Geef dit nummer door aan Claude: $NR"
