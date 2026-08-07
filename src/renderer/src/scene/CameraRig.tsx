import { useEffect, useRef } from "react";
import { PerspectiveCamera, OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAppStore } from "../store/appStore";

const DEFAULT_POSITION: [number, number, number] = [3, 2, 4];
const ZOOM_STEP_SCALE = 0.85;
const ROTATE_STEP_RADIANS = Math.PI / 4;

/**
 * Camera + orbit/pan/zoom controls for Window 4. Registers reset/zoomStep/
 * rotateStep into appStore.cameraApi so the Context Toolbar's Zoom/Rotate/
 * Reset Camera buttons can drive it without a direct reference to this
 * component.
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
        if (!controls) return;
        const camera = controls.object;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new Vector3(0, 1, 0), ROTATE_STEP_RADIANS);
        camera.position.copy(controls.target.clone().add(offset));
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
        dampingFactor={0.08}
        minDistance={1.5}
        maxDistance={15}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default CameraRig;
