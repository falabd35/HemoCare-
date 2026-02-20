interface IconProps {
  size?: number;
  className?: string;
}

export const BleedingIcon = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    {/* Blood drop 1 */}
    <path d="M18 8C18 8 10 20 10 26C10 30.4 13.6 34 18 34C22.4 34 26 30.4 26 26C26 20 18 8 18 8Z" fill="#DC2626" opacity="0.9"/>
    <ellipse cx="15" cy="24" rx="3" ry="2" fill="#EF4444" opacity="0.5"/>
    {/* Blood drop 2 (smaller) */}
    <path d="M32 18C32 18 27 26 27 30C27 33 29.2 35 32 35C34.8 35 37 33 37 30C37 26 32 18 32 18Z" fill="#B91C1C" opacity="0.85"/>
    <ellipse cx="30.5" cy="29" rx="1.8" ry="1.2" fill="#EF4444" opacity="0.4"/>
  </svg>
);

export const SwellingIcon = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    {/* Leg outline upper */}
    <path d="M19 4C19 4 18 10 18 14C18 16 19 18 21 18" stroke="#C4956A" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    <path d="M29 4C29 4 30 10 30 14C30 16 29 18 27 18" stroke="#C4956A" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    {/* Swollen knee area - puffy shape */}
    <ellipse cx="24" cy="24" rx="13" ry="9" fill="#FCA5A5" opacity="0.35"/>
    <ellipse cx="24" cy="24" rx="10" ry="7" fill="#F87171" opacity="0.3"/>
    {/* Knee cap */}
    <ellipse cx="24" cy="23" rx="5" ry="4" fill="#D4A574" opacity="0.9"/>
    <ellipse cx="24" cy="22.5" rx="3" ry="2.5" fill="#E8C5A0" opacity="0.5"/>
    {/* Leg outline lower */}
    <path d="M21 30C19 30 18 32 18 34C18 38 19 44 19 44" stroke="#C4956A" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    <path d="M27 30C29 30 30 32 30 34C30 38 29 44 29 44" stroke="#C4956A" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
    {/* Swelling pulse rings */}
    <ellipse cx="24" cy="24" rx="16" ry="11" stroke="#F87171" strokeWidth="1" opacity="0.2" fill="none" strokeDasharray="3 3"/>
    {/* Red hotspot dots */}
    <circle cx="14" cy="22" r="1.5" fill="#EF4444" opacity="0.5"/>
    <circle cx="34" cy="22" r="1.5" fill="#EF4444" opacity="0.5"/>
    <circle cx="15" cy="26" r="1" fill="#EF4444" opacity="0.4"/>
    <circle cx="33" cy="26" r="1" fill="#EF4444" opacity="0.4"/>
  </svg>
);

export const JointPainIcon = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    {/* Upper bone with rounded ends */}
    <path d="M20 4C18 4 17 6 17 8C17 10 19 11 20 12L20 16C20 16 22 18 24 18C26 18 28 16 28 16L28 12C29 11 31 10 31 8C31 6 30 4 28 4" fill="#E8C5A0" stroke="#C4956A" strokeWidth="1.5"/>
    {/* Joint gap with cartilage */}
    <ellipse cx="24" cy="24" rx="7" ry="4" fill="#D4A574" opacity="0.8"/>
    <ellipse cx="24" cy="24" rx="4" ry="2.5" fill="#C4956A" opacity="0.6"/>
    {/* Lower bone with rounded ends */}
    <path d="M20 44C18 44 17 42 17 40C17 38 19 37 20 36L20 32C20 32 22 30 24 30C26 30 28 32 28 32L28 36C29 37 31 38 31 40C31 42 30 44 28 44" fill="#E8C5A0" stroke="#C4956A" strokeWidth="1.5"/>
    {/* Pain zigzag bolts */}
    <path d="M8 18L12 22L8 24L13 28" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M40 18L36 22L40 24L35 28" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    {/* Small pain stars */}
    <circle cx="6" cy="23" r="1.5" fill="#FBBF24" opacity="0.7"/>
    <circle cx="42" cy="23" r="1.5" fill="#FBBF24" opacity="0.7"/>
    {/* Radiating pain lines */}
    <line x1="14" y1="20" x2="12" y2="18" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    <line x1="14" y1="28" x2="12" y2="30" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    <line x1="34" y1="20" x2="36" y2="18" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    <line x1="34" y1="28" x2="36" y2="30" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
  </svg>
);
export const FallIcon = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    {/* Head */}
    <circle cx="32" cy="8" r="5" fill="currentColor" opacity="0.8"/>
    {/* Body tilted - falling */}
    <line x1="30" y1="13" x2="22" y2="26" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.8"/>
    {/* Arms flailing */}
    <line x1="28" y1="17" x2="36" y2="14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8"/>
    <line x1="26" y1="20" x2="18" y2="15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8"/>
    {/* Legs */}
    <line x1="22" y1="26" x2="16" y2="36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8"/>
    <line x1="22" y1="26" x2="28" y2="35" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8"/>
    {/* Ground */}
    <line x1="6" y1="42" x2="42" y2="42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.4"/>
    {/* Impact lines */}
    <path d="M12 38L8 42" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
    <path d="M14 40L14 44" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
    <path d="M10 40L6 40" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
  </svg>
);
