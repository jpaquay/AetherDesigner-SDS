#!/usr/bin/env bash
set -euo pipefail

FIREBASE_PROJECT_ID="${FIREBASE_PROJECT_ID:-YOUR_FIREBASE_PROJECT_ID}"
FIREBASE_HOSTING_TARGET="${FIREBASE_HOSTING_TARGET:-YOUR_FIREBASE_HOSTING_TARGET}"
CUSTOM_DOMAIN="${CUSTOM_DOMAIN:-https://beyond.netdev.be}"

if [ "${FIREBASE_PROJECT_ID}" = "YOUR_FIREBASE_PROJECT_ID" ] || [ "${FIREBASE_HOSTING_TARGET}" = "YOUR_FIREBASE_HOSTING_TARGET" ]; then
  echo "❌ Please set FIREBASE_PROJECT_ID and FIREBASE_HOSTING_TARGET before deploying."
  echo "   Example: FIREBASE_PROJECT_ID=my-gcp-project FIREBASE_HOSTING_TARGET=my-site ./deploy-firebase.sh"
  exit 1
fi

echo "=========================================================="
echo "🚀 Deploying AetherDesigner-SDS (${CUSTOM_DOMAIN})"
echo "GCP/Firebase Project ID: ${FIREBASE_PROJECT_ID}"
echo "Target Firebase Site: ${FIREBASE_HOSTING_TARGET} (${FIREBASE_HOSTING_TARGET}.firebaseapp.com)"
echo "Custom Domain: ${CUSTOM_DOMAIN}"
echo "=========================================================="

echo "🔍 1. Running TypeScript lint verification..."
npm run lint

echo "📦 2. Building Production Bundle..."
npm run build

echo "🔍 3. Verifying output bundle structure..."
if [ ! -d "dist" ]; then
  echo "❌ Build directory 'dist' missing!"
  exit 1
fi

echo "🔥 4. Deploying to Firebase Hosting site '${FIREBASE_HOSTING_TARGET}'..."
if command -v firebase &> /dev/null; then
  firebase deploy --only "hosting:${FIREBASE_HOSTING_TARGET}" --project "${FIREBASE_PROJECT_ID}"
else
  npx firebase-tools deploy --only "hosting:${FIREBASE_HOSTING_TARGET}" --project "${FIREBASE_PROJECT_ID}"
fi

echo "=========================================================="
echo "✅ Deployment complete!"
echo "Site URL: https://${FIREBASE_HOSTING_TARGET}.firebaseapp.com"
echo "Web.app URL: https://${FIREBASE_HOSTING_TARGET}.web.app"
echo "Custom Domain: ${CUSTOM_DOMAIN}"
echo "=========================================================="
