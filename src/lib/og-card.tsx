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
        background: '#0C0A09',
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
          background: 'rgba(245,158,11,0.16)',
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
          background: 'rgba(245,158,11,0.12)',
          border: '2px solid rgba(245,158,11,0.4)',
          color: '#F59E0B',
          fontSize: 24,
          fontWeight: 700,
          padding: '10px 28px',
          borderRadius: 999,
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
          color: '#FAFAF9',
        }}
      >
        Here Is Your&nbsp;<span style={{ color: '#F59E0B' }}>Mic</span>
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 32,
          color: '#A8A29E',
          marginTop: 20,
        }}
      >
        Become dangerously articulate
      </div>
    </div>
  )
}
