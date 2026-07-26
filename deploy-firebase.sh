#!/usr/bin/env bash
set -euo pipefail

echo "=========================================================="
echo "🚀 Deploying Aether SRE Portal (fb.netdev.be)"
echo "Target Project ID: netdev-firebase"
echo "Default Hosting Site: netdev-firebase.firebaseapp.com"
echo "Custom Domain: fb.netdev.be"
echo "=========================================================="

echo "📦 1. Building Production Bundle..."
npm run build

echo "🔍 2. Verifying output bundle structure..."
if [ ! -d "dist" ]; then
  echo "❌ Build directory 'dist' missing!"
  exit 1
fi

echo "🔥 3. Deploying to Firebase Hosting (netdev-firebase)..."
if command -v firebase &> /dev/null; then
  firebase deploy --only hosting --project netdev-firebase
else
  npx firebase-tools deploy --only hosting --project netdev-firebase
fi

echo "=========================================================="
echo "✅ Deployment trigger complete!"
echo "Site URL: https://netdev-firebase.firebaseapp.com"
echo "Custom Domain: https://fb.netdev.be"
echo "=========================================================="
