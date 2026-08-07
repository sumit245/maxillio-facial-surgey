# Vendored models

`hand_landmarker.task` — MediaPipe HandLandmarker, float16 variant, downloaded once from:
https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

Vendored so the app works fully offline — never fetched at runtime. Re-download and replace this
file manually if the model needs updating (e.g. matching a future `@mediapipe/tasks-vision` bump).

`../mediapipe/wasm/` similarly vendors the MediaPipe Tasks Vision WASM runtime, copied from
`node_modules/@mediapipe/tasks-vision/wasm/` — re-copy if that package is ever version-bumped.
