import { useEffect, useRef, useState } from "react";
import { socket } from "../utils/utils";

// Frame lapangan: x memanjang, y melebar.
// Mode regional memakai setengah lapangan 6 x 8 m dengan origin di sudut
// garis gawang sendiri (x = 0). Mode nasional memakai 12 x 8 m.
const FIELD_WID = 8;
const OWN_GOAL_X = 0; // ganti ke 6 kalau gawang sendiri di sisi kanan

// Sisi gawang sendiri tiap robot di lapangan penuh 12 x 8.
// Regional: robot1 di setengah KANAN (gawang sendiri x=12), robot2 di KIRI (x=0).
const ROBOTS = [
  { key: "R1", evt: "dataR1", img: "robotBallCyan.png", color: "#22d3ee", label: "R1", side: "right" },
  { key: "R2", evt: "dataR2", img: "robotMagenta.png", color: "#e879f9", label: "R2", side: "left" },
  { key: "GK", evt: "dataR3", img: "robot.png", color: "#facc15", label: "GK", side: "left" },
];

export default function RobotMarkers({ width, height, fieldLen = 12 }) {
  const [data, setData] = useState({});
  const trails = useRef({ R1: [], R2: [], GK: [] });

  useEffect(() => {
    const handlers = {};
    ROBOTS.forEach(({ key, evt }) => {
      handlers[evt] = (msg) => {
        // Server mengirim seluruh msg {id, commands, data:{...}}; dukung juga
        // bentuk lama yang langsung berisi data.
        const d = msg && msg.data && typeof msg.data === "object" ? msg.data : msg;
        if (!d) return;
        setData((prev) => ({ ...prev, [key]: d }));

        const hasVis = d.locState !== undefined && d.locState !== "NONE";
        const x = hasVis ? d.xVis : (d.xRobot ?? 0) / 100;
        const y = hasVis ? d.yVis : (d.yRobot ?? 0) / 100;
        if (Number.isFinite(x) && Number.isFinite(y)) {
          const t = trails.current[key];
          t.push([x, y]);
          if (t.length > 12) t.shift();
        }
      };
      socket.on(evt, handlers[evt]);
    });
    return () => ROBOTS.forEach(({ evt }) => socket.off(evt, handlers[evt]));
  }, []);

  if (!width || !height) return null;

  const robotPx = Math.max(14, width * 0.06);
  const halfView = fieldLen < 12;

  // Petakan pose lapangan penuh (12x8) ke tampilan setengah lapangan.
  // Sisi kanan dicerminkan supaya kedua robot terlihat di tampilan yang sama.
  const viewPose = (x, y, theta, side) => {
    if (!halfView || side !== "right") return { x, y, theta };
    return { x: 12 - x, y, theta: 180 - theta };
  };

  const toPx = (x, y) => [
    ((x - OWN_GOAL_X) / fieldLen) * width,
    height - (y / FIELD_WID) * height,
  ];

  return (
    <div className="absolute inset-0 z-[4] pointer-events-none">
      {ROBOTS.map(({ key, img, color, label }) => {
        const d = data[key];
        if (!d) return null;

        const hasVis = d.locState !== undefined && d.locState !== "NONE";
        const hasOdom = Number.isFinite(d.xOdom);
        const side = data[key]?.side ?? ROBOTS.find((r) => r.key === key).side;
        const rawX = hasVis ? d.xVis : (d.xRobot ?? 0) / 100;
        const rawY = hasVis ? d.yVis : (d.yRobot ?? 0) / 100;
        const rawTh = hasVis ? d.zVis : (d.zRobot ?? 0);
        if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return null;

        const view = viewPose(rawX, rawY, rawTh, side);
        const x = view.x;
        const y = view.y;
        const th = view.theta;
        const ok = d.locState === "OK";

        const [px, py] = toPx(x, y);
        const trail = trails.current[key] || [];

        return (
          <div key={key}>
            {/* jejak odom */}
            {trail.map(([tx, ty], i) => {
              const viewT = viewPose(tx, ty, 0, side);
              const [qx, qy] = toPx(viewT.x, viewT.y);
              return (
                <span
                  key={i}
                  style={{
                    position: "absolute",
                    left: qx,
                    top: qy,
                    width: 4,
                    height: 4,
                    marginLeft: -2,
                    marginTop: -2,
                    borderRadius: "50%",
                    background: color,
                    opacity: 0.15 + 0.05 * i,
                  }}
                />
              );
            })}

            {/* penanda odom mentah */}
            {hasOdom && (
              <span
                title={`${label} odom`}
                style={{
                  position: "absolute",
                  left: toPx(viewPose(d.xOdom, d.yOdom, 0, side).x,
                            viewPose(d.xOdom, d.yOdom, 0, side).y)[0],
                  top: toPx(viewPose(d.xOdom, d.yOdom, 0, side).x,
                           viewPose(d.xOdom, d.yOdom, 0, side).y)[1],
                  width: 9,
                  height: 9,
                  marginLeft: -4.5,
                  marginTop: -4.5,
                  borderRadius: "50%",
                  border: `2px solid ${color}`,
                  opacity: 0.55,
                }}
              />
            )}

            {/* robot terkoreksi vision */}
            <img
              src={`./src/assets/${img}`}
              alt={label}
              style={{
                position: "absolute",
                left: px,
                top: py,
                width: robotPx,
                height: robotPx,
                marginLeft: -robotPx / 2,
                marginTop: -robotPx / 2,
                transform: `rotate(${-th}deg)`,
                transition: "left 120ms linear, top 120ms linear, transform 120ms linear",
                opacity: ok ? 1 : 0.45,
                filter: ok ? "none" : "grayscale(60%)",
              }}
            />

            {!ok && (
              <span
                style={{
                  position: "absolute",
                  left: px + robotPx * 0.45,
                  top: py - robotPx * 0.6,
                  color,
                  fontSize: 10,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {label} ODOM
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
