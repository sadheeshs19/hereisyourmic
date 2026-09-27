import Image from 'next/image'

// public/logo.png is 800×756 — callers pick a height and the width follows.
const ASPECT_RATIO = 800 / 756

export default function Logo({ height, preload = false }: { height: number; preload?: boolean }) {
  return (
    <Image
      src="/logo.png"
      alt="Here Is Your Mic"
      width={Math.round(height * ASPECT_RATIO)}
      height={height}
      preload={preload}
      style={{ display: 'block' }}
    />
  )
}
