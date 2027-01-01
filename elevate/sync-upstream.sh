#!/usr/bin/env bash
# Merge a Baserow release into the elevate branch.
#
#   elevate/sync-upstream.sh            # newest upstream release tag
#   elevate/sync-upstream.sh 3.0.4      # a specific release
#
# The theme lives only in elevate/, so a release merge should never conflict.
# If it does, something outside elevate/ was edited: move that change into the
# theme module instead of keeping a patch to Baserow's own files.
set -euo pipefail

UPSTREAM_URL=https://github.com/baserow/baserow.git
cd "$(git rev-parse --show-toplevel)"

if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream "$UPSTREAM_URL"
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree has uncommitted changes; commit or stash them first." >&2
  exit 1
fi

git fetch upstream --tags --force
git fetch upstream develop

tag="${1:-$(git tag --list '[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -n1)}"
git rev-parse --verify --quiet "refs/tags/$tag" >/dev/null || { echo "No tag $tag" >&2; exit 1; }

git checkout elevate
if git merge-base --is-ancestor "$tag" HEAD; then
  echo "elevate already contains Baserow $tag."
else
  git merge --no-edit -m "chore: merge Baserow $tag" "$tag"
fi

# Keep the Docker base image on the same release as the merged source.
sed -i.bak -E "s/^ARG BASEROW_VERSION=.*/ARG BASEROW_VERSION=$tag/" elevate/Dockerfile
rm -f elevate/Dockerfile.bak
if ! git diff --quiet -- elevate/Dockerfile; then
  git commit -m "chore: build on Baserow $tag image" -- elevate/Dockerfile
fi

echo
echo "elevate is now on Baserow $tag. Next:"
echo "  git push origin elevate"
echo "  docker compose -f elevate/docker-compose.yml up -d --build"
