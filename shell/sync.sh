#!/usr/bin/env bash

# Brings this repo and its submodules up to date with GitHub, leaving each
# submodule on its branch (main for inputs) so "pnpm commit" works afterwards.
# Only fast-forwards: it stops rather than merge if this machine has commits
# of its own, and refuses to start while anything is uncommitted.

set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

cd "${ROOT_DIR}"

REPOS=()
while IFS= read -r repo; do
  REPOS+=("${repo}")
done < <(list_repos)

DIRTY=0
for repo in "${REPOS[@]}"; do
  changes="$(repo_changes "${repo}")"
  if [[ -n "${changes}" ]]; then
    DIRTY=1
    echo "Uncommitted changes in $(repo_label "${repo}"):" >&2
    echo "${changes}" >&2
  fi
done

if [[ ${DIRTY} -eq 1 ]]; then
  echo >&2
  echo "Nothing has been pulled. Commit those changes, or run \"pnpm discard\" to stash them, then try again." >&2
  exit 1
fi

LOCKFILE_BEFORE="$(git rev-parse HEAD:pnpm-lock.yaml)"

echo "Pulling the main repo"
if ! git pull --ff-only; then
  echo >&2
  echo "The main repo couldn't be fast-forwarded: this machine has commits GitHub doesn't. Sort that out by hand." >&2
  exit 1
fi

echo "Updating submodules"
git submodule update --init --recursive

# "submodule update" leaves each submodule on a detached HEAD at the commit the
# main repo records, so put each one back on its branch and pull that
git submodule foreach --recursive '
  branch="$(git config --file "${toplevel}/.gitmodules" --get "submodule.${name}.branch" || echo main)"
  git switch --quiet "${branch}"
  if ! git pull --ff-only; then
    echo "${displaypath} could not be fast-forwarded: this machine has commits GitHub does not. Sort that out by hand." >&2
    exit 1
  fi
'

if [[ "$(git rev-parse HEAD:pnpm-lock.yaml)" != "${LOCKFILE_BEFORE}" ]]; then
  echo "pnpm-lock.yaml has changed, so installing"
  pnpm install --frozen-lockfile
fi

echo
for repo in "${REPOS[@]}"; do
  repo_position "${repo}"
done

LEFT_OVER="$(repo_changes .)"
if [[ -n "${LEFT_OVER}" ]]; then
  echo
  echo "The main repo records a different submodule commit from the one now checked out:"
  echo "${LEFT_OVER}"
fi
