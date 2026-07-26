#!/usr/bin/env bash
set -euo pipefail

echo "=========================================================="
echo "🚀 Deploying Aether SRE Portal (fb.netdev.be)"
echo "Target: netdev-blog.firebaseapp.com"
echo "=========================================================="

echo "📦 1. Building Production Bundle..."
npm run build

echo "🔍 2. Verifying output bundle structure..."
if [ ! -d "dist" ]; then
  echo "❌ Build directory 'dist' missing!"
  exit 1
fi

echo "🔥 3. Deploying to Firebase Hosting (netdev-blog)..."
if command -v firebase &> /dev/null; then
  firebase deploy --only hosting --project netdev-blog
else
  npx firebase-tools deploy --only hosting --project netdev-blog
fi

echo "=========================================================="
echo "✅ Deployment trigger complete!"
echo "Site URL: https://netdev-blog.firebaseapp.com"
echo "Custom Domain: https://fb.netdev.be"
echo "=========================================================="
