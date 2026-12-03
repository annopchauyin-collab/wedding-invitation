#!/usr/bin/env bash
set -euo pipefail

# แนะนำให้รันด้วย:
#   sudo -v && bash scripts/deploy-k3s.sh v2.0.0
# เพื่อไม่ให้สร้างไฟล์ที่เป็นสิทธิ์ root ใน $HOME

TAG="${1:-v2.0.0}"
IMAGE_NAME="wedding-invitation:${TAG}"
TAR_FILE="/tmp/wedding-invitation-${TAG}.tar"
NAMESPACE="wedding"

echo "==> [1/5] Building Docker image: ${IMAGE_NAME}"
docker build -t "${IMAGE_NAME}" .

echo "==> [2/5] Exporting & importing image into K3s containerd"
docker save -o "${TAR_FILE}" "${IMAGE_NAME}"
sudo k3s ctr -n k8s.io images import "${TAR_FILE}"
rm -f "${TAR_FILE}"

echo "==> [3/5] Applying K3s base manifests"
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/pvc.yaml
if [ -f k8s/secret.yaml ]; then
  kubectl apply -f k8s/secret.yaml
else
  echo "WARNING: k8s/secret.yaml not found! Please copy k8s/secret.yaml.example to k8s/secret.yaml first."
fi
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/backup-cronjob.yaml

echo "==> [4/5] Updating deployment & backup cronjob image to ${IMAGE_NAME}"
kubectl -n "${NAMESPACE}" set image deployment/wedding-invitation wedding-invitation="${IMAGE_NAME}"
kubectl -n "${NAMESPACE}" set image cronjob/wedding-db-backup sqlite-backup="${IMAGE_NAME}"
kubectl -n "${NAMESPACE}" rollout status deployment/wedding-invitation --timeout=120s

echo "==> [5/5] Cleaning up old wedding-invitation images in containerd (keeping latest 3)"
OLD_IMAGES=$(sudo k3s ctr -n k8s.io images ls -q | grep '^docker.io/library/wedding-invitation:' | grep -v "${TAG}" | tail -n +3 || true)
if [ -n "${OLD_IMAGES}" ]; then
  echo "${OLD_IMAGES}" | xargs -r sudo k3s ctr -n k8s.io images rm || true
fi

echo "==> Deployment complete! Checking /api/health..."
kubectl -n "${NAMESPACE}" get pods,svc,pvc
