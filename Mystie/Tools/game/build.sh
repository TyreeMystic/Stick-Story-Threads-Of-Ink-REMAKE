#!/bin/sh
# Rules -> browser. Needs clang with wasm32 and wasm-ld.
cd "$(dirname "$0")" && clang++ --target=wasm32 -nostdlib -ffreestanding -fno-exceptions -fno-rtti -fvisibility=hidden -fno-builtin-memset -fno-builtin-memcpy -std=c++17 -O2 -Wno-misleading-indentation -Wl,--no-entry -Wl,--export-dynamic -Wl,--allow-undefined -Wl,-z,stack-size=65536 web.cpp -o ../../Web/mystie.wasm && ls -l ../../Web/mystie.wasm
