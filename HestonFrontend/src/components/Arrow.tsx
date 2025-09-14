import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useRef, useMemo, useEffect } from "react";

// TODO: axis ticks, extendable/shrinkable arrows
const Arrow = () => {
  const { scene } = useThree();
  const origin = [0, 0, 0];
  const direction = [1, 0, 0];
  const length = 5;
  const color = "#ff0000";
  const headLength = 0.5;
  const headWidth = 0.5;

  const arrowRef = useRef<THREE.ArrowHelper>(null);

  // Create the arrow helper using useMemo to ensure it's only created once
  const arrow = useMemo(() => {
    const dir = new THREE.Vector3(...direction).normalize();
    const orig = new THREE.Vector3(...origin);

    return new THREE.ArrowHelper(
      dir,
      orig,
      length,
      color,
      headLength,
      headWidth
    );
  }, [direction, origin, length, color, headLength, headWidth]);

  useEffect(() => {
    arrowRef.current = arrow;
    scene.add(arrowRef.current);

    // unmount cb
    return () => {
      if (arrowRef.current) {
        scene.remove(arrowRef.current);
        arrowRef.current.dispose();
      }
    };
  }, [arrow, scene]);

  // look at THREE.ArrowHelper
  return null; // Already added through scene.add
};
