import { SOCKETS } from "../catalog";
import { ROOM } from "../data/room";
import { wallFrame } from "../layout/wallFrame";
import { mm } from "../units";

export const Sockets = () => (
  <group>
    {ROOM.sockets.map((s) => {
      const def = SOCKETS[s.catalog as keyof typeof SOCKETS];
      if (!def) return null;
      const frame = wallFrame(s.wall);
      const height = s.height ?? def.defaultHeight;
      const cx =
        frame.origin[0] +
        frame.along[0] * s.x +
        frame.outward[0] * (def.depth / 2 + 2);
      const cz =
        frame.origin[1] +
        frame.along[1] * s.x +
        frame.outward[1] * (def.depth / 2 + 2);
      return (
        <group
          key={s.id}
          position={[mm(cx), mm(height), mm(cz)]}
          rotation={[0, frame.rotationY, 0]}
        >
          <mesh>
            <boxGeometry args={[mm(def.width), mm(def.height), mm(def.depth)]} />
            <meshStandardMaterial color="#f0f0f0" roughness={0.5} />
          </mesh>
          {s.catalog === "socket-double" ? (
            <>
              <mesh position={[-mm(30), 0, mm(def.depth) / 2 + mm(1)]}>
                <boxGeometry args={[mm(20), mm(30), mm(2)]} />
                <meshStandardMaterial color="#222" />
              </mesh>
              <mesh position={[mm(30), 0, mm(def.depth) / 2 + mm(1)]}>
                <boxGeometry args={[mm(20), mm(30), mm(2)]} />
                <meshStandardMaterial color="#222" />
              </mesh>
            </>
          ) : s.catalog === "switch" ? (
            <mesh position={[0, 0, mm(def.depth) / 2 + mm(1)]}>
              <boxGeometry args={[mm(24), mm(24), mm(4)]} />
              <meshStandardMaterial color="#ddd" />
            </mesh>
          ) : (
            <mesh position={[0, 0, mm(def.depth) / 2 + mm(1)]}>
              <boxGeometry args={[mm(20), mm(30), mm(2)]} />
              <meshStandardMaterial color="#222" />
            </mesh>
          )}
        </group>
      );
    })}
  </group>
);
