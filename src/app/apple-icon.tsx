import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1A1714',
        }}
      >
        <span style={{ fontSize: 104, fontWeight: 700, fontStyle: 'italic', color: '#C9A4E8' }}>
          M
        </span>
      </div>
    ),
    { ...size }
  )
}
