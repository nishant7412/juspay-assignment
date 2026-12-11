export function SpriteAvatar({ avatar, size = 54, className = '' }) {
  if (avatar === 'fox') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Tail */}
        <path
          d="M14 40C6 38 4 28 11 24C14 29 17 34 20 37Z"
          fill="#EA580C"
          stroke="#9A3412"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M9 26C6 29 7 34 11 36C12 32 11 28 9 26Z" fill="#FFF7ED" />
        {/* Body */}
        <ellipse cx="30" cy="40" rx="14" ry="11" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
        <ellipse cx="33" cy="42" rx="8" ry="6" fill="#FFEDD5" />
        {/* Ears */}
        <path d="M27 17L23 6L34 13Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
        <path d="M39 14L44 5L47 16Z" fill="#EA580C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
        {/* Head */}
        <path
          d="M22 24C22 15 31 11 40 13C47 14 54 20 55 25C54 29 46 33 36 33C27 33 22 29 22 24Z"
          fill="#F97316"
          stroke="#9A3412"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Cheek & Snout */}
        <path d="M36 25C43 24 50 24 54 25C51 30 43 32 36 32C31 32 28 29 36 25Z" fill="#FFF7ED" />
        {/* Eye & Nose */}
        <circle cx="41" cy="21" r="2.6" fill="#1E293B" />
        <circle cx="41.8" cy="20.2" r="0.9" fill="#FFFFFF" />
        <circle cx="54.5" cy="24.8" r="2.6" fill="#1E293B" />
      </svg>
    );
  }

  if (avatar === 'rocket') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Exhaust Flame */}
        <path
          d="M15 26C8 28 5 32 5 32C5 32 8 36 15 38L18 32L15 26Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M15 29C11 30.5 9 32 9 32C9 32 11 33.5 15 35Z" fill="#FEF08A" />
        {/* Fins */}
        <path d="M22 22L14 13L29 20Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 42L14 51L29 44Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
        {/* Rocket Body (pointing right = 0 deg) */}
        <path
          d="M18 22C28 19 42 20 56 32C42 44 28 45 18 42C16 36 16 28 18 22Z"
          fill="#F8FAFC"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Nose Cone */}
        <path
          d="M44 23C49 25.5 53 28.5 56 32C53 35.5 49 38.5 44 41C45.5 35 45.5 29 44 23Z"
          fill="#3B82F6"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Window */}
        <circle cx="33" cy="32" r="5.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
        <circle cx="34.5" cy="30.5" r="1.6" fill="#E0F2FE" />
      </svg>
    );
  }

  if (avatar === 'ball') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="22" fill="#10B981" stroke="#065F46" strokeWidth="2.2" />
        <path d="M20 14C27 23 27 41 20 50" stroke="#ECFDF5" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 14C37 23 37 41 44 50" stroke="#ECFDF5" strokeWidth="3" strokeLinecap="round" />
        <path d="M11 32H53" stroke="#ECFDF5" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="25" cy="22" r="4" fill="#6EE7B7" opacity="0.7" />
        {/* Direction dot on right edge so rotation is visible */}
        <circle cx="48" cy="32" r="3" fill="#064E3B" />
      </svg>
    );
  }

  // Default: Cat (facing right = 0 deg)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Tail */}
      <path
        d="M17 42C9 40 8 30 13 26"
        stroke="#F97316"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Body */}
      <ellipse cx="29" cy="41" rx="13" ry="11" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
      <ellipse cx="32" cy="42" rx="7" ry="6" fill="#FFEDD5" />
      {/* Ears */}
      <path d="M25 18L22 7L33 14Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
      <path d="M38 14L44 7L46 18Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="36" cy="24" r="13" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
      {/* Muzzle */}
      <ellipse cx="42" cy="27" rx="6.5" ry="5" fill="#FFF7ED" />
      {/* Eyes */}
      <circle cx="37" cy="21" r="2.4" fill="#1E293B" />
      <circle cx="37.8" cy="20.2" r="0.8" fill="#FFFFFF" />
      <circle cx="44.5" cy="21.5" r="2.2" fill="#1E293B" />
      <circle cx="45.2" cy="20.8" r="0.7" fill="#FFFFFF" />
      {/* Nose & Whiskers */}
      <polygon points="43,25 46,25 44.5,27" fill="#EC4899" />
      <path d="M48 26L55 24M48 28L55 29" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
