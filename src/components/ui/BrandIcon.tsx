/**
 * Brand marks that lucide-react no longer ships.
 *
 * lucide-react 1.x removed every brand icon (Instagram, Facebook, Twitter,
 * ...). The Instagram glyph below is the original lucide stroke icon, kept
 * here so the rendering stays identical to the legacy dashboard.
 */

interface BrandIconProps {
  className?: string;
}

export function InstagramIcon({ className }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
