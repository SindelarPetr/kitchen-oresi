import { ContactShadows, AdaptiveDpr, Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { NeutralToneMapping, SRGBColorSpace } from "three";
import { useKitchen } from "../state/useKitchen";
import { ROOM } from "../data/room";
import { mm } from "../units";

const W = mm(ROOM.width);
const D = mm(ROOM.depth);
const H = mm(ROOM.height);

/**
 * Neutral showroom lighting. The apartment HDRI was warm enough to tint every
 * white surface yellow, so the environment is built from white area lights
 * instead: a soft ceiling box, a bright south-glazing panel, and cool fills.
 */
export const SceneEnvironment = () => {
  const { gl } = useThree();
  const contactShadows = useKitchen((s) => s.show.contactShadows);

  useEffect(() => {
    // Neutral tone mapping keeps whites white; ACES pushed highlights warm.
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 1;
    gl.outputColorSpace = SRGBColorSpace;
    gl.shadowMap.enabled = false;
  }, [gl]);

  return (
    <>
      <AdaptiveDpr pixelated />
      <color attach="background" args={["#2b2e33"]} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#111214"]} />
        {/* Ceiling softbox — broad, slightly cool white */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f6f9fc"
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
        {/* South glazing — the one directional highlight on gloss fronts */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffffff"
          position={[0, 1.1, 6]}
          scale={[7, 3, 1]}
        />
        {/* Opposite fill so fronts aren't black on the shadow side */}
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#e7edf4"
          position={[0, 1.4, -6]}
          rotation={[0, Math.PI, 0]}
          scale={[7, 3, 1]}
        />
        {/* Side wraps — long vertical streaks read as a real room on glossy doors */}
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f2f5f9"
          position={[-6, 1.6, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f2f5f9"
          position={[6, 1.6, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 3, 1]}
        />
      </Environment>
      {/* Daylight direction from the south glazing — pure white, no warm cast */}
      <directionalLight
        position={[W * 0.55, mm(2400), D + 2.2]}
        intensity={1.1}
        color="#ffffff"
      />
      {/* Gentle sky/ground separation so verticals read against the floor */}
      <hemisphereLight args={["#f4f7fa", "#cdd2d8", 0.5]} />
      <ambientLight intensity={0.18} color="#eef2f6" />
      {contactShadows && (
        <ContactShadows
          position={[W / 2, 0.012, D / 2]}
          opacity={0.42}
          scale={Math.max(W, D) * 1.4}
          blur={2.6}
          far={Math.min(H, 2.4)}
          resolution={512}
          color="#15171a"
        />
      )}
    </>
  );
};
