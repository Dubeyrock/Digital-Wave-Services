const socialPlatforms = [
  {
    name: "LinkedIn",
    icon: <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.554V9h3.565v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />,
  },
  {
    name: "Instagram",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.25" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.7" r="1.15" />
      </>
    ),
  },
  {
    name: "X",
    icon: <path d="M18.9 2h3.3l-7.2 8.2L23.5 22h-6.4l-5-7.3L5.7 22H2.4l7.7-8.8L1.9 2h6.6l4.6 6.7L18.9 2Zm-1.2 18h1.8L7.8 3.9H5.9L17.7 20Z" />,
  },
  {
    name: "YouTube",
    icon: <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.6 15.6V8.4L16 12l-6.4 3.6Z" />,
  },
  {
    name: "Pinterest",
    icon: (
      <>
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <text x="7.5" y="18.2" fontFamily="Georgia, serif" fontSize="17" fontStyle="italic" fontWeight="bold" fill="currentColor">P</text>
      </>
    ),
  },
];

export function SocialIcons() {
  return (
    <div className="social-icons" role="group" aria-label="Social media platforms">
      {socialPlatforms.map(({ name, icon }) => (
        <span className={`social-icon social-icon-${name.toLowerCase()}`} key={name} role="img" aria-label={name} title={name}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
        </span>
      ))}
    </div>
  );
}
