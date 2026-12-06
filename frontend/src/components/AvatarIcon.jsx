export default function AvatarIcon({ avatarId = null, className = 'w-10 h-10' }) {
  switch (avatarId) {
    case 0:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#bfe8c9" />
          <path
            d="M62 24c18 8 20 36 4 50S28 86 24 68c-3-14 10-18 18-28s8-22 20-16z"
            fill="#ffb81f"
          />
          <path
            d="M62 25c-2-8 6-14 18-12-2 10-9 14-18 12z"
            fill="#2e7d4f"
          />
          <circle cx="42" cy="58" r="3.5" fill="#1B1B18" />
          <circle cx="60" cy="56" r="3.5" fill="#1B1B18" />
          <path
            d="M45 67q7 6 14-1"
            fill="none"
            stroke="#1B1B18"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )
    case 1:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#cfe3ff" />
          <path
            d="M34 42C14 42 10 28 14 18c4 12 14 14 26 14zM66 42c20 0 24-14 20-24-4 12-14 14-26 14z"
            fill="#e8dcc0"
          />
          <ellipse cx="50" cy="56" rx="24" ry="28" fill="#5b5a6b" />
          <ellipse cx="50" cy="70" rx="17" ry="13" fill="#a9a6b8" />
          <circle cx="40" cy="50" r="3.5" fill="#1B1B18" />
          <circle cx="60" cy="50" r="3.5" fill="#1B1B18" />
          <circle cx="44" cy="70" r="2.5" fill="#1B1B18" />
          <circle cx="56" cy="70" r="2.5" fill="#1B1B18" />
        </svg>
      )
    case 2:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#efe6d0" />
          <circle cx="24" cy="34" r="13" fill="#a8744a" />
          <circle cx="76" cy="34" r="13" fill="#a8744a" />
          <circle cx="50" cy="55" r="29" fill="#b98457" />
          <circle cx="38" cy="50" r="13" fill="#ffd23f" />
          <circle cx="62" cy="50" r="13" fill="#ffd23f" />
          <circle cx="38" cy="50" r="7" fill="#1B1B18" />
          <circle cx="62" cy="50" r="7" fill="#1B1B18" />
          <circle cx="41" cy="47" r="2" fill="#ffffff" />
          <circle cx="65" cy="47" r="2" fill="#ffffff" />
          <path
            d="M44 71q6 5 12 0"
            fill="none"
            stroke="#1B1B18"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )
    case 3:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#bfe6ef" />
          <ellipse
            cx="22"
            cy="48"
            rx="14"
            ry="7"
            fill="#58a36a"
            transform="rotate(30 22 48)"
          />
          <ellipse
            cx="78"
            cy="48"
            rx="14"
            ry="7"
            fill="#58a36a"
            transform="rotate(-30 78 48)"
          />
          <ellipse cx="30" cy="80" rx="9" ry="5" fill="#58a36a" />
          <ellipse cx="70" cy="80" rx="9" ry="5" fill="#58a36a" />
          <circle cx="50" cy="26" r="14" fill="#58a36a" />
          <ellipse cx="50" cy="62" rx="26" ry="25" fill="#2f6b48" />
          <path d="M50 40l14 12-5 20H41l-5-20z" fill="#8fc78f" />
          <circle cx="45" cy="23" r="2.5" fill="#1B1B18" />
          <circle cx="55" cy="23" r="2.5" fill="#1B1B18" />
        </svg>
      )
    case 4:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#ffe9a8" />
          <ellipse cx="50" cy="56" rx="28" ry="27" fill="#8a5a3b" />
          <path
            d="M25 46c4-26 46-26 50 0-16-8-34-8-50 0z"
            fill="#5c3620"
          />
          <ellipse cx="50" cy="68" rx="18" ry="14" fill="#f1e2cc" />
          <circle cx="39" cy="50" r="4" fill="#1B1B18" />
          <circle cx="61" cy="50" r="4" fill="#1B1B18" />
          <path d="M42 56h16l-8 11z" fill="#ff9a3d" />
        </svg>
      )
    case 5:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#ffd6cc" />
          <path
            d="M24 48L22 18l22 16zM76 48l2-30-22 16z"
            fill="#f08a3c"
          />
          <circle cx="50" cy="56" r="28" fill="#f08a3c" />
          <circle cx="39" cy="52" r="4" fill="#1B1B18" />
          <circle cx="61" cy="52" r="4" fill="#1B1B18" />
          <path d="M46 62h8l-4 5z" fill="#1B1B18" />
          <path
            d="M30 64l-16-3M30 70l-15 4M70 64l16-3M70 70l15 4"
            stroke="#1B1B18"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )
    case 6:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#d9f0c8" />
          <circle cx="50" cy="55" r="28" fill="#d9a566" />
          <ellipse
            cx="22"
            cy="48"
            rx="10"
            ry="22"
            fill="#7a4b2a"
            transform="rotate(18 22 48)"
          />
          <ellipse
            cx="78"
            cy="48"
            rx="10"
            ry="22"
            fill="#7a4b2a"
            transform="rotate(-18 78 48)"
          />
          <ellipse cx="50" cy="68" rx="15" ry="12" fill="#f6e4c8" />
          <circle cx="40" cy="50" r="4" fill="#1B1B18" />
          <circle cx="60" cy="50" r="4" fill="#1B1B18" />
          <ellipse cx="50" cy="63" rx="6" ry="4" fill="#1B1B18" />
          <path d="M45 73q5 8 10 0z" fill="#e8646e" />
        </svg>
      )
    case 7:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#1F5C4A" />
          <g fill="#ffffff">
            <ellipse cx="50" cy="26" rx="12" ry="18" />
            <ellipse cx="50" cy="74" rx="12" ry="18" />
            <ellipse cx="26" cy="50" rx="18" ry="12" />
            <ellipse cx="74" cy="50" rx="18" ry="12" />
            <circle cx="33" cy="33" r="13" />
            <circle cx="67" cy="33" r="13" />
            <circle cx="33" cy="67" r="13" />
            <circle cx="67" cy="67" r="13" />
          </g>
          <circle cx="50" cy="50" r="17" fill="#ffd23f" />
          <circle cx="44" cy="47" r="2.5" fill="#1B1B18" />
          <circle cx="56" cy="47" r="2.5" fill="#1B1B18" />
          <path
            d="M44 55q6 5 12 0"
            fill="none"
            stroke="#1B1B18"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      )
    case 8:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#9fd4ff" />
          <path
            d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M80 20L70 30M30 70L20 80"
            stroke="#ff9a1f"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="50" cy="50" r="23" fill="#ffd23f" />
          <circle cx="42" cy="46" r="3.5" fill="#1B1B18" />
          <circle cx="58" cy="46" r="3.5" fill="#1B1B18" />
          <path
            d="M40 56q10 10 20 0"
            fill="none"
            stroke="#1B1B18"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )
    case 9:
      return (
        <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="50" fill="#f3d9f5" />
          <rect x="24" y="18" width="52" height="66" rx="7" fill="#1F5C4A" />
          <rect x="32" y="18" width="4" height="66" fill="#ffd23f" />
          <circle cx="47" cy="46" r="7" fill="#ffffff" />
          <circle cx="65" cy="46" r="7" fill="#ffffff" />
          <circle cx="48" cy="47" r="3.5" fill="#1B1B18" />
          <circle cx="64" cy="47" r="3.5" fill="#1B1B18" />
          <path
            d="M48 63q8 7 16 0"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1B1B18"
          strokeWidth="1.8"
          strokeLinecap="round"
          className={className}
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4.5 4.5-6 8-6s6.5 1.5 8 6" />
        </svg>
      )
  }
}
