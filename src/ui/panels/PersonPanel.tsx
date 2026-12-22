import { ROOM_SPOTS, walkTo } from "../../scene/person/motion";
import { PEOPLE, PERSON_IDS } from "../../model/people";
import { useKitchen } from "../../state/useKitchen";
import { Segmented } from "../Segmented";
import { Section } from "./Section";
import { Toggle } from "./Toggle";

const OPTIONS = PERSON_IDS.map((id) => ({ id, label: PEOPLE[id].label }));

export const PersonPanel = () => {
  const shown = useKitchen((s) => s.show.human);
  const setShow = useKitchen((s) => s.setShow);
  const who = useKitchen((s) => s.who);
  const setWho = useKitchen((s) => s.setWho);
  const following = useKitchen((s) => s.followPerson);
  const setFollowPerson = useKitchen((s) => s.setFollowPerson);
  const setDisplayMode = useKitchen((s) => s.setDisplayMode);

  const sendTo = (at: [number, number]) => {
    setShow("human", true);
    setDisplayMode("scene");
    walkTo(...at);
  };

  return (
    <>
      <Section title="Who">
        <Segmented label="Who" options={OPTIONS} value={who} onChange={setWho} />
      </Section>
      <Section title="Go to">
        <div className="chip-list">
          {ROOM_SPOTS.map(({ id, label, at }) => (
            <button key={id} type="button" className="chip" onClick={() => sendTo(at)}>
              {label}
            </button>
          ))}
        </div>
        <p className="hint">
          Or click the floor to walk and double-click to run. WASD and the arrow keys work too, with
          Shift to run.
        </p>
      </Section>
      <Section title="Show">
        <Toggle label="Person" checked={shown} onChange={(on) => setShow("human", on)} />
        <Toggle
          label="Camera follows the person"
          checked={following && shown}
          onChange={setFollowPerson}
        />
      </Section>
    </>
  );
};
