#!/bin/zsh
# 0.1.9 testers' fixes on the server (2026-12-10): a payment link belongs to the first browser that opens it.
#   - the pay_link_claims table
#   - pay: refuses a link opened in another browser (code link_other_browser)
# Push the website first (its payment page sends the browser id the new pay function needs), then run:
#   supabase/scripts/deploy-019-fixes.sh
set -e
cd "$(dirname "$0")/../.."
REF=zfsvffszirpiracrwegw
echo "1/2 Database: the payment link claims table"
supabase db query --remote --yes -f supabase/migrations/20261210000000_pay_link_claims.sql >/dev/null
echo "2/2 The pay function"
supabase functions deploy pay --no-verify-jwt --yes --project-ref $REF
echo "Done."
