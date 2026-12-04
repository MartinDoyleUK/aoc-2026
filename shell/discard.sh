#!/usr/bin/env bash

# Stashes every uncommitted change (edits, staged changes and untracked files)
# in this repo and its submodules, once you type "discard" to confirm.
# For when work has carried on on another machine: run "pnpm discard", then
# "pnpm sync". Nothing is deleted, so "git stash pop" in a repo brings it back.
# Ignored files (node_modules and so on) are left alone.

set -euo pipefail

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

if [[ ! -t 0 ]]; then
  echo "pnpm discard needs a terminal to confirm in; nothing has been changed." >&2
  exit 1
fi

REPOS=()
while IFS= read -r repo; do
  REPOS+=("${repo}")
done < <(list_repos)

DIRTY_REPOS=()
for repo in "${REPOS[@]}"; do
  changes="$(repo_changes "${repo}")"
  unpushed="$(repo_unpushed "${repo}")"

  if [[ -n "${changes}" ]]; then
    DIRTY_REPOS+=("${repo}")
    echo "== $(repo_label "${repo}"): uncommitted changes =="
    echo "${changes}"
    echo
  fi

  if [[ -n "${unpushed}" ]]; then
    echo "== $(repo_label "${repo}"): unpushed commits (kept, not stashed) =="
    echo "${unpushed}"
    echo
  fi
done

if [[ ${#DIRTY_REPOS[@]} -eq 0 ]]; then
  echo "Nothing to discard: every repo is clean."
  exit 0
fi

read -r -p 'Type "discard" to stash all of the changes above: ' answer
if [[ "${answer}" != "discard" ]]; then
  echo "Cancelled; nothing has been changed."
  exit 1
fi

STASH_MESSAGE="pnpm discard $(date '+%Y-%m-%d %H:%M')"

# Submodules go first: their own changes are not part of the main repo's stash
for ((index = ${#DIRTY_REPOS[@]} - 1; index >= 0; index--)); do
  repo="${DIRTY_REPOS[index]}"
  git -C "${ROOT_DIR}/${repo}" stash push --include-untracked --quiet --message "${STASH_MESSAGE}"
  echo "Stashed $(repo_label "${repo}") as \"${STASH_MESSAGE}\""
done

echo
LEFT_OVER=0
for repo in "${REPOS[@]}"; do
  changes="$(repo_changes "${repo}")"
  if [[ -n "${changes}" ]]; then
    LEFT_OVER=1
    echo "Still changed in $(repo_label "${repo}"):"
    echo "${changes}"
  fi
done

if [[ ${LEFT_OVER} -eq 0 ]]; then
  echo "All clean. To get the changes back, run \"git stash pop\" in each repo stashed above."
else
  echo "Not everything could be stashed; see above."
  exit 1
fi
