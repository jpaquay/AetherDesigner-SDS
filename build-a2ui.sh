#!/bin/bash
# SRE Automated Script to compile and extract Flutter Web assets for Aether
set -euo pipefail

echo "=========================================================="
echo "⚡ Starting Flutter compilation via Podman..."
echo "=========================================================="

# 1. Build the builder stage (contains web compilation)
podman build -t a2ui-builder --target builder -f /home/jerome/dev/agentic-platform/frontend/a2ui_flutter/Dockerfile /home/jerome/dev/agentic-platform/frontend/a2ui_flutter

# 2. Create temporary container to copy files out
echo "📦 Extracting compiled files..."
if podman ps -a --format "{{.Names}}" | grep -q "^a2ui-temp$"; then
    podman rm -f a2ui-temp
fi

podman create --name a2ui-temp a2ui-builder

# Clean existing build destination in public assets
rm -rf /home/jerome/dev/agentic-platform/frontend/public/a2ui
mkdir -p /home/jerome/dev/agentic-platform/frontend/public/a2ui

# Copy compiled files out of the container
podman cp a2ui-temp:/app/build/web/. /home/jerome/dev/agentic-platform/frontend/public/a2ui

# Cleanup
podman rm -f a2ui-temp

echo "=========================================================="
echo "🎯 Flutter compile & copy complete!"
echo "=========================================================="
