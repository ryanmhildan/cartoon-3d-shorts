// Wardrobe sheet: every recurring character and archetype from src/common/cast.ts.
// Frame 0 = front (stand), 1 = side (walking), 2 = front mid-step, 3 = front expressions (grin / shock).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, Expr } from "../durian_pesawat/toon";
import { LEMARI } from "../../common/cast";

export const CASTSHEET_FRAMES = 4;
const COLS = 8, SC = 0.4, CW = 1920 / COLS, CH = 520;

export const CastSheet: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#efe6d4"; g.fillRect(0, 0, 1920, 1080);
    LEMARI.forEach(([name, o], i) => {
      const cx = (i % COLS) * CW, cy = 20 + Math.floor(i / COLS) * CH;
      g.setTransform(SC, 0, 0, SC, cx + (CW - 600 * SC) / 2, cy);
      const p = new Pen(g), seed = 3 + i * 7;
      const expr: Expr = f === 3 ? (i % 2 ? "shock" : "grin") : "neutral";
      if (f === 1) bodySide(p, o, { mode: "march", phase: 0.2, seed, stride: 0.8 });
      else bodyFront(p, o, { mode: f === 2 ? "stroll" : "stand", phase: 0.25, seed, expr, facing: f === 0 ? 0 : 1 });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = "#241726"; g.font = "bold 22px sans-serif"; g.textAlign = "center";
      g.fillText(name, cx + CW / 2, cy + 1000 * SC + 34);
    });
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} width={1920} height={1080} /></AbsoluteFill>;
};
