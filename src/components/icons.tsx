import type { ReactElement } from 'react';

export const ArrowRight = (): ReactElement => (
  <svg
    width="8"
    height="14"
    viewBox="0 0 8 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1 13L7 7L1 1"
      stroke="#344DAB"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ArrowDown = (): ReactElement => (
  <svg
    width="14"
    height="8"
    viewBox="0 0 14 8"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M1 1L7 7L13 1"
      stroke="#344DAB"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const GoBackArrow = (): ReactElement => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M13.6654 6.16671H3.5237L8.18203 1.50837L6.9987 0.333374L0.332031 7.00004L6.9987 13.6667L8.1737 12.4917L3.5237 7.83337H13.6654V6.16671Z"
      fill="#4E4E4E"
    />
  </svg>
);

export const MenuIcon = (): ReactElement => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3 8V6H21V8H3ZM3 13H21V11H3V13ZM3 18H21V16H3V18Z"
      fill="#4E4E4E"
    />
  </svg>
);

export const CloseIcon = (): ReactElement => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M14 1.41L12.59 0L7 5.59L1.41 0L0 1.41L5.59 7L0 12.59L1.41 14L7 8.41L12.59 14L14 12.59L8.41 7L14 1.41Z"
      fill="#4E4E4E"
    />
  </svg>
);

export const StarIcon = (): ReactElement => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    fill="#344DAB"
    viewBox="0 0 256 256"
  >
    <path d="M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z"></path>
  </svg>
);

interface SocialIconProps {
  isHovered?: boolean;
}

export const EmailSvg = ({ isHovered = false }: SocialIconProps): ReactElement => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5.33366 5.3335H26.667C28.1337 5.3335 29.3337 6.5335 29.3337 8.00016V24.0002C29.3337 25.4668 28.1337 26.6668 26.667 26.6668H5.33366C3.86699 26.6668 2.66699 25.4668 2.66699 24.0002V8.00016C2.66699 6.5335 3.86699 5.3335 5.33366 5.3335Z"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M29.3337 8L16.0003 17.3333L2.66699 8"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LinkedinSvg = ({ isHovered = false }: SocialIconProps): ReactElement => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8.00033 12H2.66699V28H8.00033V12Z"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21.333 10.6665C23.4547 10.6665 25.4896 11.5094 26.9899 13.0096C28.4902 14.5099 29.333 16.5448 29.333 18.6665V27.9998H23.9997V18.6665C23.9997 17.9593 23.7187 17.281 23.2186 16.7809C22.7185 16.2808 22.0403 15.9998 21.333 15.9998C20.6258 15.9998 19.9475 16.2808 19.4474 16.7809C18.9473 17.281 18.6663 17.9593 18.6663 18.6665V27.9998H13.333V18.6665C13.333 16.5448 14.1759 14.5099 15.6762 13.0096C17.1764 11.5094 19.2113 10.6665 21.333 10.6665V10.6665Z"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.33366 7.99984C6.80642 7.99984 8.00033 6.80593 8.00033 5.33317C8.00033 3.86041 6.80642 2.6665 5.33366 2.6665C3.8609 2.6665 2.66699 3.86041 2.66699 5.33317C2.66699 6.80593 3.8609 7.99984 5.33366 7.99984Z"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const TwitterSvg = ({ isHovered = false }: SocialIconProps): ReactElement => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M30.6663 4.00022C29.3895 4.90086 27.9758 5.5897 26.4797 6.04022C25.6767 5.1169 24.6095 4.46248 23.4224 4.16546C22.2353 3.86844 20.9857 3.94315 19.8424 4.3795C18.6992 4.81584 17.7176 5.59276 17.0303 6.60518C16.343 7.6176 15.9833 8.81667 15.9997 10.0402V11.3736C13.6565 11.4343 11.3347 10.9146 9.24102 9.86082C7.14733 8.807 5.34676 7.25174 3.99967 5.33356C3.99967 5.33356 -1.33366 17.3336 10.6663 22.6669C7.92038 24.5308 4.64922 25.4655 1.33301 25.3336C13.333 32.0002 27.9997 25.3336 27.9997 10.0002C27.9984 9.62883 27.9627 9.25835 27.893 8.89356C29.2538 7.55155 30.2141 5.85717 30.6663 4.00022V4.00022Z"
      stroke={isHovered ? '#FFFFFF' : '#4E4E4E'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const TickIcon = (): ReactElement => (
  <svg
    width="18"
    height="14"
    viewBox="0 0 18 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6.00016 11.1701L1.83016 7.00009L0.410156 8.41009L6.00016 14.0001L18.0002 2.00009L16.5902 0.590088L6.00016 11.1701Z"
      fill="#1A1B1D"
    />
  </svg>
);

export const BulletIcon = (): ReactElement => (
  <svg
    width="8"
    height="8"
    viewBox="0 0 8 8"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="4" cy="4" r="4" fill="#2B2B2D" />
  </svg>
);
