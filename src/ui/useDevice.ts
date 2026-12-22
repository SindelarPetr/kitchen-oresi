import { useEffect, useState } from "react";

export type DeviceInfo = {
  isTouch: boolean;
  isNarrow: boolean;
  isMobileShell: boolean;
};

const query = () => {
  if (typeof window === "undefined") {
    return { isTouch: false, isNarrow: false, isMobileShell: false };
  }
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const isNarrow = window.matchMedia("(max-width: 768px)").matches;
  return { isTouch, isNarrow, isMobileShell: isTouch || isNarrow };
};

export const useDevice = (): DeviceInfo => {
  const [device, setDevice] = useState<DeviceInfo>(query);

  useEffect(() => {
    const update = () => setDevice(query());
    const touchMq = window.matchMedia("(pointer: coarse)");
    const narrowMq = window.matchMedia("(max-width: 768px)");
    touchMq.addEventListener("change", update);
    narrowMq.addEventListener("change", update);
    window.addEventListener("resize", update);
    update();
    return () => {
      touchMq.removeEventListener("change", update);
      narrowMq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return device;
};
