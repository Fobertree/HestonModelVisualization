import { Html, useCursor } from "@react-three/drei";
import { useThree, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useRef, useState, useMemo } from "react";
import { MeshBVH, acceleratedRaycast } from "three-mesh-bvh";

// https://github.com/gkjohnson/three-mesh-bvh

THREE.Mesh.prototype.raycast = acceleratedRaycast;

interface VertexDisplayMeshProps {
  geometry: THREE.BufferGeometry;
}

export const VertexDisplayMesh = ({ geometry }: VertexDisplayMeshProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  // @ts-ignore - necessary although linter flags it
  const { raycaster } = useThree();

  const [hoveredVertex, setHoveredVertex] = useState<THREE.Vector3 | null>(
    null
  );
  const [selectedVertex, setSelectedVertex] = useState<THREE.Vector3 | null>(
    null
  );

  useCursor(!!hoveredVertex || !!selectedVertex); // having selected vertex here is a bit iffy

  // Build BVH once
  useMemo(() => {
    // geometry.computeBoundsTree = MeshBVH;
    if (!geometry) return;
    geometry.boundsTree = new MeshBVH(geometry);
  }, [geometry]);

  const getClosestVertex = (point: THREE.Vector3) => {
    const posAttr = geometry.attributes.position;

    // BVH nearest point lookup
    let target = point;
    const hitPos = geometry.boundsTree?.closestPointToPoint(point, undefined); // not sure if I should set hitpoint

    let closest: THREE.Vector3 | null = null;
    console.log("HIT POS", hitPos, "CLOSEST", closest);
    let minDist = Infinity;
    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
      const dist = v.distanceTo(target);
      if (dist < minDist) {
        minDist = dist;
        closest = v;
      }
    }
    // TODO: add threshold here
    const THRESHOLD = Infinity;
    if (minDist > THRESHOLD) return null;
    return closest;
  };

  const handleMove = (event: ThreeEvent<PointerEvent>) => {
    console.log(selectedVertex, hoveredVertex);
    if (selectedVertex) return;
    const intersection = event.intersections[0];
    if (intersection) {
      const closest = getClosestVertex(intersection.point);
      setHoveredVertex(closest);
    } else {
      setHoveredVertex(null);
    }
  };

  const handleClick = () => {
    console.warn("CLICK DETECTED");
    // TODO: click vs drag detection
    if (selectedVertex) {
      console.warn("selected vertex", selectedVertex);
      setSelectedVertex(null);
    } else if (hoveredVertex) {
      setHoveredVertex(hoveredVertex.clone());
      setSelectedVertex(hoveredVertex.clone());
      console.warn(selectedVertex);
    }
  };

  const displayVertex = selectedVertex || hoveredVertex;
  // TODO: change colors
  const dotColor = selectedVertex ? "#ff0000" : "#00ff00";
  //   console.warn(selectedVertex, hoveredVertex);

  console.warn("RENDERING");
  return (
    <>
      {/* Maybe move onClick from actualy clicking on mesh? Annoying from UX perspective */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        onPointerMove={handleMove}
        onClick={handleClick}
      >
        {displayVertex && (
          <>
            <Html
              position={displayVertex.clone().add(new THREE.Vector3(0, 0.2, 0))}
            >
              <div
                style={{
                  background: "white",
                  padding: "2px 4px",
                  borderRadius: "3px",
                  fontSize: "12px",
                  color: "black",
                  display: "ruby-text",
                }}
              >
                {displayVertex
                  .toArray()
                  .map((n) => n.toFixed(2))
                  .join(", ")}
              </div>
            </Html>
          </>
        )}
        <meshBasicMaterial attach="material" color="hotpink" />
      </mesh>
      {displayVertex && (
        <mesh position={displayVertex.toArray()}>
          <sphereGeometry
            // geometry={getPointGeometry(displayVertex)}
            args={[0.05, 64, 64]}
          ></sphereGeometry>
          <meshBasicMaterial attach="material" color={dotColor} />
        </mesh>
      )}
    </>
  );
};
