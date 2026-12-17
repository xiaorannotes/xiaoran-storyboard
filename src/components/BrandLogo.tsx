interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * 「小染分镜」定制品牌 Logo
 * 设计语言：电影取景框 + 三联分镜格 + 闪电灵感切角，高对比炭黑 + 闪电明黄 (#FFD21E)
 */
export function BrandLogo({ size = 34, className = "" }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="小染分镜 Logo"
    >
      <defs>
        <linearGradient id="xrBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#27272A" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <linearGradient id="xrGold" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE14D" />
          <stop offset="100%" stopColor="#F5B800" />
        </linearGradient>
      </defs>

      {/* Rounded dark squircle */}
      <rect width="40" height="40" rx="11" fill="url(#xrBg)" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="rgba(255,210,30,0.28)"
        strokeWidth="1.5"
      />

      {/* Camera viewfinder corner brackets */}
      <path
        d="M9.5 14V11.5C9.5 10.3954 10.3954 9.5 11.5 9.5H14"
        stroke="#FFD21E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26 9.5H28.5C29.6046 9.5 30.5 10.3954 30.5 11.5V14"
        stroke="#FFD21E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9.5 26V28.5C9.5 29.6046 10.3954 30.5 11.5 30.5H14"
        stroke="#FFD21E"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26 30.5H28.5C29.6046 30.5 30.5 29.6046 30.5 28.5V26"
        stroke="#FFD21E"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Stylized storyboard play/lightning frame mark */}
      <path
        d="M15 13.8C15 13.1373 15.5373 12.6 16.2 12.6H21.2L19.4 18.6H24.6C25.45 18.6 25.92 19.58 25.4 20.25L18.4 28.4C17.85 29.04 16.8 28.56 16.95 27.72L18.1 21.4H15.8C15.18 21.4 14.78 20.75 15.05 20.19L15 13.8Z"
        fill="url(#xrGold)"
      />
      {/* Accent storyboard frame dot */}
      <circle cx="25.8" cy="14.2" r="2" fill="#FFFFFF" fillOpacity="0.92" />
    </svg>
  );
}
