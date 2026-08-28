import { useEffect, useRef } from "react";
import { PerspectiveCamera, OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAppStore } from "../store/appStore";

const DEFAULT_POSITION: [number, number, number] = [3, 2, 4];
const ZOOM_STEP_SCALE = 0.85;
const ROTATE_STEP_RADIANS = Math.PI / 4;
// Tunable MVP starting point — maps CSS-px inter-hand midpoint delta
// (Two-Hand Translation, P6) to world-unit camera pan distance. Whether
// this feels right can only be judged with real hands, same caveat as
// ROTATE_SENSITIVITY.
const PAN_SENSITIVITY = 0.003;

/** Shared by the fixed-step rotateStep (Window 3's Rotate button) and the
 * arbitrary-delta rotateBy (O7's continuous wrist-rotation control) — one
 * copy of the orbit-around-target math instead of two. */
function rotateAroundTarget(controls: OrbitControlsImpl, deltaRadians: number): void {
  const camera = controls.object;
  const offset = camera.position.clone().sub(controls.target);
  offset.applyAxisAngle(new Vector3(0, 1, 0), deltaRadians);
  camera.position.copy(controls.target.clone().add(offset));
  controls.update();
}

/**
 * Camera + orbit/pan/zoom controls for Window 4. Registers reset/zoomStep/
 * rotateStep/rotateBy/zoomBy/panBy/getTransform/setTransform into
 * appStore.cameraApi so the Context Toolbar, O6's session save/restore,
 * O7's continuous rotation, and P6's two-hand zoom/pan can all drive it
 * without a direct reference to this component.
 */
function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const setCameraApi = useAppStore((state) => state.setCameraApi);

  useEffect(() => {
    const dolly = (scale: number) => {
      const controls = controlsRef.current;
      if (!controls) return;
      const camera = controls.object;
      const offset = camera.position.clone().sub(controls.target).multiplyScalar(scale);
      camera.position.copy(controls.target.clone().add(offset));
      controls.update();
    };

    setCameraApi({
      reset: () => controlsRef.current?.reset(),
      zoomStep: () => dolly(ZOOM_STEP_SCALE),
      rotateStep: () => {
        const controls = controlsRef.current;
        if (controls) rotateAroundTarget(controls, ROTATE_STEP_RADIANS);
      },
      rotateBy: (deltaRadians) => {
        const controls = controlsRef.current;
        if (controls) rotateAroundTarget(controls, deltaRadians);
      },
      zoomBy: (scale) => dolly(scale),
      panBy: (deltaX, deltaY) => {
        const controls = controlsRef.current;
        if (!controls) return;
        const camera = controls.object;
        const right = new Vector3();
        const up = new Vector3();
        camera.matrixWorld.extractBasis(right, up, new Vector3());
        const offset = right
          .multiplyScalar(-deltaX * PAN_SENSITIVITY)
          .add(up.multiplyScalar(deltaY * PAN_SENSITIVITY));
        camera.position.add(offset);
        controls.target.add(offset);
        controls.update();
      },
      // Same basis math as panBy, but returning the world delta instead of
      // applying it to the camera — so a screen-space drag can move the
      // PATIENT along the screen plane. Lives here because the camera basis
      // is only available inside the Canvas; exposing it on cameraApi avoids
      // a second imperative bridge just for this.
      screenDeltaToWorldDelta: (deltaX, deltaY) => {
        const controls = controlsRef.current;
        if (!controls) return [0, 0, 0];
        const camera = controls.object;
        const right = new Vector3();
        const up = new Vector3();
        camera.matrixWorld.extractBasis(right, up, new Vector3());
        const offset = right
          .multiplyScalar(deltaX * PAN_SENSITIVITY)
          .add(up.multiplyScalar(-deltaY * PAN_SENSITIVITY));
        return [offset.x, offset.y, offset.z];
      },
      getTransform: () => {
        const controls = controlsRef.current;
        if (!controls) return null;
        const camera = controls.object;
        return {
          position: [camera.position.x, camera.position.y, camera.position.z],
          target: [controls.target.x, controls.target.y, controls.target.z],
        };
      },
      setTransform: (position, target) => {
        const controls = controlsRef.current;
        if (!controls) return;
        controls.object.position.set(...position);
        controls.target.set(...target);
        controls.update();
      },
    });
    return () => setCameraApi(null);
  }, [setCameraApi]);

  return (
    <>
      <PerspectiveCamera makeDefault position={DEFAULT_POSITION} fov={45} />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.6}
        zoomSpeed={0.6}
        panSpeed={0.6}
        minDistance={1.5}
        maxDistance={15}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default CameraRig;
