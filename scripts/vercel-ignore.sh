#!/bin/sh
# Vercel ignoreCommand: exit 0 = skip the build, exit 1 = build. Any other code
# fails the deployment, so a missing base commit (the last good deploy fell
# outside Vercel's shallow clone, 2026-11-10) must map to 1, not git's 128.

# Production builds are releases: they happen only when the subject line of the
# pushed head commit contains [deploy]. Each deploy starts with an empty page
# cache, which crawlers then refill at our expense, so they are batched (see
# AGENTS.md, Git Workflow). Without git metadata (CLI upload) we build.
SUBJECT="$(git log -1 --pretty=%s 2>/dev/null)"
if [ "$VERCEL_ENV" = "production" ] && [ -n "$SUBJECT" ]; then
  case "$SUBJECT" in
    *'[deploy]'*) ;;
    *) echo "Skipping: no [deploy] in the head commit subject."; exit 0 ;;
  esac
fi

B="${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}"
git cat-file -e "$B^{commit}" 2>/dev/null || exit 1
git diff --quiet "$B" HEAD -- . ':!data' ':!docs' ':!supabase' ':!private' ':!.claude' ':!*.md' ':!scripts' \
  && git diff --quiet "$B" HEAD -- scripts/build-dataset.ts scripts/lib/dataset-io.ts scripts/vercel-ignore.sh
