import { useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { useEffect } from "react";
import { HalfFloatType, NoToneMapping } from "three";
import { useKitchen } from "../../state/useKitchen";
import { useDevice } from "../../ui/useDevice";
import { EXPOSURE, TONE_MAPPING, TONE_MAPPING_MODE } from "./look";

/**
 * Soft shading where things meet, and the glow of the lights. The composer
 * needs untouched colours, so tone mapping moves from the renderer into it.
 */
export const PostFx = () => {
  const bloom = useKitchen((s) => s.show.bloom);
  const realistic = useKitchen((s) => s.show.contactShadows);
  const { isMobileShell } = useDevice();
  const gl = useThree((s) => s.gl);

  // Too heavy for a phone
  const shading = realistic && !isMobileShell;
  const composed = shading || bloom;

  useEffect(() => {
    gl.toneMapping = composed ? NoToneMapping : TONE_MAPPING;
    gl.toneMappingExposure = EXPOSURE;
  }, [composed, gl]);

  if (!composed) return null;

  return (
    <EffectComposer multisampling={4} frameBufferType={HalfFloatType}>
      {shading ? (
        <N8AO halfRes quality="medium" aoRadius={0.55} distanceFalloff={0.6} intensity={2.2} color="#2a1f16" />
      ) : (
        <></>
      )}
      {bloom ? (
        <Bloom mipmapBlur luminanceThreshold={2.2} luminanceSmoothing={0.2} intensity={1.35} radius={0.65} />
      ) : (
        <></>
      )}
      <ToneMapping mode={TONE_MAPPING_MODE} />
    </EffectComposer>
  );
};
