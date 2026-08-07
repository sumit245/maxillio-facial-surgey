import { useEffect, useRef } from "react";
import { PerspectiveCamera, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAppStore } from "../store/appStore";

const DEFAULT_POSITION: [number, number, number] = [3, 2, 4];

/**
 * Camera + orbit/pan/zoom controls for Window 4. Registers a reset()
 * function into appStore.cameraApi so the Context Toolbar's "Reset
 * Camera" button (built in a later milestone) can drive it without a
 * direct reference to this component.
 */
function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const setCameraApi = useAppStore((state) => state.setCameraApi);

  useEffect(() => {
    setCameraApi({
      reset: () => controlsRef.current?.reset(),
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
