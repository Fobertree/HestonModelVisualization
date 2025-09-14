import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls as DreiOrbitControls, Text } from "@react-three/drei";
import { OrbitControls } from "three-stdlib";
import * as THREE from "three";
import { useRef, useMemo } from "react";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { extend } from "@react-three/fiber";
import { VertexDisplayMesh } from "./VertexDisplayMesh";
import { useControls, button } from "leva";

extend({ TextGeometry });

interface GraphContentProps {
  points: Float32Array;
  labels: [x: string, y: string, z: string];
}

interface AxisTickProps {
  position: [x: number, y: number, z: number];
  label: string;
}

interface GraphAxesProps {
  camRef: React.RefObject<OrbitControls | null>;
}

interface BillboardTextProps {
  camRef: React.RefObject<OrbitControls | null>;
  position: [x: number, y: number, z: number];
  fontSize: number;
  color: string;
  text: string;
}

interface SimpleLineProps {
  array: number[];
  color: string;
}

export const ThreeDGraph = () => {
  const cameraRef = useRef<OrbitControls>(null);
  const vertices = new Float32Array([
    -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0,

    1.0, 1.0, 1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, 7, 7, 7, 8, 8, 8,
  ]);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));

  useControls({
    foo: button(() => {
      console.log("foo");
    }),
  });

  return (
    <Canvas>
      <color attach={"background"} args={["#000011"]} />
      <DreiOrbitControls ref={cameraRef} />
      {/* <axesHelper args={[10]} /> */}
      <GraphAxes camRef={cameraRef} />
      {/* <CustomPoints /> */}
      <VertexDisplayMesh geometry={geometry} />
    </Canvas>
  );
};

const GraphContent = (props: GraphContentProps) => {
  const positions = props.points;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  // vertex normsals
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    wireframe: true,
  });
  const customMesh = new THREE.Mesh(geometry, material);
};

function CustomPoints() {
  const pointsRef = useRef(null);

  // Define your points
  const particlePositions = useMemo(() => {
    const count = 1000;
    const positions = new Float32Array(count * count);
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        positions[i] = -1; // x
        positions[i + 1] = 1; // y
        positions[i + 2] = Math.random() * 20;
      }
    }
    return positions;
  }, []);
  const vertices = new Float32Array([
    -1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0, 1.0, 1.0,

    1.0, 1.0, 1.0, -1.0, 1.0, 1.0, -1.0, -1.0, 1.0, 7, 7, 7, 8, 8, 8,
  ]);
  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[vertices, 3]} />
      </bufferGeometry>
      <meshBasicMaterial attach="material" color="hotpink" />
    </mesh>
  );
}

const GraphAxes = (props: GraphAxesProps) => {
  const camRef = props.camRef;
  return (
    <>
      <SimpleLine color={"red"} array={[-5, 0, 0, 5, 0, 0]} />
      <BillboardText
        position={[5.5, 0, 0]}
        fontSize={0.5}
        color={"red"}
        text="X"
        camRef={camRef}
      />
      <SimpleLine color={"green"} array={[0, -5, 0, 0, 5, 0]} />
      <BillboardText
        position={[0, 5.5, 0]}
        fontSize={0.5}
        color={"green"}
        text="Y"
        camRef={camRef}
      />
      <SimpleLine color="blue" array={[0, 0, -5, 0, 0, 5]} />
      <BillboardText
        position={[0, 0, 5.5]}
        fontSize={0.5}
        color={"blue"}
        text="Z"
        camRef={camRef}
      />
    </>
  );
};

const BillboardText = (props: BillboardTextProps) => {
  const textRef = useRef<THREE.Mesh>(null!);
  const camRef = props.camRef;
  const position = props.position;
  const fontSize = props.fontSize;
  const color = props.color;
  const text = props.text;

  useFrame((_state, _delta) => {
    if (textRef.current && camRef.current) {
      textRef.current.quaternion.copy(camRef.current.object.quaternion);
    }
  });
  return (
    <Text ref={textRef} position={position} fontSize={fontSize} color={color}>
      {text}
    </Text>
  );
};

const SimpleLine = ({ array, color }: SimpleLineProps) => {
  return (
    <line>
      <bufferGeometry attach="geometry">
        <float32BufferAttribute
          attach="attributes-position"
          itemSize={3}
          args={[new Float32Array(array), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial attach={"material"} color={color} />
    </line>
  );
};
