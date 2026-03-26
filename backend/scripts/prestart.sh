#!/bin/bash
# Temporary prestart script that skips alembic migration
# This allows the backend to start even if migrations fail

set -e

echo "Starting backend pre-start..."

# Run backend pre-start (creates initial user etc)
python app/backend_pre_start.py || echo "Warning: backend_pre_start.py failed, continuing..."

echo "Pre-start complete, starting backend..."

# Don't run alembic - let the app create tables on startup if needed
# This is not ideal for production but works for local testing

exec "$@"
