#!/usr/bin/env bash
set -euo pipefail

echo "=========================================================="
echo "🚀 Deploying Aether SRE Portal (fb.netdev.be)"
echo "GCP/Firebase Project ID: netdev-firebase"
echo "Target Firebase Site: netdev-blog (netdev-blog.firebaseapp.com)"
echo "Custom Domain: fb.netdev.be"
echo "=========================================================="

echo "📦 1. Building Production Bundle..."
npm run build

echo "🔍 2. Verifying output bundle structure..."
if [ ! -d "dist" ]; then
  echo "❌ Build directory 'dist' missing!"
  exit 1
fi

echo "🔥 3. Deploying to Firebase Hosting site 'netdev-blog'..."
if command -v firebase &> /dev/null; then
  firebase deploy --only hosting:netdev-blog --project netdev-firebase
else
  npx firebase-tools deploy --only hosting:netdev-blog --project netdev-firebase
fi

echo "=========================================================="
echo "✅ Deployment complete!"
echo "Site URL: https://netdev-blog.firebaseapp.com"
echo "Web.app URL: https://netdev-blog.web.app"
echo "Custom Domain: https://fb.netdev.be"
echo "=========================================================="
