export default function BrandLogo({
  className = '',
  accentClassName = 'text-[#FFE08A]',
}) {
  return (
    <span className={`font-display font-extrabold ${className}`}>
      <svg
        aria-hidden="true"
        width="1.3em"
        height="1.3em"
        viewBox="0 0 32 32"
        className="mr-[0.3em] inline-block align-[-0.3em]"
      >
        <rect width="32" height="32" rx="8" fill="#F5A623" />
        <path d="M7 7h18v14H15l-6 5v-5H7z" fill="#1B1B18" />
        <path
          d="M11 12h10M11 16h6"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      Sagot<span className={accentClassName}>Kita</span>
    </span>
  )
}
