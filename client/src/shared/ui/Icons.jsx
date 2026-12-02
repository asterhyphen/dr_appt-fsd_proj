function IconBase({ size = 16, children, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function BrandMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 4v5a5 5 0 0 0 10 0V4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M5 4h2M13 4h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M10 14v2.5a3.5 3.5 0 0 0 7 0V12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="17" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

export function ClinicScheduleVisual() {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="auth-visual-svg"
    >
      <circle cx="176" cy="110" r="88" fill="#EAF4FC" />
      <circle cx="176" cy="110" r="64" fill="#D8ECFA" />
      <rect x="64" y="42" width="192" height="136" rx="16" fill="#FFFFFF" stroke="#D3E4F3" strokeWidth="1.5" />
      <rect x="64" y="42" width="192" height="36" rx="16" fill="#0B84D8" />
      <rect x="64" y="62" width="192" height="16" fill="#0B84D8" />
      <circle cx="88" cy="60" r="4" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="100" y="57" width="64" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.85" />
      <rect x="84" y="96" width="44" height="24" rx="6" fill="#F1F6FB" />
      <rect x="138" y="96" width="44" height="24" rx="6" fill="#EAF4FC" stroke="#0B84D8" strokeWidth="1.5" />
      <rect x="192" y="96" width="44" height="24" rx="6" fill="#F1F6FB" />
      <rect x="84" y="132" width="44" height="24" rx="6" fill="#F1F6FB" />
      <rect x="138" y="132" width="44" height="24" rx="6" fill="#F1F6FB" />
      <rect x="192" y="132" width="44" height="24" rx="6" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.2" />
      <circle cx="248" cy="60" r="18" fill="#FFFFFF" stroke="#D3E4F3" strokeWidth="1.5" />
      <path d="M242 60l4 4 8-8" stroke="#0B84D8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CalendarIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </IconBase>
  );
}

export function ClockIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </IconBase>
  );
}

export function ArrowLeftIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </IconBase>
  );
}

export function ArrowRightIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </IconBase>
  );
}

export function AlertIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </IconBase>
  );
}

export function CheckIcon({ size = 16 }) {
  return (
    <IconBase size={size}>
      <path d="M20 6L9 17l-5-5" />
    </IconBase>
  );
}
