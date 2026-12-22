import { useThree } from "@react-three/fiber";
import { useCallback } from "react";

export const useScreenshot = () => {
  const { gl, advance } = useThree();

  return useCallback(async () => {
    // The picture is only readable right after a frame has been drawn
    advance(performance.now());
    const dataUrl = gl.domElement.toDataURL("image/png");
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], "apartment.png", { type: "image/png" });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Apartment" });
        return;
      } catch {
        // fall through to download
      }
    }

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "apartment.png";
    a.click();
  }, [gl, advance]);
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
