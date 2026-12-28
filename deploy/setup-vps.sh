#!/usr/bin/env bash
# One-time VPS setup for the AIS ITS landing page (Ubuntu 22.04+/Debian 12+).
#
#   scp deploy/setup-vps.sh root@IP_VPS:
#   ssh root@IP_VPS
#   REPO=git@github.com:USERNAME/ais-dup-react.git bash setup-vps.sh
#
# What it does: swap, Node 22, Nginx, git, rsync, a firewall, a "deploy"
# user, a read-only GitHub deploy key, the first build, and an SSH key for
# GitHub Actions. Safe to run again; finished steps are skipped.
set -euo pipefail

REPO="${REPO:-}"
APP_USER=deploy
APP_HOME=/home/$APP_USER
APP_DIR=$APP_HOME/ais-dup-react
WEB_ROOT=/var/www/ais

say() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31m%s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "Run as root (sudo -i first)."
[ -n "$REPO" ] || die "Set REPO, e.g. REPO=git@github.com:USERNAME/ais-dup-react.git bash setup-vps.sh"

say "1/8 Swap (1 GB) so the build doesn't run out of memory"
if [ -z "$(swapon --show --noheadings)" ]; then
  fallocate -l 1G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >>/etc/fstab
  echo "swap on"
else
  echo "swap already on"
fi

say "2/8 Packages: Node 22, Nginx, git, rsync, ufw"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg git rsync nginx ufw sudo >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
echo "node $(node -v), npm $(npm -v), $(nginx -v 2>&1)"

say "3/8 Firewall: SSH, HTTP, HTTPS only"
ufw allow OpenSSH >/dev/null
ufw allow 'Nginx Full' >/dev/null
ufw --force enable >/dev/null
ufw status | sed -n '1,8p'

say "4/8 User '$APP_USER' and $WEB_ROOT"
id "$APP_USER" >/dev/null 2>&1 || adduser --disabled-password --gecos "" "$APP_USER" >/dev/null
mkdir -p "$WEB_ROOT"
chown "$APP_USER:$APP_USER" "$WEB_ROOT"
install -d -m 700 -o "$APP_USER" -g "$APP_USER" "$APP_HOME/.ssh"

say "5/8 Read-only deploy key, so the server can pull the private repo"
KEY=$APP_HOME/.ssh/github_deploy
if [ ! -f "$KEY" ]; then
  sudo -H -u "$APP_USER" ssh-keygen -q -t ed25519 -N "" -C "ais-vps-deploy" -f "$KEY"
fi
sudo -H -u "$APP_USER" bash -c "ssh-keyscan -t ed25519 github.com >> ~/.ssh/known_hosts 2>/dev/null; sort -u -o ~/.ssh/known_hosts ~/.ssh/known_hosts"
cat >"$APP_HOME/.ssh/config" <<EOF
Host github.com
  IdentityFile ~/.ssh/github_deploy
  IdentitiesOnly yes
EOF
chown "$APP_USER:$APP_USER" "$APP_HOME/.ssh/config"
chmod 600 "$APP_HOME/.ssh/config"

if [ ! -d "$APP_DIR/.git" ]; then
  echo
  echo "Add this key on GitHub: repo → Settings → Deploy keys → Add deploy key"
  echo "(title: VPS, leave 'Allow write access' OFF):"
  echo
  cat "$KEY.pub"
  echo
  until sudo -H -u "$APP_USER" git ls-remote "$REPO" >/dev/null 2>&1; do
    read -rp "Press Enter once the key is added (Ctrl+C to stop)… " _
  done
  sudo -H -u "$APP_USER" git clone --quiet "$REPO" "$APP_DIR"
  echo "cloned into $APP_DIR"
else
  echo "repo already cloned"
fi

say "6/8 Nginx site"
cp "$APP_DIR/deploy/nginx-ais.conf" /etc/nginx/sites-available/ais
ln -sf /etc/nginx/sites-available/ais /etc/nginx/sites-enabled/ais
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

say "7/8 First build and publish (takes a minute)"
sudo -H -u "$APP_USER" bash "$APP_DIR/deploy.sh"

say "8/8 SSH key for GitHub Actions (logs in as '$APP_USER' only)"
AK=$APP_HOME/.ssh/authorized_keys
touch "$AK"
chown "$APP_USER:$APP_USER" "$AK"
chmod 600 "$AK"
if ! grep -q "github-actions-ais" "$AK"; then
  TMP=$(mktemp -d)
  ssh-keygen -q -t ed25519 -N "" -C "github-actions-ais" -f "$TMP/key"
  cat "$TMP/key.pub" >>"$AK"
  echo
  echo "Add these on GitHub: repo → Settings → Secrets and variables → Actions"
  echo
  echo "  VPS_HOST    = $(curl -fsS4 https://ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
  echo "  VPS_SSH_KEY = (everything below, including the BEGIN/END lines)"
  echo
  cat "$TMP/key"
  echo
  # The private key exists only in this output now; it is not kept here.
  rm -rf "$TMP"
else
  echo "Actions key already installed (to make a new one, remove the"
  echo "'github-actions-ais' line from $AK and run this again)"
fi

IP=$(hostname -I | awk '{print $1}')
say "Done. The site is live at http://$IP"
cat <<EOF
From now on every push to main deploys by itself (GitHub → Actions tab).

Still to do by hand:
  • Domain: set server_name in /etc/nginx/sites-available/ais, then
      apt install -y certbot python3-certbot-nginx && certbot --nginx
  • SSH hardening, AFTER checking you can log in with a key:
      set "PasswordAuthentication no" and "PermitRootLogin prohibit-password"
      in /etc/ssh/sshd_config, then: systemctl reload ssh
EOF
