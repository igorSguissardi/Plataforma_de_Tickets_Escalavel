#!/bin/bash

# Build script for SendGrid Lambda Layer
set -e

LAYER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD_DIR="$LAYER_DIR/build"
PACKAGE_DIR="$BUILD_DIR/python"

echo "Building SendGrid Lambda Layer..."

# Clean previous build
rm -rf "$BUILD_DIR"
mkdir -p "$PACKAGE_DIR"

# Install dependencies
pip install -r "$LAYER_DIR/requirements.txt" -t "$PACKAGE_DIR"

# Create the zip file
cd "$BUILD_DIR"
zip -r "../sendgrid-layer.zip" python/

echo "Layer built successfully: $LAYER_DIR/sendgrid-layer.zip"