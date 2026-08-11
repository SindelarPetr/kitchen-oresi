import { useThree } from "@react-three/fiber";
import { useCallback } from "react";

export const useScreenshot = () => {
  const { gl, scene, camera } = useThree();

  return useCallback(async () => {
    gl.render(scene, camera);
    const dataUrl = gl.domElement.toDataURL("image/png");
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], "kitchen.png", { type: "image/png" });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Kitchen" });
        return;
      } catch {
        // fall through to download
      }
    }

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "kitchen.png";
    a.click();
  }, [gl, scene, camera]);
};

/** Bridge so UI outside the canvas can request a screenshot. */
let pending: (() => void) | null = null;

export const registerScreenshot = (fn: () => void) => {
  pending = fn;
  return () => {
    if (pending === fn) pending = null;
  };
};

export const requestScreenshot = () => pending?.();
