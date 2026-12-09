import React from "react";

interface VillaBrandEmblemProps {
  className?: string;
}

/**
 * Architectural gold villa roofline emblem used in the header and footer.
 */
export function VillaBrandEmblem({ className = "h-10 w-10" }: VillaBrandEmblemProps) {
  return (
    <svg
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Decorative upper eaves & gable lines */}
      <path
        d="M8 26L32 7L56 26"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 24L32 10.5L49 24"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.85"
      />
      {/* Side wing roof */}
      <path
        d="M42 15V10H47V19"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Outer walls & base plinth */}
      <path
        d="M16 25V41H48V25"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 41H54"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Four-pane luxury window */}
      <rect
        x="26.5"
        y="24"
        width="11"
        height="11"
        rx="1.2"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="1.8"
      />
      <path
        d="M32 24V35M26.5 29.5H37.5"
        stroke="url(#adityaGoldGrad)"
        strokeWidth="1.4"
      />
      <defs>
        <linearGradient
          id="adityaGoldGrad"
          x1="8"
          y1="7"
          x2="56"
          y2="41"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F0D59B" />
          <stop offset="0.5" stopColor="#D6AA5D" />
          <stop offset="1" stopColor="#B8873B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
