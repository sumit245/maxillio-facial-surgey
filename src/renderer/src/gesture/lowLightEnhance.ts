/**
 * Adaptive brightness/contrast boost applied to each video frame before it
 * reaches MediaPipe. HandLandmarker's own confidence thresholds
 * (useHandLandmarker.ts) can't recover a genuinely dark, low-contrast frame
 * — the model just doesn't have the signal. Brightening what the model
 * actually sees is what restores detection in poor lighting; lowering
 * confidence thresholds instead would just accept worse detections.
 *
 * Luminance is sampled from a small downscaled copy of the frame (cheap:
 * SAMPLE_SIZE^2 pixels) and smoothed over time (exponential moving average)
 * so the applied boost doesn't flicker as brightness fluctuates frame to
 * frame — a hand moving in front of a bright window shouldn't cause the
 * whole feed to visibly pulse.
 */

const SAMPLE_SIZE = 16;
const DARK_LUMINANCE = 90; // 0-255 (Rec. 601 luma) — frames darker than this start getting boosted
const TARGET_LUMINANCE = 130; // boost aims to bring average luminance up to roughly this
const MAX_BRIGHTNESS = 2.2; // filter cap so near-black frames don't blow out into pure noise
const MAX_CONTRAST = 1.4;
const SMOOTHING = 0.15; // higher = reacts to lighting changes faster

export interface LowLightEnhancer {
  /**
   * Draws the current video frame onto an internal canvas, applying an
   * adaptive brightness/contrast filter when the scene is dark. Returns
   * null until the video element has real dimensions to draw.
   */
  process(video: HTMLVideoElement): HTMLCanvasElement | null;
}

export function createLowLightEnhancer(): LowLightEnhancer {
  const outputCanvas = document.createElement("canvas");
  const outputCtx = outputCanvas.getContext("2d");

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = SAMPLE_SIZE;
  sampleCanvas.height = SAMPLE_SIZE;
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  let smoothedLuminance = TARGET_LUMINANCE;

  function estimateLuminance(video: HTMLVideoElement): number {
    if (!sampleCtx) return smoothedLuminance;
    sampleCtx.drawImage(video, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = sampleCtx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    return sum / (data.length / 4);
  }

  return {
    process(video: HTMLVideoElement) {
      if (!outputCtx || video.videoWidth === 0 || video.videoHeight === 0) return null;

      if (outputCanvas.width !== video.videoWidth || outputCanvas.height !== video.videoHeight) {
        outputCanvas.width = video.videoWidth;
        outputCanvas.height = video.videoHeight;
      }

      const currentLuminance = estimateLuminance(video);
      smoothedLuminance += (currentLuminance - smoothedLuminance) * SMOOTHING;

      if (smoothedLuminance < DARK_LUMINANCE) {
        const deficit = (TARGET_LUMINANCE - smoothedLuminance) / TARGET_LUMINANCE;
        const brightness = 1 + deficit * (MAX_BRIGHTNESS - 1);
        const contrast = 1 + deficit * (MAX_CONTRAST - 1);
        outputCtx.filter = `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
      } else {
        outputCtx.filter = "none";
      }

      outputCtx.drawImage(video, 0, 0, outputCanvas.width, outputCanvas.height);
      return outputCanvas;
    },
  };
}
