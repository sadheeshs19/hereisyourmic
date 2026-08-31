export function BrandCard() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1A1714',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -120,
          right: -120,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'rgba(201,164,232,0.16)',
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -140,
          left: -100,
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'rgba(52,211,153,0.1)',
          display: 'flex',
        }}
      />
      <div
        style={{
          display: 'flex',
          background: 'rgba(201,164,232,0.12)',
          border: '2px solid rgba(201,164,232,0.4)',
          color: '#C9A4E8',
          fontSize: 24,
          fontWeight: 700,
          padding: '10px 28px',
          borderRadius: 40,
          marginBottom: 32,
        }}
      >
        Speak 60 seconds daily
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 76,
          fontWeight: 700,
          fontStyle: 'italic',
          color: '#F5F0E8',
        }}
      >
        Here Is Your&nbsp;<span style={{ color: '#C9A4E8' }}>Mic</span>
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 32,
          color: 'rgba(245,240,232,0.55)',
          marginTop: 20,
        }}
      >
        Become dangerously articulate
      </div>
    </div>
  )
}
