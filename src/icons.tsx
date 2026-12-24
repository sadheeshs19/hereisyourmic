import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'garden' | 'checkin' | 'learn' | 'you' | 'lock' | 'check' | 'close' | 'swap' | 'chevron' | 'down' | 'meal' | 'move' | 'habit';

// One hand for every icon: 24 grid, 1.8 round strokes.
export function Icon({ name, size = 24, color, filled }: { name: IconName; size?: number; color: string; filled?: boolean }) {
  const p = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const f = filled ? color : 'none';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'garden' ? (
        <>
          <Path {...p} fill={f} d="M12 10.5C9 9.6 7.4 6.8 8.2 3.6 9.8 3.9 11.2 4.8 12 6c.8-1.2 2.2-2.1 3.8-2.4.8 3.2-.8 6-3.8 6.900Z" />
          <Path {...p} d="M12 10.500V21" />
          <Path {...p} fill={f} d="M12 18.500c-3.600.3-6.300-1.500-7-4.900 3.600-.4 6.300 1.400 7 4.900ZM12 16.500c.5-3 2.800-4.700 6.300-4.500-.2 3.200-2.700 5-6.300 4.500Z" />
        </>
      ) : null}
      {name === 'checkin' ? <Path {...p} fill={f} d="M12 20C6.500 16.300 3.500 13 3.500 9.300 3.500 6.700 5.500 4.800 7.900 4.800c1.700 0 3.200.9 4.100 2.400.9-1.500 2.400-2.400 4.100-2.400 2.400 0 4.400 1.900 4.400 4.500 0 3.700-3 7-8.500 10.700Z" /> : null}
      {name === 'learn' ? (
        <>
          <Path {...p} fill={f} d="M12 6.500C10 5 7 4.500 3.500 4.800v13c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700v-13C17 4.500 14 5 12 6.500Z" />
          <Path {...p} stroke={filled ? 'rgba(255,255,255,0.55)' : color} d="M12 7v12" />
        </>
      ) : null}
      {name === 'you' ? (
        <>
          <Circle {...p} fill={f} cx={12} cy={8.200} r={3.800} />
          <Path {...p} fill={f} d="M4.800 20c.6-3.900 3.400-6 7.200-6s6.600 2.100 7.200 6Z" />
        </>
      ) : null}
      {name === 'lock' ? (
        <>
          <Rect {...p} x={5.500} y={10.500} width={13} height={9.500} rx={3} />
          <Path {...p} d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
        </>
      ) : null}
      {name === 'check' ? <Path {...p} strokeWidth={2.600} d="M6 12.500l4 4 8-9" /> : null}
      {name === 'close' ? <Path {...p} d="M6.500 6.500l11 11M17.500 6.500l-11 11" /> : null}
      {name === 'swap' ? <Path {...p} d="M19.500 11a7.500 7.500 0 0 0-13.600-3.400L4.500 9.500M4.500 5v4.500H9M4.500 13a7.500 7.500 0 0 0 13.600 3.400l1.400-1.900M19.500 19v-4.500H15" /> : null}
      {name === 'chevron' ? <Path {...p} d="M9.500 5.500l6.500 6.500-6.500 6.500" /> : null}
      {name === 'down' ? <Path {...p} d="M5.500 9.500l6.500 6.500 6.500-6.500" /> : null}
      {name === 'meal' ? <Path {...p} d="M3.500 11.500h17c0 4.700-3.500 8-8.500 8s-8.500-3.300-8.500-8ZM9 8c-1.200-1.300 1-2.300 0-4M14 8c-1.200-1.300 1-2.300 0-4" /> : null}
      {name === 'move' ? (
        <>
          <Circle {...p} cx={13.500} cy={4.500} r={1.900} />
          <Path {...p} d="M12.800 9l-1.300 5 3.500 2.500.8 4M11.500 14l-1.500 3.500L6.500 20M12.800 9L8.500 10.500 7 13.500M12.800 9l2.700 3 3 .5" />
        </>
      ) : null}
      {name === 'habit' ? <Path {...p} d="M12 20.500V11M12 13c-4 .3-6.800-1.700-7.500-5.500C8.500 7 11.300 9 12 13ZM12 11c.2-4 2.700-6.300 7-6.500C19.200 8.700 16.500 11 12 11Z" /> : null}
    </Svg>
  );
}
