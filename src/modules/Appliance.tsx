import { Outlines, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { Mesh, Object3D } from "three";
import { assetUrl } from "../assetUrl";
import { APPLIANCES } from "../catalog";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { ResolvedModule } from "../layout/types";
import { useOpenRotation } from "./useOpenAnimation";
import { Cabinet } from "./Cabinet";

type Props = { module: ResolvedModule };

const useModelAvailable = (url?: string) => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!url) {
      setOk(false);
      return;
    }
    let cancelled = false;
    fetch(url, { method: "HEAD" })
      .then((r) => {
        const type = r.headers.get("content-type") ?? "";
        if (!cancelled) {
          setOk(
            r.ok && !type.includes("text/html") && !type.includes("text/plain"),
          );
        }
      })
      .catch(() => {
        if (!cancelled) setOk(false);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return ok;
};

const GlbModel = ({
  url,
  width,
  depth,
  height,
}: {
  url: string;
  width: number;
  depth: number;
  height: number;
}) => {
  const gltf = useGLTF(url);
  const clone = useMemo(() => {
    const c = gltf.scene.clone(true);
    c.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return c;
  }, [gltf.scene]);

  return (
    <group>
      <primitive
        object={clone}
        scale={[mm(width) / 1, mm(height) / 1, mm(depth) / 1]}
      />
    </group>
  );
};

const ProceduralAppliance = ({
  module,
  color,
}: {
  module: ResolvedModule;
  color: string;
}) => {
  const w = mm(module.size.width);
  const d = mm(module.size.depth);
  const h = mm(module.size.height);
  const openable = module.openable;
  const hinge = openable?.hinge ?? "left";
  const doorRef = useOpenRotation(
    module.id,
    hinge === "drop" ? "x" : "y",
    ((openable?.openAngle ?? 80) * Math.PI) / 180,
    // Drop: +X swings door into the room (+Z). Side hinges: left −Y / right +Y.
    hinge === "drop" ? 1 : hinge === "left" ? -1 : 1,
    // Drop doors (oven/dishwasher) stay closed on "Open all" — open via double-click
    hinge !== "drop",
  );
  const selected = useKitchen((s) => s.selectedId === module.id);
  const fw = w * 0.94;
  const fh = h * 0.94;

  return (
    <group>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w * 0.96, h * 0.98, d * 0.92]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.4} />
        {selected && <Outlines thickness={2} color="#4ea1ff" />}
      </mesh>
      {openable && hinge !== "drop" && (
        <group position={[hinge === "left" ? -w / 2 : w / 2, 0, d / 2]}>
          <group ref={doorRef}>
            <group
              position={[hinge === "left" ? w / 2 : -w / 2, 0, 0]}
            >
              <mesh position={[0, h / 2, mm(10)]}>
                <boxGeometry args={[fw, fh, mm(18)]} />
                <meshStandardMaterial
                  color={color}
                  roughness={0.3}
                  metalness={0.5}
                />
              </mesh>
            </group>
          </group>
        </group>
      )}
      {openable && hinge === "drop" && (
        <group position={[0, mm(8), d / 2]}>
          <group ref={doorRef}>
            <mesh position={[0, h / 2 - mm(8), mm(10)]}>
              <boxGeometry args={[fw, fh, mm(18)]} />
              <meshStandardMaterial
                color={color}
                roughness={0.3}
                metalness={0.5}
              />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

export const Appliance = ({ module }: Props) => {
  const def = APPLIANCES[module.catalogId];
  const select = useKitchen((s) => s.select);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const modelUrl = def?.model ? assetUrl(def.model) : undefined;
  const available = useModelAvailable(modelUrl);

  if (!def) return <Cabinet module={module} />;

  return (
    <group
      position={[
        mm(module.position[0]),
        mm(module.position[1]),
        mm(module.position[2]),
      ]}
      rotation={[0, module.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        select(module.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(module.id);
      }}
    >
      {available && modelUrl ? (
        <Suspense
          fallback={<ProceduralAppliance module={module} color={def.color} />}
        >
          <GlbModel
            url={modelUrl}
            width={module.size.width}
            depth={module.size.depth}
            height={module.size.height}
          />
        </Suspense>
      ) : (
        <ProceduralAppliance module={module} color={def.color} />
      )}
    </group>
  );
};
