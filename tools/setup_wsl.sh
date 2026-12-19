#!/bin/bash
# Einrichtung der Arbeitsumgebung für Into the Abyss unter Windows/WSL2 (Ubuntu 24.04).
# Legt alles genau so an wie in der Cloud-Umgebung (/home/claude/...), damit build.sh, Tests,
# Sims und release.sh ohne Pfadänderungen laufen.
# Aufruf in der Ubuntu-Konsole:  bash setup_wsl.sh
set -e
echo "== Pakete =="
sudo apt-get update -y
sudo apt-get install -y git python3 python3-pip python3-venv patch curl unzip wget ca-certificates fontconfig

echo "== Node.js 22 =="
if ! command -v node >/dev/null || [ "$(node -v | cut -c2-3)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "== Google Chrome (Tests nutzen /usr/bin/google-chrome) =="
if [ ! -x /usr/bin/google-chrome ]; then
  wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
  sudo apt-get install -y /tmp/chrome.deb
fi

echo "== Python: Playwright, Pillow, openpyxl =="
pip3 install --break-system-packages playwright pillow openpyxl numpy >/dev/null
python3 -m playwright install-deps chromium >/dev/null 2>&1 || true

echo "== Ordner /home/claude =="
sudo mkdir -p /home/claude && sudo chown "$USER":"$USER" /home/claude
cd /home/claude
[ -d dev ] || git clone -b dev https://github.com/Naduos/into-the-abyss dev
[ -d main ] || git clone -b main https://github.com/Naduos/into-the-abyss main
ln -sfn /home/claude/dev /home/claude/dev-wt
ln -sfn /home/claude/dev/ev2 /home/claude/ev2
ln -sfn /home/claude/main /home/claude/into-the-abyss
mkdir -p /home/claude/src
# Godot-Arbeitskopie für release.sh (nie im Klon selbst starten, Schritt 4 löscht dort source/godot)
[ -d /home/claude/abyss ] || cp -r /home/claude/main/source/godot /home/claude/abyss
(cd /home/claude/dev/tools && npm install --no-audit --no-fund >/dev/null)

echo "== Godot 4.4.1 + Windows-Exportvorlagen (nur für release.sh) =="
if ! command -v godot >/dev/null; then
  cd /tmp
  wget -q https://github.com/godotengine/godot/releases/download/4.4.1-stable/Godot_v4.4.1-stable_linux.x86_64.zip
  unzip -oq Godot_v4.4.1-stable_linux.x86_64.zip
  sudo mv Godot_v4.4.1-stable_linux.x86_64 /usr/local/bin/godot
  wget -q https://github.com/godotengine/godot/releases/download/4.4.1-stable/Godot_v4.4.1-stable_export_templates.tpz
  mkdir -p ~/.local/share/godot/export_templates/4.4.1.stable
  unzip -oq Godot_v4.4.1-stable_export_templates.tpz -d /tmp/gt
  mv /tmp/gt/templates/* ~/.local/share/godot/export_templates/4.4.1.stable/
fi

echo "== Git-Name =="
cd /home/claude/dev
git config user.name >/dev/null || git config --global user.name "Naduos"
git config user.email >/dev/null || git config --global user.email "naduos@users.noreply.github.com"

echo "== Probe-Build =="
sh /home/claude/dev/tools/build.sh
echo
echo "Fertig. Zum Pushen einmal anmelden:  sudo apt-get install -y gh && gh auth login"
