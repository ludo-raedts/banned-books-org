#!/usr/bin/env bash
# Gratis verrijking van de hele backlog (o.a. TX/FL-import van 9 nov).
# Geen OpenAI-kosten (--free-only), geen trage Gutenberg/archive-stappen.
# Niet draaien tijdens een deploy; niet pushen terwijl dit loopt. VPN uit.
set -u
cd "$(dirname "$0")/.."
mkdir -p data/enrich-run
nohup npx tsx --env-file=.env.local scripts/enrich-all.ts --apply --free-only --no-gutenberg --no-archive \
  > data/enrich-all.log 2>&1 &
echo "Gestart (pid $!). Status: bash scripts/enrich-status.sh   |   live: bash scripts/enrich-status.sh -f 30"
