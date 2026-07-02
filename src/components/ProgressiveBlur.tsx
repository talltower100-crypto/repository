export default function ProgressiveBlur() {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none"
      style={{
        height: 150,
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.9))',
        maskImage: 'linear-gradient(to bottom, transparent, black)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black)',
      }}
    />
  )
}
