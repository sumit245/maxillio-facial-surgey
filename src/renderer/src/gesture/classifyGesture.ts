import type { ClassificationResult, Landmark } from "./types";

/**
 * MediaPipe's 21-point hand topology (fixed indices):
 * 0=wrist, 1-4=thumb(CMC,MCP,IP,TIP), 5-8=index(MCP,PIP,DIP,TIP),
 * 9-12=middle, 13-16=ring, 17-20=pinky (each MCP,PIP,DIP,TIP).
 */
const WRIST = 0;
const THUMB_TIP = 4;
const INDEX = { mcp: 5, pip: 6, tip: 8 };
const MIDDLE = { mcp: 9, pip: 10, tip: 12 };
const RING = { mcp: 13, pip: 14, tip: 16 };
const PINKY = { mcp: 17, pip: 18, tip: 20 };

// Tunable MVP defaults — starting points, not clinically calibrated values.
const PINCH_THRESHOLD = 0.35; // pinch distance / hand scale
const EXTENSION_RATIO = 1.2; // tip-to-wrist must exceed pip-to-wrist by this factor to count "extended"
const THUMB_FOLD_RATIO = 0.6; // thumb-tip-to-palm-center / hand scale, below this counts "folded"
const PALM_SIDE_THRESHOLD = 0.3; // |sideScore| above this counts as a clear palm/back-of-hand read

function dist2D(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function average(points: Landmark[]): Landmark {
  const n = points.length;
  return {
    x: points.reduce((sum, p) => sum + p.x, 0) / n,
    y: points.reduce((sum, p) => sum + p.y, 0) / n,
    z: points.reduce((sum, p) => sum + p.z, 0) / n,
  };
}

interface FingerCurl {
  curled: boolean;
  extended: boolean;
  /** positive when curled, negative when extended — used for confidence, not thresholding. */
  curlScore: number;
}

function fingerCurl(landmarks: Landmark[], wrist: Landmark, finger: { pip: number; tip: number }): FingerCurl {
  const pipDist = dist2D(landmarks[finger.pip], wrist);
  const tipDist = dist2D(landmarks[finger.tip], wrist);
  return {
    curled: tipDist < pipDist,
    extended: tipDist > pipDist * EXTENSION_RATIO,
    curlScore: (pipDist - tipDist) / pipDist,
  };
}

/**
 * Which side of the wrist->middle-MCP axis the thumb sits on, as a signed
 * value in roughly [-1, 1] (sine of the angle between the axis and the
 * wrist->thumb-tip vector). This is a genuinely handedness-dependent
 * signal: flipping a hand from palm-facing-camera to back-of-hand-facing-
 * camera mirrors which side the thumb reads on in the 2D projection, for
 * *either* hand — so combined with known handedness this correctly
 * distinguishes the two without needing real depth data (unlike a naive
 * cross-product-of-finger-spread approach, which mostly just measures how
 * splayed the fingers are and doesn't reliably separate the two cases).
 */
function thumbSideScore(landmarks: Landmark[], wrist: Landmark): number {
  const axis = { x: landmarks[MIDDLE.mcp].x - wrist.x, y: landmarks[MIDDLE.mcp].y - wrist.y };
  const toThumb = { x: landmarks[THUMB_TIP].x - wrist.x, y: landmarks[THUMB_TIP].y - wrist.y };
  const cross = axis.x * toThumb.y - axis.y * toThumb.x;
  const denom = Math.hypot(axis.x, axis.y) * Math.hypot(toThumb.x, toThumb.y) || 1e-6;
  return cross / denom;
}

/**
 * Pure geometric classifier over a single frame's 21 landmarks — no
 * trained ML model, keeping recognition deterministic and explainable
 * (gesture-specification.md §30.8).
 */
export function classifyGesture(landmarks: Landmark[], hand: "left" | "right"): ClassificationResult {
  if (landmarks.length < 21) return { gesture: "none", confidence: 0 };

  const wrist = landmarks[WRIST];
  const handScale = dist2D(wrist, landmarks[MIDDLE.mcp]) || 1e-6;

  const index = fingerCurl(landmarks, wrist, INDEX);
  const middle = fingerCurl(landmarks, wrist, MIDDLE);
  const ring = fingerCurl(landmarks, wrist, RING);
  const pinky = fingerCurl(landmarks, wrist, PINKY);

  const palmCenter = average([wrist, landmarks[INDEX.mcp], landmarks[MIDDLE.mcp], landmarks[RING.mcp], landmarks[PINKY.mcp]]);
  const thumbFolded = dist2D(landmarks[THUMB_TIP], palmCenter) / handScale < THUMB_FOLD_RATIO;

  // Pinch — checked first since it's the most specific shape.
  const pinchDist = dist2D(landmarks[THUMB_TIP], landmarks[INDEX.tip]);
  const pinchScore = pinchDist / handScale;
  const otherThreeCurled = middle.curled && ring.curled && pinky.curled;
  if (pinchScore < PINCH_THRESHOLD && !otherThreeCurled) {
    return { gesture: "pinch", confidence: clamp01(1 - pinchScore / PINCH_THRESHOLD) };
  }

  const allFourCurled = index.curled && middle.curled && ring.curled && pinky.curled;
  if (allFourCurled && thumbFolded) {
    const curlConfidence = averageOf([index.curlScore, middle.curlScore, ring.curlScore, pinky.curlScore]);
    return { gesture: "closed_fist", confidence: clamp01(curlConfidence) };
  }

  const allFourExtended = index.extended && middle.extended && ring.extended && pinky.extended;
  if (allFourExtended && !thumbFolded) {
    const openConfidence = averageOf([-index.curlScore, -middle.curlScore, -ring.curlScore, -pinky.curlScore]);
    const sideScore = thumbSideScore(landmarks, wrist);
    // Sign convention calibrated against synthetic test fixtures: for a
    // right hand with the palm facing the camera, the thumb reads on the
    // side that yields a positive sideScore; a left hand mirrors this.
    const facingCamera = hand === "right" ? sideScore > PALM_SIDE_THRESHOLD : sideScore < -PALM_SIDE_THRESHOLD;
    if (facingCamera) {
      return { gesture: "palm_toward_camera", confidence: clamp01(openConfidence) };
    }
    return { gesture: "open_hand", confidence: clamp01(openConfidence) };
  }

  const onlyIndexExtended = index.extended && middle.curled && ring.curled && pinky.curled;
  if (onlyIndexExtended) {
    return { gesture: "index_point", confidence: clamp01(-index.curlScore) };
  }

  return { gesture: "none", confidence: 0 };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function averageOf(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
