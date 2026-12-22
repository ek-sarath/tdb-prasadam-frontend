const VEIN_POSITIONS = Array.from({ length: 30 }, (_, index) => index * 48)

export function LeafPattern() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 size-full stroke-leaf-dark"
      viewBox="0 0 1440 160"
      preserveAspectRatio="xMaxYMax slice"
      fill="none"
      strokeWidth="6"
    >
      <path d="M0 156H1440" strokeWidth="12" />
      {VEIN_POSITIONS.map((x) => (
        <path key={x} d={`M${x} 156Q${x + 70} 90 ${x + 90} -10`} />
      ))}
    </svg>
  )
}
