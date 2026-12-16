#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
destination="$root/.agents/skills"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

install_skill() (
  repo="$1" revision="$2" source="$3"
  name="${source##*/}"
  if [[ -f "$destination/$name/.vyra-source" ]] &&
     [[ "$(cat "$destination/$name/.vyra-source")" == "$repo@$revision" ]]; then
    printf '%s already installed\n' "$name"
    return
  fi
  if [[ -e "$destination/$name" ]]; then
    printf 'Existing skill left in place at %s\n' "$destination/$name" >&2
    return 1
  fi
  mkdir -p "$scratch/$name"
  curl_args=(--fail --silent --show-error --location --retry 2)
  if [[ -n "${CODEX_PROXY_CERT:-}" ]]; then
    curl_args+=(--cacert "$CODEX_PROXY_CERT")
  fi
  curl "${curl_args[@]}" "https://codeload.github.com/$repo/tar.gz/$revision" -o "$scratch/$name.tgz"
  prefix="${repo##*/}-$revision"
  files=("$prefix/$source")
  # karpathy-guidelines declares its license in SKILL.md, with no root LICENSE.
  if [[ "$name" != karpathy-guidelines ]]; then files+=("$prefix/LICENSE"); fi
  tar -xzf "$scratch/$name.tgz" -C "$scratch/$name" --strip-components=1 "${files[@]}"
  package="$scratch/$name/$source"
  test -f "$package/SKILL.md"
  if [[ -f "$scratch/$name/LICENSE" ]]; then cp "$scratch/$name/LICENSE" "$package/UPSTREAM-LICENSE"; fi
  printf '%s@%s\n' "$repo" "$revision" > "$package/.vyra-source"
  mv -T -- "$package" "$destination/$name"
  printf 'Installed %s\n' "$name"
)

mkdir -p "$destination"
pids=()
install_skill scrolltide/ai-studio-skill c8f31ea93ee21ffc1531f7acdcc9a76d9775f062 skills/scrolltide-ai-studio & pids+=("$!")
install_skill nextlevelbuilder/ui-ux-pro-max-skill fc9f19d99ec868c690267eb457d82c90693ea998 .claude/skills/ui-ux-pro-max & pids+=("$!")
install_skill Leonxlnx/taste-skill 952435f63acece7d2fcb4b4d3c1786c1c43603e0 skills/taste-skill & pids+=("$!")
install_skill Nutlope/hallmark 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 skills/hallmark & pids+=("$!")
install_skill forrestchang/andrej-karpathy-skills 2c606141936f1eeef17fa3043a72095b4765b9c2 skills/karpathy-guidelines & pids+=("$!")
status=0
for pid in "${pids[@]}"; do
  wait "$pid" || status=1
done
exit "$status"
