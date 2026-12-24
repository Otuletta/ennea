#!/usr/bin/env sh
set -eu

if [ "$(uname -sm)" != 'Linux x86_64' ]; then
  echo 'This script only prepares the machines where Vercel builds the game' >&2
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)
bin="${CARGO_HOME:-$HOME/.cargo}/bin"
version=$(sed -n 's/^wasm-bindgen = "=\(.*\)"$/\1/p' "$root/Cargo.toml")
bindgen="wasm-bindgen-$version-x86_64-unknown-linux-musl"
binaryen=binaryen-version_133

fetch() {
  curl --proto '=https' --tlsv1.2 -fsSL "$1"
}

if [ ! -x "$bin/rustup" ]; then
  fetch https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain none
fi
(cd "$root" && "$bin/rustup" toolchain install)
fetch "https://github.com/wasm-bindgen/wasm-bindgen/releases/download/$version/$bindgen.tar.gz" |
  tar -xz -C "$bin" --strip-components 1 "$bindgen/wasm-bindgen"
fetch "https://github.com/WebAssembly/binaryen/releases/download/${binaryen#binaryen-}/$binaryen-x86_64-linux.tar.gz" |
  tar -xz -C "$bin" --strip-components 2 "$binaryen/bin/wasm-opt"
