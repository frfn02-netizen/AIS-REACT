#!/usr/bin/env bash
# One-time VPS setup for the AIS ITS landing page (Ubuntu 22.04+/Debian 12+).
#
# From your laptop (add -P/-p PORT if SSH is not on port 22):
#   scp deploy/setup-vps.sh root@IP_VPS:
#   ssh root@IP_VPS
# Then on the VPS:
#   REPO=git@github.com:USERNAME/REPO.git bash setup-vps.sh
#
# With a domain (also a free one like name.duckdns.org) pointing at the
# server, set SERVER_NAME and the site answers only for that name, with
# HTTPS. Without it, set HTTP_PORT to a forwarded port instead.
#
# Web server: if Caddy already serves ports 80/443, the site is added to
# Caddy (needs SERVER_NAME) and Nginx is not installed. Otherwise Nginx is
# used, with certbot for HTTPS.
#   SERVER_NAME=ais.example.duckdns.org REPO=... bash setup-vps.sh
#   HTTP_PORT=8080 REPO=... bash setup-vps.sh
#
# What it does: swap, Node 22, Nginx, git, rsync, a firewall, a "deploy"
# user, a read-only GitHub deploy key, the first build, and an SSH key for
# GitHub Actions. Safe to run again; finished steps are skipped.
set -euo pipefail

REPO="${REPO:-}"
HTTP_PORT="${HTTP_PORT:-80}"
SERVER_NAME="${SERVER_NAME:-}"
APP_USER=deploy
APP_HOME=/home/$APP_USER
APP_DIR=$APP_HOME/ais-dup-react
WEB_ROOT=/var/www/ais

say() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31m%s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "Run as root (sudo -i first)."
[ -n "$REPO" ] || die "Set REPO, e.g. REPO=git@github.com:USERNAME/ais-dup-react.git bash setup-vps.sh"

WEB_LISTENERS=$(ss -Htlnp 2>/dev/null | grep -E ':(80|443) ' || true)
if [[ "$WEB_LISTENERS" == *caddy* ]]; then
  WEB=caddy
  [ -n "$SERVER_NAME" ] || die "Caddy already runs on 80/443 here: set SERVER_NAME to the site's domain."
else
  WEB=nginx
fi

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

say "2/8 Packages: Node 22, git, rsync, ufw$([ "$WEB" = nginx ] && echo ", Nginx")"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg git rsync ufw sudo >/dev/null
[ "$WEB" = caddy ] || apt-get install -y -qq nginx >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
echo "node $(node -v), npm $(npm -v), web server: $WEB"

say "3/8 Firewall: SSH, the website port, HTTPS only"
# Allow every port sshd really listens on, so a custom SSH port can't be
# locked out when the firewall turns on.
SSH_PORTS=$(ss -Htlnp 2>/dev/null | awk '/sshd/ {n = split($4, a, ":"); print a[n]}' | sort -u)
[ -n "$SSH_PORTS" ] || SSH_PORTS=22
for p in $SSH_PORTS; do ufw allow "$p/tcp" >/dev/null; done
echo "SSH port(s) kept open: $SSH_PORTS"
ufw allow "$HTTP_PORT/tcp" >/dev/null
ufw allow 443/tcp >/dev/null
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
# Some providers block outgoing port 22; GitHub also answers SSH on 443.
if timeout 5 bash -c '</dev/tcp/github.com/22' 2>/dev/null; then
  GH_HOST=github.com GH_PORT=22
else
  echo "outgoing port 22 is blocked here; using GitHub's SSH on port 443"
  GH_HOST=ssh.github.com GH_PORT=443
fi
sudo -H -u "$APP_USER" bash -c "ssh-keyscan -p $GH_PORT -t ed25519 $GH_HOST >> ~/.ssh/known_hosts 2>/dev/null; sort -u -o ~/.ssh/known_hosts ~/.ssh/known_hosts"
cat >"$APP_HOME/.ssh/config" <<EOF
Host github.com
  HostName $GH_HOST
  Port $GH_PORT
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
  echo "(on GitHub's website, not in this terminal)"
  echo
  until ERR=$(sudo -H -u "$APP_USER" git ls-remote "$REPO" 2>&1 >/dev/null); do
    echo "GitHub says: $(printf '%s' "$ERR" | grep -v '^$' | tail -1)"
    read -rp "Press Enter to try again (Ctrl+C to stop)… " _
  done
  sudo -H -u "$APP_USER" git clone --quiet "$REPO" "$APP_DIR"
  echo "cloned into $APP_DIR"
else
  echo "repo already cloned; updating it"
  sudo -H -u "$APP_USER" git -C "$APP_DIR" fetch --quiet origin
  sudo -H -u "$APP_USER" git -C "$APP_DIR" reset --hard --quiet "origin/$(sudo -H -u "$APP_USER" git -C "$APP_DIR" rev-parse --abbrev-ref HEAD)"
fi
for f in deploy.sh deploy/caddy-ais.caddy deploy/nginx-ais.conf; do
  [ -f "$APP_DIR/$f" ] || die "$f is not in the repo on GitHub yet: push your latest commits from your laptop, then run this again."
done

if [ "$WEB" = caddy ]; then
  say "6/8 Caddy site for $SERVER_NAME (HTTPS by Caddy)"
  CADDYFILE=/etc/caddy/Caddyfile
  [ -f "$CADDYFILE" ] || die "Caddy runs, but $CADDYFILE isn't there; add deploy/caddy-ais.caddy to its config by hand."
  if grep -q "^$SERVER_NAME {" "$CADDYFILE"; then
    echo "already in $CADDYFILE"
  else
    cp "$CADDYFILE" "$CADDYFILE.bak-ais"
    { echo; sed "s/^SITE_NAME {/$SERVER_NAME {/" "$APP_DIR/deploy/caddy-ais.caddy"; } >>"$CADDYFILE"
    if ! caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null 2>&1; then
      cp "$CADDYFILE.bak-ais" "$CADDYFILE"
      die "The new Caddy config didn't validate; $CADDYFILE was restored unchanged."
    fi
    echo "added to $CADDYFILE (backup: $CADDYFILE.bak-ais)"
  fi
else
  say "6/8 Nginx site"
  if [ -n "$SERVER_NAME" ]; then
    # Answer only for this name, so other sites on the server keep working.
    sed -e "s/listen 80 default_server;/listen 80;/" \
      -e "s/listen \[::\]:80 default_server;/listen [::]:80;/" \
      -e "s/server_name _;/server_name $SERVER_NAME;/" \
      "$APP_DIR/deploy/nginx-ais.conf" >/etc/nginx/sites-available/ais
  else
    sed -e "s/listen 80 default_server;/listen $HTTP_PORT default_server;/" \
      -e "s/listen \[::\]:80 default_server;/listen [::]:$HTTP_PORT default_server;/" \
      "$APP_DIR/deploy/nginx-ais.conf" >/etc/nginx/sites-available/ais
  fi
  ln -sf /etc/nginx/sites-available/ais /etc/nginx/sites-enabled/ais
  # Without a domain this site becomes the server's default, replacing
  # Nginx's welcome page; with one, other sites are left untouched.
  [ -n "$SERVER_NAME" ] || rm -f /etc/nginx/sites-enabled/default
  nginx -t
  systemctl reload nginx
fi

say "7/8 First build and publish (takes a minute)"
sudo -H -u "$APP_USER" bash "$APP_DIR/deploy.sh"
if [ "$WEB" = caddy ]; then
  systemctl reload caddy 2>/dev/null || caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
  echo "Caddy reloaded; it is fetching the HTTPS certificate now (up to a minute)"
fi

if [ "$WEB" = nginx ] && [ -n "$SERVER_NAME" ] && [ ! -d "/etc/letsencrypt/live/$SERVER_NAME" ]; then
  say "HTTPS for $SERVER_NAME (certbot)"
  apt-get install -y -qq certbot python3-certbot-nginx >/dev/null
  if certbot --nginx -d "$SERVER_NAME" --non-interactive --agree-tos \
    --register-unsafely-without-email --redirect; then
    echo "HTTPS on; certificates renew by themselves"
  else
    echo "certbot failed (is the domain pointing at this server yet?)."
    echo "The site still works over http. Retry later with:"
    echo "  certbot --nginx -d $SERVER_NAME --redirect"
  fi
fi

PUBLIC_IP=$(curl -fsS4 --max-time 5 https://ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')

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
  echo "  VPS_HOST    = $PUBLIC_IP"
  echo "  VPS_PORT    = the port you use for ssh from your laptop (22 if none)"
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

if [ -n "$SERVER_NAME" ]; then
  say "Done. Open https://$SERVER_NAME"
else
  say "Done. Nginx serves the site on port $HTTP_PORT of this server."
  echo "Open http://$PUBLIC_IP$([ "$HTTP_PORT" = 80 ] || echo " (or the public port your provider forwards to $HTTP_PORT)")"
fi
cat <<EOF
From now on every push to main deploys by itself (GitHub → Actions tab).

Still to do by hand:
  • SSH hardening, AFTER checking you can log in with a key:
      set "PasswordAuthentication no" and "PermitRootLogin prohibit-password"
      in /etc/ssh/sshd_config, then: systemctl reload ssh
EOF
