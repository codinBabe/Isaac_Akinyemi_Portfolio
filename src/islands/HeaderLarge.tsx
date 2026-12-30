import { motion, MotionConfig } from 'framer-motion';
import { useState } from 'react';
import Button from '../components/Button';
import Contact from './Contact';

interface Props {
  pathname: string;
}

const HeaderLarge = ({ pathname }: Props) => {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const isWorksPage = pathname.startsWith('/works');

  return (
    <MotionConfig reducedMotion="user">
      <header className="relative container mx-auto">
      <nav className="hidden lg:block bg-tintblue5 lg:w-2/3 fixed top-0 z-10 px-5">
        <div className="px-5 mt-7 border-b-[0.5px] border-greyblack600">
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className={`flex items-center justify-between ${
              isWorksPage ? 'mb-14' : 'mb-0'
            }`}
          >
            <div className="flex items-center space-x-20">
              <a
                href="/works/casestudy"
                className={`${
                  pathname.includes('/works') ? 'bg-primaryblue text-white' : ''
                }`}
              >
                Works
              </a>
              <a
                href="/about"
                className={`${
                  pathname === '/about' ? 'bg-primaryblue text-white' : ''
                }`}
              >
                About Isaac
              </a>
              <a
                href="/resume"
                className={`${
                  pathname === '/resume' ? 'bg-primaryblue text-white' : ''
                }`}
              >
                Resume
              </a>
            </div>
            <div className="mb-4">
              <Button
                text="Contact Isaac"
                defaultbtn={true}
                onClick={() => setIsContactOpen(true)}
              />
            </div>
          </motion.div>
        </div>
      </nav>
      {isContactOpen && (
        <Contact isOpen={isContactOpen} setIsOpen={setIsContactOpen} />
      )}
      </header>
    </MotionConfig>
  );
};

export default HeaderLarge;
