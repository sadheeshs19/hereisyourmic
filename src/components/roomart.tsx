import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { StyleId } from '../lib/catalog';

// The sample room: one drawn living room, furnished five ways. It is an illustration and the app
// says so; it lets people try the slider and the styles with no photo, no account and no payment.
export type Look = StyleId | 'before';

const V: Record<Look, { wall: string; wall2: string; floor: string; floor2: string; trim: string; curtain: string; sofa: string; sofaD: string; leg: string; cush: [string, string]; rug: string; rug2: string; wood: string; sky: string }> = {
  before: { wall: '#D8D2C4', wall2: '#CDC6B6', floor: '#A98F72', floor2: '#9C8367', trim: '#E4DFD3', curtain: '#B9B2A2', sofa: '#8C8375', sofaD: '#7A7264', leg: '#4B4338', cush: ['#A39A8A', '#A39A8A'], rug: '#A98F72', rug2: '#A98F72', wood: '#7C5E42', sky: '#C9D3D4' },
  scandinavian: { wall: '#F1EFE8', wall2: '#E8E6DD', floor: '#E3CBA6', floor2: '#D9BE97', trim: '#FFFFFF', curtain: '#FBF9F3', sofa: '#C4CDCB', sofaD: '#AEB9B7', leg: '#C79F6B', cush: ['#7B8C6A', '#F4F1EA'], rug: '#F6F3EC', rug2: '#9DB2B8', wood: '#D2AC78', sky: '#CFE4EA' },
  modern: { wall: '#ECEAE5', wall2: '#DDDAD3', floor: '#C3BFB7', floor2: '#B7B4AD', trim: '#F7F6F3', curtain: '#CFCBC3', sofa: '#4A4B4D', sofaD: '#38393B', leg: '#1E1F21', cush: ['#C4512F', '#B7B4AD'], rug: '#DEDBD4', rug2: '#C9C5BC', wood: '#1E1F21', sky: '#D3DFE6' },
  boho: { wall: '#EBD9BC', wall2: '#E1CBA6', floor: '#A8713F', floor2: '#9A6536', trim: '#F5EAD6', curtain: '#F3E4C9', sofa: '#B4552D', sofaD: '#984521', leg: '#5A3B26', cush: ['#D9982F', '#6F7238'], rug: '#D9982F', rug2: '#8C3F22', wood: '#8A5A34', sky: '#DCE6D8' },
  luxury: { wall: '#28505A', wall2: '#1F434C', floor: '#5A4230', floor2: '#4D3828', trim: '#34616C', curtain: '#4B2A3F', sofa: '#6B3A58', sofaD: '#572D47', leg: '#C9A25A', cush: ['#C9A25A', '#E9E3DA'], rug: '#E9E3DA', rug2: '#C9A25A', wood: '#C9A25A', sky: '#B9CBD8' },
};

export const RoomArt = React.memo(function RoomArt({ look, label = true }: { look: Look; label?: boolean }) {
  const v = V[look];
  const id = `s-${look}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" accessible={label} accessibilityLabel={look === 'before' ? 'Drawing of a plain living room' : `Drawing of the same living room in ${look} style`}>
      <Defs>
        <LinearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="0.6">
          <Stop offset="0" stopColor={v.wall} />
          <Stop offset="1" stopColor={v.wall2} />
        </LinearGradient>
        <LinearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={v.floor2} />
          <Stop offset="1" stopColor={v.floor} />
        </LinearGradient>
      </Defs>
      <Rect width="400" height="212" fill={`url(#${id}-w)`} />
      <Rect y="212" width="400" height="88" fill={`url(#${id}-f)`} />
      {[222, 238, 260].map((y, i) => (
        <Path key={y} d={`M0 ${y}H400`} stroke={v.floor2} strokeWidth={1 + i * 0.4} opacity={0.6} />
      ))}
      {look === 'luxury'
        ? [150, 238, 326].map(x => <Rect key={x} x={x} y="26" width="74" height="162" fill="none" stroke={v.trim} strokeWidth="2.5" />)
        : null}
      <Rect y="205" width="400" height="8" fill={v.trim} />

      {/* Window, same place in every version */}
      <Rect x="34" y="34" width="92" height="124" fill={v.trim} />
      <Rect x="40" y="40" width="80" height="112" fill={v.sky} />
      <Path d="M40 122c14-14 26-8 36-16s24-10 44 2v44H40z" fill="#8FA88A" opacity={0.75} />
      <Path d="M80 40v112M40 92h80" stroke={v.trim} strokeWidth="4" />
      <Curtains look={look} c={v.curtain} rod={v.wood} />
      {look !== 'before' && look !== 'luxury' ? <Path d="M52 212l72 0 66 88H86z" fill="#FFFFFF" opacity={0.18} /> : null}

      <Rug look={look} a={v.rug} b={v.rug2} />
      <Art look={look} />
      <Lamp look={look} metal={v.wood} />

      {/* Sofa */}
      <G>
        {look === 'modern' ? (
          <>
            <Rect x="148" y="190" width="184" height="42" rx="5" fill={v.sofaD} />
            <Rect x="158" y="168" width="112" height="34" rx="5" fill={v.sofa} />
            <Rect x="146" y="198" width="190" height="24" rx="5" fill={v.sofa} />
            <Path d="M240 198v24" stroke={v.sofaD} strokeWidth="1.6" />
            <Rect x="150" y="230" width="182" height="5" fill={v.leg} />
          </>
        ) : (
          <>
            <Path d={look === 'before' ? 'M176 238v-10M310 238v-10' : 'M172 243l5-16M316 243l-5-16'} stroke={v.leg} strokeWidth="5" strokeLinecap="round" />
            <Rect x="166" y={look === 'luxury' ? 146 : 154} width="156" height="66" rx={look === 'scandinavian' ? 8 : 15} fill={v.sofaD} />
            {look === 'luxury'
              ? [184, 210, 236, 262, 288, 306].map((x, i) => <Circle key={x} cx={x} cy={i % 2 ? 162 : 172} r="2" fill={v.leg} />)
              : null}
            <Rect x="172" y="190" width="72" height="28" rx="7" fill={v.sofa} />
            <Rect x="245" y="190" width="72" height="28" rx="7" fill={v.sofa} />
            <Rect x="154" y="178" width="22" height="50" rx={look === 'scandinavian' ? 6 : 11} fill={v.sofa} />
            <Rect x="312" y="178" width="22" height="50" rx={look === 'scandinavian' ? 6 : 11} fill={v.sofa} />
            <Rect x="166" y="214" width="156" height="16" rx="4" fill={v.sofaD} />
          </>
        )}
        {look !== 'before' ? (
          <>
            <Rect x="180" y="166" width="32" height="30" rx="5" fill={v.cush[0]} transform="rotate(-7 196 181)" />
            <Rect x="206" y="170" width="28" height="26" rx="5" fill={v.cush[1]} transform="rotate(5 220 183)" />
          </>
        ) : null}
        {look === 'boho' ? <Path d="M286 156c10-3 22-3 32 0v64c-10 4-22 4-32 0z" fill="#6F7238" /> : null}
      </G>

      <Table look={look} wood={v.wood} />
      <Plants look={look} />
      {look === 'before' ? (
        <G>
          <Rect x="342" y="196" width="40" height="38" fill="#B99C74" />
          <Path d="M342 196l20 7 20-7M362 203v31" stroke="#9A7F5B" strokeWidth="2" fill="none" />
          <Rect x="348" y="178" width="30" height="18" fill="#C7AC85" />
        </G>
      ) : null}
    </Svg>
  );
});

function Curtains({ look, c, rod }: { look: Look; c: string; rod: string }) {
  if (look === 'before') return <Path d="M30 30h100v18c-16 6-84 6-100 0z" fill={c} />;
  const top = look === 'luxury' ? 12 : 22;
  return (
    <G>
      <Path d={`M12 ${top}H148`} stroke={rod} strokeWidth="3.4" strokeLinecap="round" />
      <Path d={`M16 ${top}h26c2 60-6 110-2 194H12c4-70 2-130 4-194z`} fill={c} />
      <Path d={`M118 ${top}h26c2 64 0 124 4 194h-28c4-84-4-134-2-194z`} fill={c} />
      <Path d={`M24 ${top + 4}v186M33 ${top + 4}v186M127 ${top + 4}v186M136 ${top + 4}v186`} stroke="#000" strokeOpacity={0.08} strokeWidth="2" />
    </G>
  );
}

function Rug({ look, a, b }: { look: Look; a: string; b: string }) {
  if (look === 'before') return null;
  if (look === 'modern') return <Path d="M130 240h226l28 40H100z" fill={a} stroke={b} strokeWidth="2" />;
  if (look === 'scandinavian')
    return (
      <G>
        <Ellipse cx="242" cy="256" rx="142" ry="27" fill={a} />
        <Ellipse cx="242" cy="256" rx="128" ry="22" fill="none" stroke={b} strokeWidth="2" strokeDasharray="7 6" />
      </G>
    );
  return (
    <G>
      <Path d="M122 236h242l26 48H94z" fill={a} />
      <Path d="M132 242h222l18 36H112z" fill="none" stroke={b} strokeWidth="4" />
      {look === 'boho'
        ? [150, 186, 222, 258, 294, 330].map(x => <Path key={x} d={`M${x} 260l13-10 13 10-13 10z`} fill={b} />)
        : <Path d="M150 260c30-14 60 14 92 0s62 14 92 0" fill="none" stroke={b} strokeWidth="2.4" />}
    </G>
  );
}

function Art({ look }: { look: Look }) {
  if (look === 'before')
    return (
      <G transform="rotate(-3 238 100)">
        <Rect x="218" y="82" width="38" height="30" fill="#8D7B63" />
        <Rect x="222" y="86" width="30" height="22" fill="#B7B39F" />
      </G>
    );
  if (look === 'scandinavian')
    return (
      <G>
        {[196, 246].map((x, i) => (
          <G key={x}>
            <Rect x={x} y="66" width="42" height="58" fill="#FFFFFF" stroke="#D2AC78" strokeWidth="2.6" />
            {i ? <Circle cx={x + 21} cy="93" r="12" fill="#9DB2B8" /> : <Path d={`M${x + 21} 112V80M${x + 21} 96l-10-9M${x + 21} 90l10-9M${x + 21} 105l10-8`} stroke="#7B8C6A" strokeWidth="2.6" strokeLinecap="round" />}
          </G>
        ))}
      </G>
    );
  if (look === 'modern')
    return (
      <G>
        <Rect x="176" y="44" width="124" height="92" fill="#F9F8F5" stroke="#1E1F21" strokeWidth="2.4" />
        <Path d="M178 134V98c26-28 46 10 70-8 20-15 34-10 50-2v46z" fill="#B7B4AD" />
        <Circle cx="264" cy="76" r="17" fill="#C4512F" />
      </G>
    );
  if (look === 'boho')
    return (
      <G>
        <Path d="M190 54h80" stroke="#8A5A34" strokeWidth="4.5" strokeLinecap="round" />
        <Path d="M196 56h68v40l-34 32-34-32z" fill="#F6EAD2" />
        <Path d="M196 70h68M196 84h68" stroke="#B4552D" strokeWidth="4" />
        <Path d="M202 102v18M212 111v20M222 120v20M230 127v19M238 120v20M248 111v20M258 102v18" stroke="#F6EAD2" strokeWidth="3" strokeLinecap="round" />
      </G>
    );
  return (
    <G>
      <Ellipse cx="244" cy="88" rx="33" ry="42" fill="#C9A25A" />
      <Ellipse cx="244" cy="88" rx="27" ry="36" fill="#C8D6DA" />
      <Path d="M228 106l28-42M238 114l22-34" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth="3" />
    </G>
  );
}

function Lamp({ look, metal }: { look: Look; metal: string }) {
  if (look === 'before')
    return (
      <G>
        <Path d="M300 0v34" stroke="#6A6255" strokeWidth="1.6" />
        <Circle cx="300" cy="40" r="6.5" fill="#F4E9BE" />
      </G>
    );
  if (look === 'scandinavian')
    return (
      <G>
        <Path d="M322 0v30" stroke="#8B8578" strokeWidth="1.6" />
        <Circle cx="322" cy="56" r="27" fill="#FFFDF6" />
        <Path d="M297 46c16 5 34 5 50 0M295 57c18 6 36 6 54 0M298 69c16 5 32 5 48 0" stroke="#E2DCCB" strokeWidth="1.6" fill="none" />
      </G>
    );
  if (look === 'modern')
    return (
      <G>
        <Path d="M366 234V92c0-46-52-52-62-22" stroke={metal} strokeWidth="3.4" fill="none" />
        <Path d="M290 84a15 15 0 0130 0z" fill={metal} />
        <Ellipse cx="366" cy="235" rx="17" ry="4" fill={metal} />
      </G>
    );
  if (look === 'boho')
    return (
      <G>
        <Path d="M322 0v26" stroke="#5A3B26" strokeWidth="2" />
        <Path d="M292 72c0-28 14-46 30-46s30 18 30 46z" fill="#C99A5B" />
        <Path d="M302 72c2-24 10-40 20-46 10 6 18 22 20 46M322 26v46M296 56h52" stroke="#8A5A34" strokeWidth="1.6" fill="none" />
      </G>
    );
  return (
    <G>
      <Path d="M322 0v24M322 24c-26 0-32 10-34 24M322 24c26 0 32 10 34 24M322 24v32" stroke={metal} strokeWidth="2.8" fill="none" />
      {[288, 322, 356].map((x, i) => (
        <Circle key={x} cx={x} cy={i === 1 ? 62 : 54} r="8" fill="#FFF3D2" />
      ))}
    </G>
  );
}

function Table({ look, wood }: { look: Look; wood: string }) {
  if (look === 'before') return <Path d="M196 246h84v7h-6v20h-6v-20h-60v20h-6v-20h-6z" fill={wood} />;
  if (look === 'modern')
    return (
      <G>
        <Rect x="196" y="244" width="88" height="17" fill="#EFEDE8" />
        <Rect x="196" y="244" width="88" height="5" fill="#FFFFFF" />
        <Rect x="212" y="238" width="30" height="6" fill="#C4512F" />
      </G>
    );
  return (
    <G>
      <Path d="M220 252l-7 24M262 252l7 24M241 254v20" stroke={look === 'luxury' ? '#C9A25A' : wood} strokeWidth="3.6" strokeLinecap="round" />
      <Ellipse cx="241" cy="250" rx="41" ry="9" fill={look === 'luxury' ? '#F3EFE8' : wood} />
      {look === 'luxury' ? <Path d="M212 250c14-5 20 4 32-1s16 2 28-2" stroke="#B9B2A8" strokeWidth="1.5" fill="none" /> : null}
      <Path d="M234 246c-3-8-1-12 1-15h8c2 3 4 7 1 15z" fill={look === 'boho' ? '#EBD9BC' : look === 'luxury' ? '#1F5560' : '#FFFFFF'} />
      <Path d="M239 231c-1-9-6-13-10-15M239 231c1-10 5-14 9-17" stroke="#6E8259" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </G>
  );
}

const LEAF = 'M0 0C-9-12-9-30 0-42 9-30 9-12 0 0z';
function Plant({ x, y, k = 1, pot, leaf, n = 5 }: { x: number; y: number; k?: number; pot: string; leaf: string; n?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${k})`}>
      {Array.from({ length: n }, (_, i) => (
        <Path key={i} d={LEAF} fill={leaf} opacity={i % 2 ? 1 : 0.82} transform={`rotate(${(i - (n - 1) / 2) * (110 / n)})`} />
      ))}
      <Path d="M-13-3h26l-4 25h-18z" fill={pot} />
    </G>
  );
}
function Plants({ look }: { look: Look }) {
  if (look === 'scandinavian') return <Plant x={364} y={214} k={1.15} pot="#FFFFFF" leaf="#7B8C6A" />;
  if (look === 'luxury') return <Plant x={366} y={212} k={1.25} pot="#C9A25A" leaf="#2F6B4F" n={7} />;
  if (look === 'boho')
    return (
      <G>
        <Plant x={366} y={206} k={1.6} pot="#EBD9BC" leaf="#5F7A3A" n={7} />
        <Plant x={22} y={252} k={1.3} pot="#B4552D" leaf="#6F7238" n={6} />
        <Plant x={56} y={268} k={0.8} pot="#5A3B26" leaf="#7F9450" />
      </G>
    );
  return null;
}
