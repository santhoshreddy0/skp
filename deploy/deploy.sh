#!/usr/bin/env bash
set -euo pipefail

APP_USER="app"
APP_DIR="/opt/frontend"
APP_PATH="${APP_DIR}/app"
ECOSYSTEM="${APP_DIR}/ecosystem.config.cjs"
ARTIFACT="${1:-/tmp/build.tgz}"

export PATH="/usr/local/bin:/usr/bin:/bin:${PATH}"

test -f "${ARTIFACT}"
test -f "${ECOSYSTEM}"

mkdir -p "${APP_PATH}"

mkdir -p /var/log/nginx
install -o app -g app -m 644 /dev/null /var/log/nginx/pm2-frontend.out.log
install -o app -g app -m 644 /dev/null /var/log/nginx/pm2-frontend.err.log

tmp_dir="$(mktemp -d)"
trap 'rm -rf "${tmp_dir}"' EXIT

tar -xzf "${ARTIFACT}" -C "${tmp_dir}"
test -f "${tmp_dir}/standalone/server.js"

rm -rf "${APP_PATH}/standalone"
mv "${tmp_dir}/standalone" "${APP_PATH}/standalone"

chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}"

# Ensure pm2 systemd unit exists (userdata may have skipped it on first boot)
if ! systemctl list-unit-files | awk '{print $1}' | grep -qx "pm2-${APP_USER}.service"; then
  pm2 startup systemd -u "${APP_USER}" --hp "${APP_DIR}" >/dev/null
  systemctl daemon-reload
fi

systemctl enable "pm2-${APP_USER}" >/dev/null 2>&1 || true
systemctl start  "pm2-${APP_USER}" >/dev/null 2>&1 || true

su -s /bin/bash - "${APP_USER}" -c "pm2 startOrReload '${ECOSYSTEM}' --update-env && pm2 save"

nginx -t
systemctl reload nginx >/dev/null 2>&1 || systemctl restart nginx

#!/usr/bin/env bash
set -euo pipefail

APP_USER="app"
APP_DIR="/opt/frontend"
APP_PATH="${APP_DIR}/app"
ECOSYSTEM="${APP_DIR}/ecosystem.config.cjs"
ARTIFACT="${1:-/tmp/build.tgz}"

export PATH="/usr/local/bin:/usr/bin:/bin:${PATH}"

test -f "${ARTIFACT}"
test -f "${ECOSYSTEM}"

mkdir -p "${APP_PATH}"

mkdir -p /var/log/nginx
install -o app -g app -m 644 /dev/null /var/log/nginx/pm2-frontend.out.log
install -o app -g app -m 644 /dev/null /var/log/nginx/pm2-frontend.err.log

tmp_dir="$(mktemp -d)"
trap 'rm -rf "${tmp_dir}"' EXIT

tar -xzf "${ARTIFACT}" -C "${tmp_dir}"
test -f "${tmp_dir}/standalone/server.js"

rm -rf "${APP_PATH}/standalone"
mv "${tmp_dir}/standalone" "${APP_PATH}/standalone"

chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}"

# Ensure pm2 systemd unit exists (userdata may have skipped it on first boot)
if ! systemctl list-unit-files | awk '{print $1}' | grep -qx "pm2-${APP_USER}.service"; then
  pm2 startup systemd -u "${APP_USER}" --hp "${APP_DIR}" >/dev/null
  systemctl daemon-reload
fi

systemctl enable "pm2-${APP_USER}" >/dev/null 2>&1 || true
systemctl start  "pm2-${APP_USER}" >/dev/null 2>&1 || true

su -s /bin/bash - "${APP_USER}" -c "pm2 startOrReload '${ECOSYSTEM}' --update-env && pm2 save"

nginx -t
systemctl reload nginx >/dev/null 2>&1 || systemctl restart nginx
