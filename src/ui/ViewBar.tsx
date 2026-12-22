import { useKitchen } from "../state/useKitchen";
import { useDevice } from "./useDevice";
import { WallHeightControl } from "./WallHeightControl";

/** The controls used all the time, on the 3D scene itself. */
export const ViewBar = () => {
  const { isMobileShell } = useDevice();
  const sheetOpen = useKitchen((s) => s.sheetOpen);
  const presentation = useKitchen((s) => s.presentation);
  const installations = useKitchen((s) => s.show.installations);
  const setShow = useKitchen((s) => s.setShow);
  const following = useKitchen((s) => s.followPerson && s.show.human);
  const setFollowPerson = useKitchen((s) => s.setFollowPerson);
  const setDisplayMode = useKitchen((s) => s.setDisplayMode);

  // The open phone menu needs the room
  if (presentation || (isMobileShell && sheetOpen)) return null;

  const chip = (active: boolean) => `chip${active ? " active" : ""}`;

  return (
    <div className="view-bar" role="toolbar" aria-label="View">
      <span className="view-bar-label">Walls</span>
      <WallHeightControl />
      <button
        type="button"
        className={chip(installations)}
        aria-pressed={installations}
        onClick={() => setShow("installations", !installations)}
      >
        Outlets
      </button>
      <button
        type="button"
        className={chip(following)}
        aria-pressed={following}
        title="The camera follows the person"
        onClick={() => setFollowPerson(!following)}
      >
        Follow
      </button>
      <button type="button" className="chip" onClick={() => setDisplayMode("plan")}>
        Plan
      </button>
    </div>
  );
};
