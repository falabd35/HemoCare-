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
    {/* Upper leg bone */}
    <rect x="20" y="4" width="8" height="14" rx="4" fill="#D4A574" opacity="0.9"/>
    {/* Lower leg bone */}
    <rect x="20" y="30" width="8" height="14" rx="4" fill="#D4A574" opacity="0.9"/>
    {/* Swollen knee joint */}
    <ellipse cx="24" cy="24" rx="14" ry="10" fill="#F87171" opacity="0.3"/>
    <ellipse cx="24" cy="24" rx="10" ry="7" fill="#EF4444" opacity="0.25"/>
    <circle cx="24" cy="24" r="6" fill="#D4A574" opacity="0.9"/>
    {/* Swelling indicators */}
    <path d="M36 20L40 18" stroke="#F87171" strokeWidth="2" strokeLinecap="round"/>
    <path d="M37 24L41 24" stroke="#F87171" strokeWidth="2" strokeLinecap="round"/>
    <path d="M36 28L40 30" stroke="#F87171" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

export const JointPainIcon = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    {/* Bone upper */}
    <rect x="20" y="4" width="8" height="14" rx="4" fill="#D4A574" opacity="0.9"/>
    {/* Joint */}
    <circle cx="24" cy="24" r="7" fill="#D4A574" opacity="0.9"/>
    <circle cx="24" cy="24" r="4" fill="#C4956A" opacity="0.7"/>
    {/* Bone lower */}
    <rect x="20" y="30" width="8" height="14" rx="4" fill="#D4A574" opacity="0.9"/>
    {/* Pain lightning bolts */}
    <path d="M10 16L14 22L10 22L15 30" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M38 16L34 22L38 22L33 30" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    {/* Pain circles */}
    <circle cx="8" cy="24" r="2" fill="#EF4444" opacity="0.6"/>
    <circle cx="40" cy="24" r="2" fill="#EF4444" opacity="0.6"/>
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
