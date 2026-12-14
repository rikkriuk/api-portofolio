#!/usr/bin/env bash
set -euo pipefail

ACTION="${1:-migrate}"
ENV_NAME="${NODE_ENV:-development}"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONFIG_FILE="$APP_DIR/resources/db.config.js"
LIBS_AUTH_DIR="$(node -e "console.log(require('node:path').dirname(require.resolve('@rikkriuk/libs-auth/package.json')))")"

if [ "$ACTION" = "seed" ]; then
  NODE_ENV="$ENV_NAME" npx sequelize-cli db:seed:all \
    --config "$CONFIG_FILE" \
    --seeders-path "$LIBS_AUTH_DIR/resources/sql/seeds" \
    --env "$ENV_NAME"

  NODE_ENV="$ENV_NAME" npx sequelize-cli db:seed:all \
    --config "$CONFIG_FILE" \
    --seeders-path "$APP_DIR/resources/sql/seeds" \
    --env "$ENV_NAME"
else
  NODE_ENV="$ENV_NAME" npx sequelize-cli db:migrate \
    --config "$CONFIG_FILE" \
    --migrations-path "$LIBS_AUTH_DIR/resources/sql/migrations" \
    --env "$ENV_NAME"

  NODE_ENV="$ENV_NAME" npx sequelize-cli db:migrate \
    --config "$CONFIG_FILE" \
    --migrations-path "$APP_DIR/resources/sql/migrations" \
    --env "$ENV_NAME"
fi
