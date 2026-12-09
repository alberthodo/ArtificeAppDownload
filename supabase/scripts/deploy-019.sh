#!/bin/zsh
# What the website and 0.1.9 need on the server that isn't live yet (checked 2026-12-09):
#   - the letter_subscribers table (the monthly letter's sign-ups)
#   - pay: its info reply carries the account id, so website and app analytics are one person
#   - student-verify: keeps the school email (it was cleared before)
#   - code-info (the redeem page), letter-join and letter-confirm: never deployed
# Run it yourself:  supabase/scripts/deploy-019.sh [Resend segment id]
set -e
cd "$(dirname "$0")/../.."
REF=zfsvffszirpiracrwegw
echo "1/3 Database: the letter sign-ups table"
supabase db query --remote --yes -f supabase/migrations/20261205000000_letter_subscribers.sql >/dev/null
echo "2/3 Functions"
supabase functions deploy student-verify --yes --project-ref $REF
supabase functions deploy pay code-info letter-join letter-confirm --no-verify-jwt --yes --project-ref $REF
if [ -n "$1" ]; then
  echo "3/3 The letter's Resend segment"
  supabase secrets set RESEND_LETTERS_SEGMENT_ID="$1" --project-ref $REF
else
  echo "3/3 Skipped: no Resend segment id given. Letter sign-ups are saved, but confirming one can't add it to Resend until it's set."
fi
echo "Done."
