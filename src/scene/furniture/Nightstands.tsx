import { BED, NIGHTSTAND } from "../../model/furniture";
import { FRONT_GAP, PANEL, mm } from "../../model/units";
import { MappedBox } from "../kitchen/MappedBox";
import { useDeskOak } from "./finishes";
import { SelectedOutline } from "./SelectedOutline";

const { width: W, depth: D, bottom, height: H, fromBed } = NIGHTSTAND;
/** From the bed's middle to the middle of a nightstand. */
const ASIDE = BED.width / 2 + fromBed + W / 2;
/** The body ends behind the drawer's front. */
const BODY = D - PANEL - FRONT_GAP;

/** A pair with one drawer each. Origin: the bed's. */
export const Nightstands = () => {
  const oak = useDeskOak();
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[mm(side * ASIDE), mm(bottom + H / 2), 0]}>
          <group position={[0, 0, mm(BODY / 2)]}>
            <MappedBox size={[mm(W), mm(H), mm(BODY)]} decorAt={[0, 0]} material={oak} />
          </group>
          {/* Lower than the body, so the gap above it is the grip */}
          <group position={[0, -mm(10), mm(D - PANEL / 2)]}>
            <MappedBox size={[mm(W), mm(H - 20), mm(PANEL)]} decorAt={[0.6, 0.1]} material={oak} />
          </group>
          {/* A hair smaller, only to carry the outline */}
          <mesh position={[0, 0, mm(D / 2)]}>
            <boxGeometry args={[mm(W) - 0.001, mm(H) - 0.001, mm(D) - 0.001]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            <SelectedOutline id="nightstands" />
          </mesh>
        </group>
      ))}
    </group>
  );
};
