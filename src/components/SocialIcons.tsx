import React from 'react';

interface IconProps {
  className?: string;
}

/** Official WhatsApp brand vector icon */
export const WhatsAppIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.031 2C6.506 2 2.01 6.494 2.008 12.018c0 1.764.461 3.485 1.337 5.002L2 22l5.107-1.339a9.97 9.97 0 0 0 4.92 1.298h.004c5.523 0 10.019-4.494 10.021-10.018A9.96 9.96 0 0 0 19.124 4.93 9.95 9.95 0 0 0 12.031 2zm0 18.273h-.003a8.31 8.31 0 0 1-4.234-1.158l-.304-.18-3.03.795.809-2.954-.198-.315a8.29 8.29 0 0 1-1.275-4.442c.002-4.588 3.736-8.321 8.327-8.321a8.28 8.28 0 0 1 5.887 2.441 8.27 8.27 0 0 1 2.435 5.884c-.002 4.588-3.736 8.32-8.414 8.25zm4.565-6.235c-.25-.125-1.481-.731-1.71-.815-.229-.083-.396-.125-.563.125-.167.25-.646.815-.792.982-.146.167-.292.188-.542.063-.25-.125-1.057-.39-2.013-1.242-.744-.664-1.247-1.484-1.393-1.734-.146-.25-.016-.385.11-.51.112-.112.25-.292.375-.438.125-.146.167-.25.25-.417.083-.167.042-.313-.021-.438-.063-.125-.563-1.356-.771-1.856-.203-.487-.41-.421-.563-.429l-.48-.008c-.167 0-.438.063-.667.313s-.876.855-.876 2.086.897 2.42 1.022 2.587c.125.167 1.765 2.695 4.275 3.779.597.258 1.063.412 1.426.527.6.191 1.145.164 1.576.099.481-.072 1.481-.605 1.69-1.19.208-.584.208-1.084.146-1.189-.063-.104-.229-.167-.479-.292z" />
  </svg>
);

/** Official Instagram brand vector icon */
export const InstagramIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

/** Official Facebook brand vector icon */
export const FacebookIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M13.5 21v-7.8h2.62l.39-3.04H13.5V8.22c0-.88.24-1.48 1.51-1.48h1.61V4.02A21.6 21.6 0 0 0 14.27 3.9c-2.32 0-3.91 1.42-3.91 4.02v2.24H7.74v3.04h2.62V21h3.14z" />
  </svg>
);
