import { Grid } from "@react-three/drei";

/**
 * Reference Grid / Reference Axis — ui-guidelines.md §22, maps to the
 * "Helpers" branch of the scene graph in simulation-engine.md §7.
 */
function ReferenceGrid() {
  return (
    <>
      <Grid
        position={[0, -0.75, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#3a3a3a"
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor="#555555"
        fadeDistance={25}
        fadeStrength={1}
        infiniteGrid
      />
      <axesHelper args={[1.5]} position={[0, -0.74, 0]} />
    </>
  );
}

export default ReferenceGrid;
