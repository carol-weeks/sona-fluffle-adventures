#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Builds the Linux download for a release: dist/SonaFluffleAdventures-Linux.tar.gz
# and dist/SonaFluffleAdventures-Linux-Installer.sh.
#   bash scripts/make-linux-download.sh [TAG]     (default: the newest tag)
# The download holds the app's code from TAG, with the Linux installer
# scripts from the current branch. The starter "sona-fluffle-adventures" at the top runs it.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:-$(git describe --tags --abbrev=0)}
OUT=dist; mkdir -p "$OUT"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
git archive --prefix=SonaFluffleAdventures/ "$TAG" | tar x -C "$W"
mkdir -p "$W/SonaFluffleAdventures/scripts"
cp scripts/build-linux.sh scripts/linux-installer.sh scripts/make-linux-download.sh "$W/SonaFluffleAdventures/scripts/"
cp sona-fluffle-adventures "$W/SonaFluffleAdventures/sona-fluffle-adventures"
# Only the starter and the .sh scripts may be marked as programs.
find "$W/SonaFluffleAdventures" -type f ! -name '*.sh' -exec chmod a-x {} +
chmod +x "$W/SonaFluffleAdventures/sona-fluffle-adventures" "$W/SonaFluffleAdventures"/scripts/*.sh
tar czf "$OUT/SonaFluffleAdventures-Linux.tar.gz" --owner=0 --group=0 --sort=name -C "$W" SonaFluffleAdventures
cp scripts/linux-installer.sh "$OUT/SonaFluffleAdventures-Linux-Installer.sh"
echo "Made $OUT/SonaFluffleAdventures-Linux.tar.gz and $OUT/SonaFluffleAdventures-Linux-Installer.sh from $TAG."
