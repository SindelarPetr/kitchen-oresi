import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useDevice } from "../platform/useDevice";
import { useKitchen } from "../state/useKitchen";

type Joy = { x: number; y: number };

type Props = {
  joy: Joy;
  setJoy: (j: Joy) => void;
};

/** HUD + optional touch joystick while in walk mode. */
export const WalkOverlay = ({ joy: _joy, setJoy }: Props) => {
  const cameraMode = useKitchen((s) => s.cameraMode);
  const setCameraMode = useKitchen((s) => s.setCameraMode);
  const { isTouch } = useDevice();
  const stickRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const origin = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (cameraMode !== "walk") setJoy({ x: 0, y: 0 });
  }, [cameraMode, setJoy]);

  if (cameraMode !== "walk") return null;

  const onStickDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    origin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    setActive(true);
    el.setPointerCapture(e.pointerId);
    updateStick(e.clientX, e.clientY);
  };

  const updateStick = (clientX: number, clientY: number) => {
    const dx = clientX - origin.current.x;
    const dy = clientY - origin.current.y;
    const max = 48;
    const len = Math.hypot(dx, dy) || 1;
    const scale = Math.min(1, len / max);
    const x = (dx / len) * scale;
    const y = (dy / len) * scale;
    // UI y down → forward is negative joy.y in walk motion
    setJoy({ x, y });
  };

  const onStickMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active) return;
    updateStick(e.clientX, e.clientY);
  };

  const onStickUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    setActive(false);
    setJoy({ x: 0, y: 0 });
    try {
      stickRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="walk-overlay">
      <div className="walk-hint">
        {isTouch ? (
          <span>Drag to look · use the stick to walk</span>
        ) : (
          <span>Click the view to look · WASD move · Shift sprint · Esc exit</span>
        )}
        <button
          type="button"
          className="btn walk-exit"
          onClick={() => setCameraMode("orbit")}
        >
          Exit walk
        </button>
      </div>
      {isTouch && (
        <div
          ref={stickRef}
          className={`walk-stick${active ? " is-active" : ""}`}
          onPointerDown={onStickDown}
          onPointerMove={onStickMove}
          onPointerUp={onStickUp}
          onPointerCancel={onStickUp}
        >
          <div
            className="walk-stick-knob"
            style={{
              transform: `translate(${_joy.x * 36}px, ${_joy.y * 36}px)`,
            }}
          />
        </div>
      )}
    </div>
  );
};
