import type { ReactNode } from 'react';
import { TickIcon } from './icons';

interface Props {
  to: string;
  activeTo?: string;
  children: ReactNode;
  classname?: string;
  pathname: string;
  onClick?: () => void;
}

const NavLink = ({ to, activeTo, children, classname = '', pathname, onClick }: Props) => {
  const activePath = activeTo ?? to;
  const active = pathname === activePath || pathname.includes(activePath);
  return (
    <a
      href={to}
      onClick={onClick}
      className={`${
        active
          ? 'bg-tintblue3 font-medium py-[16px] px-[20px] -mx-4 border rounded-[50px] flex items-center justify-between gap-2'
          : 'bg-none font-normal'
      } ${classname}`}
    >
      {children}
      {active && <TickIcon />}
    </a>
  );
};

export default NavLink;
