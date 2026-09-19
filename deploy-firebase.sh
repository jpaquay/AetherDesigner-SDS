#!/usr/bin/env bash
set -euo pipefail

echo "=========================================================="
echo "🚀 Deploying AetherDesigner-SDS (beyond.netdev.be)"
echo "GCP/Firebase Project ID: netdev-firebase"
echo "Target Firebase Site: netdev-blog (netdev-blog.firebaseapp.com)"
echo "Custom Domain: https://beyond.netdev.be"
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

echo "🔥 4. Deploying to Firebase Hosting site 'netdev-blog'..."
if command -v firebase &> /dev/null; then
  firebase deploy --only hosting:netdev-blog --project netdev-firebase
else
  npx firebase-tools deploy --only hosting:netdev-blog --project netdev-firebase
fi

echo "=========================================================="
echo "✅ Deployment complete!"
echo "Site URL: https://netdev-blog.firebaseapp.com"
echo "Web.app URL: https://netdev-blog.web.app"
echo "Custom Domain: https://beyond.netdev.be"
echo "=========================================================="
