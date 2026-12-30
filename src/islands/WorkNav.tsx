import { motion } from 'framer-motion';

interface Props {
  pathname: string;
}

const tabs = [
  {
    to: '/works/casestudy',
    labelMobile: 'Case Study',
    labelDesktop: 'Case Study',
    rounded: 'rounded-tl-full rounded-bl-full',
  },
  {
    to: '/works/website',
    labelMobile: 'Website',
    labelDesktop: 'Website Design',
    rounded: '',
  },
  {
    to: '/works/exploration',
    labelMobile: 'Exploration',
    labelDesktop: 'UI Explorations',
    rounded: 'rounded-tr-full rounded-br-full',
  },
];

const WorkNav = ({ pathname }: Props) => {
  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, ease: 'easeInOut' }}
      className="text-sm text-greyblack300 flex items-center justify-center fixed top-20 mt-4 z-20 w-full lg:left-1/3 lg:w-2/3"
    >
      {tabs.map((tab) => {
        const active = isActive(tab.to);
        return (
          <a
            href={tab.to}
            key={tab.to}
            className={`border border-greyblack400 p-2 flex items-center gap-2 whitespace-nowrap ${tab.rounded} ${
              active ? 'bg-tintblue1 text-greyblack100' : ''
            }`}
          >
            {active && (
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
                ></path>
              </svg>
            )}
            <span className="lg:hidden">{tab.labelMobile}</span>
            <span className="hidden lg:inline">{tab.labelDesktop}</span>
          </a>
        );
      })}
    </motion.nav>
  );
};

export default WorkNav;
