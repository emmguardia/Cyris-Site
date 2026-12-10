#!/usr/bin/env bash
# Scelle charts/cyris/secrets/cyris-secrets.yaml en SealedSecret, avec le
# contrôleur sealed-secrets du cluster k3s PRO (via SSH sur un nœud du cluster, SEAL_HOST).
# Le secret en clair transite par l'entrée standard de SSH : rien n'est écrit
# sur le nœud. Résultat : charts/cyris/templates/sealed-secret.yaml (à committer).
set -euo pipefail

HOST="${SEAL_HOST:?Définir SEAL_HOST (nœud du cluster joignable en SSH)}"
SRC="charts/cyris/secrets/cyris-secrets.yaml"
OUT="charts/cyris/templates/sealed-secret.yaml"

[ -f "$SRC" ] || { echo "Introuvable : $SRC (copier cyris-secrets.example.yaml puis le remplir)"; exit 1; }

ssh "$HOST" "sudo kubeseal --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --controller-namespace kube-system --controller-name sealed-secrets-controller \
  --format yaml" < "$SRC" > "$OUT.tmp"

grep -q "kind: SealedSecret" "$OUT.tmp" || { echo "Échec du scellement"; rm -f "$OUT.tmp"; exit 1; }
mv "$OUT.tmp" "$OUT"
echo "Secret scellé : $OUT"
