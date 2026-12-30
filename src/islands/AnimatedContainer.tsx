import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useInView } from 'react-intersection-observer';

interface Props {
  children: ReactNode;
}

const AnimatedContainer = ({ children }: Props) => {
  const [ref, inView] = useInView();
  const animation = useAnimation();
  const reduceMotion = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: 'easeInOut' as const,
      },
    },
  };

  useEffect(() => {
    if (reduceMotion) {
      animation.set('visible');
      return;
    }
    if (inView) {
      animation.start('visible');
    } else {
      animation.start('hidden');
    }
  }, [animation, inView, reduceMotion]);

  return (
    <motion.div
      className="font-intertight text-lg leading-[26.1px] mx-auto my-6"
      ref={ref}
      variants={containerVariants}
      initial={reduceMotion ? false : 'hidden'}
      animate={animation}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedContainer;
