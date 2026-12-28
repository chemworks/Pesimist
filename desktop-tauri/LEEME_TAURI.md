# Compilar Pesimist como Ejecutable Nativo (.exe / AppImage ~6 MB) con Tauri v2

Este directorio contiene la configuración lista para empaquetar **Pesimist** como aplicación nativa ultrarrápida (WebView2 en Windows / WebKitGTK en Linux, ~5–8 MB sin Chromium embebido).

## Requisitos (una sola vez)
1. [Rust](https://rustup.rs/) (`rustc` + `cargo`)
2. [Node.js 20+](https://nodejs.org/)

## Pasos de compilación
```bash
cd desktop-tauri
npm install
npm run build
```

El instalador / ejecutable portable quedará en `desktop-tauri/src-tauri/target/release/bundle/`.
