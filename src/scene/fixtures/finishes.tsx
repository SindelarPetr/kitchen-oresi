import { DoubleSide } from "three";

export const Ceramic = () => (
  <meshStandardMaterial
    color="#fbfbfa"
    roughness={0.12}
    envMapIntensity={0.8}
    side={DoubleSide}
  />
);

export const Chrome = () => (
  <meshStandardMaterial color="#d5d8db" metalness={0.55} roughness={0.22} />
);
