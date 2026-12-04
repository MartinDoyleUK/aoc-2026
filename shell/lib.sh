# Shared helpers for discard.sh and sync.sh. Source it, don't run it.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# The main repo (".") followed by every submodule, nested ones included
list_repos() {
  echo "."
  git -C "${ROOT_DIR}" submodule foreach --recursive --quiet 'echo "${displaypath}"'
}

repo_label() {
  if [[ "$1" == "." ]]; then
    echo "main repo"
  else
    echo "$1"
  fi
}

# Uncommitted changes in one repo: edits, staged changes and untracked files.
# Work inside a submodule is left to that submodule's own entry, but a
# submodule moved to a different commit still counts as a change here.
repo_changes() {
  git -C "${ROOT_DIR}/$1" status --short --untracked-files=all --ignore-submodules=dirty
}

# Commits on the current branch that haven't been pushed (empty if no upstream)
repo_unpushed() {
  git -C "${ROOT_DIR}/$1" log --oneline '@{upstream}..HEAD' 2>/dev/null || true
}

repo_position() {
  local branch
  branch="$(git -C "${ROOT_DIR}/$1" branch --show-current)"
  echo "$(repo_label "$1"): ${branch:-DETACHED} at $(git -C "${ROOT_DIR}/$1" rev-parse --short HEAD)"
}
