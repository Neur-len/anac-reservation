#!/usr/bin/env sh
set -e

python manage.py migrate --noinput

# Collect static if configured
python manage.py collectstatic --noinput || true

exec gunicorn backend_reservation.wsgi:application --bind 0.0.0.0:8000 --workers 3



