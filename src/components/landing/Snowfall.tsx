// Pure-CSS snowfall for the hero. Flake positions come from a fixed formula
// rather than Math.random so server and client render the same markup.
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const r = (n: number) => ((i * n + 7) % 97) / 97
  return {
    left: `${(r(37) * 100).toFixed(2)}%`,
    size: 3 + Math.round(r(13) * 5),
    duration: `${(9 + r(29) * 10).toFixed(1)}s`,
    delay: `-${(r(53) * 18).toFixed(1)}s`,
    drift: `${Math.round((r(71) - 0.5) * 120)}px`,
    opacity: 0.55 + r(19) * 0.45,
  }
})

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: f.left, width: f.size, height: f.size, opacity: f.opacity,
            animationDuration: f.duration, animationDelay: f.delay,
            '--drift': f.drift,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
