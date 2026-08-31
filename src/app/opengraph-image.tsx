import { ImageResponse } from 'next/og'
import { BrandCard } from '@/lib/og-card'

export const alt = 'Here Is Your Mic — Become Dangerously Articulate'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(<BrandCard />, { ...size })
}
