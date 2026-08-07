import { useAppStore } from "../store/appStore";

/**
 * Stand-in for the "Surgical Tools" scene-graph slot documented in
 * Scene.tsx (simulation-engine.md §7). A single generic sphere primitive
 * at the hand-projected position — per-tool-category shapes (scalpel vs
 * drill vs forceps) are easy to add later but are asset-direction work
 * outside this milestone's scope. Color swaps cyan -> amber on contact,
 * reusing the same semantics as --color-active-gesture / --color-warning.
 */
function SurgicalTools() {
  const toolProxyActive = useAppStore((state) => state.toolProxyActive);
  const toolProxyPosition = useAppStore((state) => state.toolProxyPosition);
  const collisionActive = useAppStore((state) => state.collisionActive);

  if (!toolProxyActive || !toolProxyPosition) return null;

  const color = collisionActive ? "#ffc107" : "#00bcd4";

  return (
    <mesh position={toolProxyPosition}>
      <sphereGeometry args={[0.06, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={collisionActive ? 0.6 : 0.2}
      />
    </mesh>
  );
}

export default SurgicalTools;
