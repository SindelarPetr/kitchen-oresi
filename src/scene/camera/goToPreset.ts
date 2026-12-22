import { useKitchen } from "../../state/useKitchen";
import type { ViewPresetId } from "./viewPresets";

let pending: ViewPresetId | null = null;

/** Asks the camera to fly to a preset; `CameraRig` picks it up next frame. */
export const goToPreset = (id: ViewPresetId) => {
  const { setDisplayMode, setFollowPerson } = useKitchen.getState();
  setDisplayMode("scene");
  setFollowPerson(false);
  pending = id;
};

export const takePendingPreset = (): ViewPresetId | null => {
  const id = pending;
  pending = null;
  return id;
};
