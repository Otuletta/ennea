#!/usr/bin/env sh
set -eu

root=$(cd "$(dirname "$0")/../../.." && pwd)
out="$root/apps/web/src/engine/wasm"

cargo build --manifest-path "$root/Cargo.toml" --release --target wasm32-unknown-unknown -p sudoku-web
wasm-bindgen --target web --out-dir "$out" "$root/target/wasm32-unknown-unknown/release/sudoku_web.wasm"

if command -v wasm-opt >/dev/null; then
  wasm-opt -O3 --enable-bulk-memory --enable-multivalue --enable-mutable-globals \
    --enable-nontrapping-float-to-int --enable-reference-types --enable-sign-ext \
    "$out/sudoku_web_bg.wasm" -o "$out/sudoku_web_bg.wasm"
fi
