import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0C0A09',
          borderRadius: 7,
        }}
      >
        <span style={{ fontSize: 20, fontWeight: 700, color: '#F59E0B' }}>
          M
        </span>
      </div>
    ),
    { ...size }
  )
}
