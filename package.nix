# SPDX-License-Identifier: AGPL-3.0-or-later
# Sona Fluffle Adventures. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps }:

stdenv.mkDerivation {
  pname = "sona-fluffle-adventures";
  version = "1.1.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-fluffle-adventures
    mkdir -p $d/www $d/linux $out/bin
    cp www/world.js www/fluffle.js www/town.js www/sounds.js www/draw.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-fluffle-adventures <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-fluffle-adventures
    install -Dm644 data/org.sona.FluffleAdventures.desktop $out/share/applications/org.sona.FluffleAdventures.desktop
    install -Dm644 data/org.sona.FluffleAdventures.svg $out/share/icons/hicolor/scalable/apps/org.sona.FluffleAdventures.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';
  meta = {
    description = "Sona Fluffle Adventures: raise a fluffy pet in a world of wildflower meadows, for blind and sighted players";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-fluffle-adventures";
    platforms = lib.platforms.linux;
  };
}
