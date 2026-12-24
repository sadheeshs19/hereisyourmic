import React, { memo } from 'react';
import Svg, { G, Path } from 'react-native-svg';
import { outlineOf } from '../data/poses';
import { C } from '../lib/theme';

/** The outline on paper, for the library and pose pages. */
export const PoseArt = memo(function PoseArt({ id, width, stroke = 3.4 }: { id: string; width: number; stroke?: number }) {
  const o = outlineOf(id);
  return (
    <Svg width={width} height={(width * 4) / 3} viewBox="0 0 300 400">
      {!!o.prop && <Path d={o.prop} fill="none" stroke={C.line} strokeWidth={stroke} strokeLinecap="round" />}
      <Path d={o.fill} fill={C.body} fillRule="evenodd" />
      <Path d={o.line} fill="none" stroke={C.ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
      <Path d={o.guide} fill="none" stroke={C.wax} strokeWidth={stroke * 0.6} strokeLinecap="round" />
    </Svg>
  );
});

/** The outline over the camera: a chalk line with a dark edge so it reads on any background. */
export const PoseOverlay = memo(function PoseOverlay({ id, width, flip }: { id: string; width: number; flip: boolean }) {
  const o = outlineOf(id);
  return (
    <Svg width={width} height={(width * 4) / 3} viewBox="0 0 300 400">
      <G transform={flip ? 'translate(300 0) scale(-1 1)' : undefined}>
        {!!o.prop && <Path d={o.prop} fill="none" stroke={C.chalk} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="5 5" />}
        <Path d={o.line} fill="none" stroke={C.ink} strokeOpacity={0.45} strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={o.line} fill="none" stroke={C.chalk} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={o.guide} fill="none" stroke={C.chalk} strokeOpacity={0.8} strokeWidth={1.4} strokeLinecap="round" />
      </G>
    </Svg>
  );
});

/** Grease-pencil circle, the way a photographer marks the frames to keep. */
export function PencilRing({ width }: { width: number }) {
  return (
    <Svg width={width} height={(width * 4) / 3} viewBox="0 0 300 400" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
      <Path
        d="M214 22C120 -6 26 60 18 190C10 322 88 392 168 384C262 374 296 276 282 168C271 80 214 12 118 26C92 30 70 42 54 58"
        fill="none" stroke={C.wax} strokeWidth={10} strokeLinecap="round" strokeOpacity={0.92}
      />
    </Svg>
  );
}
