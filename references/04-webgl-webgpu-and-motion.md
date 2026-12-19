# 04 — POWER Pillar: WebGL2, WebGPU, Shaders & GPU-Smooth Motion

> **Goal:** Deliver sustained `60/120fps` rendering and interactive 2D/3D experiences while protecting **battery life, thermal headroom, VRAM, and low-end hardware** — preventing resource leaks, GPU context loss, and frame pacing regressions.

---

## 1. Choose the Lightest Rendering Layer That Solves the Job

| Complexity | Use This | Do NOT Escalate To |
| :--- | :--- | :--- |
| Hover, press, fade, slide, layout transitions | **CSS transitions / WAAPI** (`transform`, `opacity`, `clip-path`) | JS animation loops or WebGL |
| Icons, crisp badges, simple charts (< 500 elements) | **SVG** or semantic HTML/CSS | Canvas/WebGL |
| High-density charts, waveforms, sparklines, annotations (1k–20k primitives) | **Canvas 2D** (or `OffscreenCanvas` in Worker) | Full Three.js/WebGL scene |
| Interactive 3D product viewers, maps, shaders, 10k–100k instanced particles | **WebGL2** (broadest compatibility) | Uncompressed raw assets |
| Compute shaders, 100k–1M+ particles, GPGPU physics, real-time ML/image filters | **WebGPU (`WGSL`)** with graceful **WebGL2 / Canvas 2D / static fallback** | WebGPU-only with no fallback |

**Always lazy-load WebGL/WebGPU code via dynamic `import()`** so routes without 3D pay **0 bytes**.

---

## 2. WebGPU Optimization Playbook (`navigator.gpu`)

1. **Feature Detection & Graceful Fallback (Mandatory):**
   ```ts
   const adapter = await navigator.gpu?.requestAdapter({
     powerPreference: isCritical3D ? 'high-performance' : 'low-power',
   });
   if (!adapter) return mountWebGL2OrStaticFallback();
   const device = await adapter.requestDevice();
   ```
   - Never force `'high-performance'` (wakes discrete GPU and kills laptop battery!) unless the screen genuinely requires discrete GPU horsepower.
2. **Handle Device Loss (`device.lost`):**
   ```ts
   device.lost.then((info) => {
     if (info.reason !== 'destroyed') recoverOrFallbackTo2D(info.message);
   });
   ```
3. **Explicit Resource Lifecycle (`destroy()`):**
   - WebGPU buffers/textures are NOT promptly freed by JS GC. Track and call `.destroy()` on every `GPUBuffer`, `GPUTexture`, and `GPUQuerySet` on unmount or resize recreation.
4. **Minimize Pipeline & Bind-Group Overhead:**
   - Compile `GPURenderPipeline` / `GPUComputePipeline` **once** (prefer `createRenderPipelineAsync()` so the main thread never stalls!).
   - Cache `GPUBindGroup` objects — **never** allocate new bind groups, typed arrays, or encoder descriptors inside the frame loop.
5. **WGSL Struct Alignment & Packing (Classic Silent Bug):**
   - Respect WGSL uniform buffer **16-byte alignment** rules (`vec3<f32>` takes 16 bytes alignment, `mat4x4<f32>` = 64 bytes). Pack scalars cleanly and share a single typed uniform buffer updated with `device.queue.writeBuffer()`.
6. **Compute Shaders Over CPU Loops:**
   - Move particle physics, frustum culling, sorting, and large image/data filters into WGSL compute passes (workgroup sizes `64` or `256` matching warp/wavefront multiples), leaving the JS thread free for `INP ≤ 100ms`.
7. **On-Demand & Multi-View Efficiency:**
   - Use **one** device/context where possible. Render on demand for static/orbiting views (only redraw on camera/input/data change) instead of spinning 60fps forever.

---

## 3. WebGL2 Optimization Playbook (Raw GL & Three.js / R3F)

1. **Context Budget:** Browsers allow only **~8–16 live WebGL contexts** per tab/page. Share **one canvas/renderer** across regions (use viewport/scissor rects) instead of mounting 10 mini canvases in a grid!
2. **Context Loss Recovery (Mandatory):**
   ```ts
   canvas.addEventListener('webglcontextlost', (e) => {
     e.preventDefault();
     pauseRenderLoop();
   });
   canvas.addEventListener('webglcontextrestored', () => rebuildGpuResources());
   ```
3. **Full Disposal on Unmount (Prevent Massive VRAM Leaks!):**
   - Dispose **every** `BufferGeometry`, `Material`, `Texture`, `RenderTarget`, `ShaderProgram`, and `WebGLRenderer` (`renderer.dispose()` + `forceContextLoss()` on permanent teardown if recreating).
4. **Draw-Call & State-Change Budgets:**
   | Scene Tier | Target Draw Calls | Triangles / Frame | Texture VRAM Cap |
   | :--- | :---: | :---: | :---: |
   | Hero / accent shader | `≤ 5` | `≤ 20k` | `≤ 16 MB` |
   | Interactive UI viewer | `≤ 50` | `≤ 250k` | `≤ 64 MB` |
   | Rich 3D workspace / editor | `≤ 150` | `≤ 1M` | `≤ 192 MB` |
   - **Reduce draw calls:** Use **`InstancedMesh` / `drawElementsInstanced`**, merge static geometries sharing a material, and pack UI/sprites into texture atlases.
5. **Asset & Texture Compression (4×–8× Smaller Downloads & VRAM!):**
   - **Meshes:** Compress `.glb` with **Meshopt** or **Draco** (lazy-load WASM decoder from same-origin self-hosted files, CSP-safe!).
   - **Textures:** Use **KTX2 / Basis Universal (UASTC / ETC1S)** — PNG/JPG expand to full uncompressed RGBA8 in VRAM (`4096 × 4096 × 4 = 64 MB` per single texture, `85 MB` with mipmaps!).
   - Always generate mipmaps for minified textures, clamp anisotropy (`≤ 4` on mobile), and size textures to power-of-two dimensions matching actual screen coverage.
6. **Shader & Frame-Loop Hygiene:**
   - Pre-compile shaders off-path (`gl.compileShader` / `renderer.compileAsync`) to avoid first-interaction stutter.
   - **Cap DPR:** `const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);` — rendering at 3× DPR burns **2.25×–9×** more pixels for zero visible sharpness!
   - **Never allocate inside `requestAnimationFrame`:** Hoist reusable `Vector3`, `Matrix4`, `Quaternion`, `Float32Array`, and `Color` instances outside the loop (kills GC pauses).
   - **Clamp `deltaTime`:** `Math.min((now - last) / 1000, 0.05)` so returning from a background tab doesn't explode physics!
   - **Offscreen & Hidden Tab Pause:** Stop `rAF` immediately when `document.hidden === true` (`visibilitychange`) OR when the canvas scrolls out of view (`IntersectionObserver`).
   - **Adaptive Quality Ladder:** Measure rolling frame time; if > 22ms over 30 frames, step down DPR (`2 → 1.5 → 1`), shadows, post-processing bloom, and MSAA automatically.
   - **Avoid heavy glass over WebGL:** Never layer full-screen `backdrop-filter: blur()` directly on top of a live 60fps canvas (severely degrades GPU compositing throughput on integrated and mobile GPUs).
7. **Reduced Motion & Accessibility:**
   - Honor `window.matchMedia('(prefers-reduced-motion: reduce)').matches` by rendering a crisp static frame or calm poster image.
   - Provide an accessible `role="img" aria-label="..."` (or descriptive fallback) and keyboard controls for interactive 3D cameras.
8. **CSP Compatibility:** Note WebGL/WASM decoders (`draco`, `basis`, `meshopt`) require `'wasm-unsafe-eval'` in `script-src` ONLY on routes that actually run WASM, and must be served same-origin with proper `application/wasm` MIME type.

---

## 4. UI Motion & Frame-Budget Rules (Non-3D)

1. **Composite-Only Properties:** Animate **`transform`**, **`opacity`**, and **`clip-path`** ONLY. Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, `border-width`, `box-shadow`, or `filter: blur()` continuously.
2. **Durations & Easing:**
   - Micro press/hover feedback: `100–160ms` (tactile `active:scale-[0.98]`, instant hover clarity).
   - Popovers / dropdowns / tooltips: `120–180ms` out from trigger origin.
   - Drawers / sheets / modals: `220–320ms` (`--ease-out-ui` / `--ease-drawer`), **interruptible** mid-flight (CSS transitions or spring physics — avoid non-interruptible rigid keyframes on interactive toggles!).
   - **Zero animation on keyboard-heavy power actions** (`0ms` row focus, instant arrow navigation, instant command palette filter!).
3. **`will-change` Discipline:** Add `will-change: transform` **only** right before an active expensive animation and remove it after completion — scattering `will-change` globally wastes tens of MB of GPU VRAM layers!
4. **Global Reduced Motion:**
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
       scroll-behavior: auto !important;
     }
   }
   ```
5. **Cleanup Every Loop & Listener:** Cancel `requestAnimationFrame`, `clearTimeout`/`clearInterval`, `ResizeObserver.disconnect()`, and `IntersectionObserver.disconnect()` on unmount.

---

## 5. GPU & Motion Verification Checklist

- [ ] Lightest viable rendering layer chosen (CSS/SVG before Canvas 2D before WebGL2 before WebGPU).
- [ ] WebGL/WebGPU chunk is **lazy-loaded** with Error Boundary + non-GPU/static fallback.
- [ ] `DPR` capped (`≤ 2` desktop, `≤ 1.5` mobile); `powerPreference: 'low-power'` unless discrete GPU required.
- [ ] `webglcontextlost` / `device.lost` recovery wired; 100% `.dispose()` / `.destroy()` verified on route navigation.
- [ ] Loop pauses when tab hidden (`visibilitychange`) or canvas offscreen (`IntersectionObserver`), and renders on demand when idle.
- [ ] Zero per-frame object allocations inside `rAF`; KTX2/Meshopt/Draco used for 3D assets; draw calls inside budget.
- [ ] `prefers-reduced-motion` honored cleanly across CSS and GPU canvases.
