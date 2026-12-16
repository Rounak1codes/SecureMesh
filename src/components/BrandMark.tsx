/** The SecureMesh mark: a triage tag with its grommet and a perforated stub. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-mark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M10 3h12a3 3 0 0 1 3 3v15H7V6a3 3 0 0 1 3-3Z" fill="currentColor" />
        <circle cx="16" cy="8.5" r="2.4" className="brand-mark__hole" />
        <path d="M7 22.5h18V26a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3v-3.5Z" className="brand-mark__stub" />
      </svg>
    </span>
  );
}
