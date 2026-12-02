export default function Icon({ name, size = 20, ...props }) {

  const icons = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </>
    ),

    graduation: (
      <>
        <path d="m2 10 10-5 10 5-10 5-10-5Z"/>
        <path d="M6 12v5c3 4 9 4 12 0v-5"/>
        <path d="M22 10v7"/>
      </>
    ),

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2"/>
        <path d="M16 3v4M8 3v4M3 10h18"/>
      </>
    ),

    book: (
      <>
        <path d="M12 7v14"/>
        <path d="M3 4h5a4 4 0 0 1 4 3
          4 4 0 0 1 4-3h5v15h-6a3 3 0 0 0-3 2
          3 3 0 0 0-3-2H3Z"/>
      </>
    ),

    document: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12
          a2 2 0 0 0 2-2V8Z"/>
        <path d="M14 2v6h6M8 13h8M8 17h8"/>
      </>
    ),

    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3"/>
        <path d="M14 3h5a2 2 0 0 1 2 2v14
          a2 2 0 0 1-2 2h-5"/>
      </>
    ),

    user: (
      <>
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
      </>
    ),

    lock: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2"/>
        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
      </>
    ),

    plus: (
      <path d="M12 5v14M5 12h14"/>
    ),

    edit: (
      <>
        <path d="m14 5 5 5M4 20l5-1 12-12-4-4L5 15Z"/>
      </>
    ),

    check: (
      <path d="m5 12 4 4L19 6"/>
    ),

    close: (
      <path d="m6 6 12 12M18 6 6 18"/>
    ),

    arrow: (
      <path d="M4 12h15m-6-6 6 6-6 6"/>
    ),

    menu: (
      <path d="M3 6h18M3 12h18M3 18h18"/>
    ),

    shield: (
      <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z"/>
    ),

    info: (
      <>
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 11v5M12 7h.01"/>
      </>
    ),

    list: (
      <>
        <path d="M9 6h12M9 12h12M9 18h12"/>
        <path d="M3 6h1M3 12h1M3 18h1"/>
      </>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {icons[name] || icons.info}
    </svg>
  )
}