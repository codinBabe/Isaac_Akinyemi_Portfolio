import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useEffect } from 'react';

interface Props {
  classname?: string;
  text: string;
}

const AnimatedSubTitle = ({ classname = '', text }: Props) => {
  const [ref, inView] = useInView();
  const animation = useAnimation();
  const reduceMotion = useReducedMotion();

  const titleVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.8,
        type: 'spring' as const,
        stiffness: 50,
        damping: 10,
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
    <motion.h3
      className={classname}
      ref={ref}
      variants={titleVariants}
      initial={reduceMotion ? false : 'hidden'}
      animate={animation}
    >
      {text}
    </motion.h3>
  );
};

export default AnimatedSubTitle;
