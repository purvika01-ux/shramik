// Top mobile phone notification/status bar space (clean spacing preserved without time/signals)
export default function MobileStatusBar({ light = false, className = '' }) {
  return (
    <div
      className={`h-11 w-full select-none pointer-events-none shrink-0 ${className}`}
      aria-hidden="true"
    />
  )
}
