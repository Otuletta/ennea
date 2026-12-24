#!/usr/bin/env sh
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
target=wasm32-unknown-unknown
export PATH="${CARGO_HOME:-$HOME/.cargo}/bin:$PATH"

bind() {
  crate=$1
  out="$root/$2"
  module="$out/${crate}_bg.wasm"

  wasm-bindgen --target web --out-dir "$out" "$root/target/$target/release/$crate.wasm"
  if command -v wasm-opt >/dev/null; then
    wasm-opt -O3 --enable-bulk-memory --enable-multivalue --enable-mutable-globals \
      --enable-nontrapping-float-to-int --enable-reference-types --enable-sign-ext \
      "$module" -o "$module"
  fi
}

cargo build --manifest-path "$root/Cargo.toml" --release --target "$target" \
  -p sudoku-web -p sudoku-server
bind sudoku_web apps/web/src/engine/wasm &
bind sudoku_server apps/server/src/engine/wasm &
wait
