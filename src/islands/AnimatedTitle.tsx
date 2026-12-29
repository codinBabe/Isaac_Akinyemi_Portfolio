import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight } from '../components/icons';
import { useInView } from 'react-intersection-observer';
import { useEffect } from 'react';

interface Props {
  classname?: string;
  text: string;
  isopen: boolean;
  setIsOpen: (open: boolean) => void;
}

const AnimatedTitle = ({ classname = '', text, isopen, setIsOpen }: Props) => {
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
    <motion.div
      className={`flex items-center gap-3 my-5 ${classname}`}
      ref={ref}
      variants={titleVariants}
      initial={reduceMotion ? false : 'hidden'}
      animate={animation}
    >
      <motion.button
        className="bg-tintblue2 rounded-full w-10 h-10 flex items-center justify-center"
        onClick={() => setIsOpen(!isopen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-expanded={isopen}
      >
        {isopen ? <ArrowDown /> : <ArrowRight />}
      </motion.button>
      <h2 className="font-intertight font-medium text-lg">{text}</h2>
    </motion.div>
  );
};

export default AnimatedTitle;
