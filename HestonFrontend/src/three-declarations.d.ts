import type { ReactThreeFiber } from "@react-three/fiber";
import { TextGeometry } from "three/examples/jsm/Addons.js";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      textGeometry: ReactThreeFiber.Object3DNode<
        TextGeometry,
        typeof TextGeometry
      >;
    }
  }
}
