import { useEffect } from "react";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { HalfFloatType, NeutralToneMapping, NoToneMapping } from "three";
import { useThree } from "@react-three/fiber";
import { useKitchen } from "../state/useKitchen";

/**
 * Bloom for under-cabinet LEDs / emissive fittings. EffectComposer forces
 * NoToneMapping while mounted; we restore Neutral when bloom is off and add a
 * Neutral ToneMapping pass after Bloom so the rest of the kitchen still matches
 * SceneEnvironment.
 */
export const PostFx = () => {
  const bloom = useKitchen((s) => s.show.bloom);
  const { gl } = useThree();

  useEffect(() => {
    if (bloom) {
      gl.toneMapping = NoToneMapping;
      return;
    }
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 0.82;
  }, [bloom, gl]);

  if (!bloom) return null;

  return (
    <EffectComposer multisampling={0} frameBufferType={HalfFloatType}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1}
        luminanceSmoothing={0.2}
        intensity={1.35}
        radius={0.65}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  );
};
