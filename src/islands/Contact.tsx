import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import Button from '../components/Button';
import { CloseIcon, EmailSvg, LinkedinSvg, TwitterSvg } from '../components/icons';

interface Props {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Contact = ({ isOpen, setIsOpen }: Props) => {
  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 h-screen bg-black bg-opacity-60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              onPointerDownOutside={(e) => e.preventDefault()}
              onInteractOutside={(e) => e.preventDefault()}
            >
              <motion.div
                className="fixed inset-0 z-50 flex justify-center items-center pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="bg-greywhite100 relative py-8 px-5 rounded-[20px] pointer-events-auto">
                  <div className="border-b border-b-greyblack700">
                    <Dialog.Title className="font-grotesque text-xl mb-1">
                      Contact Isaac
                    </Dialog.Title>
                    <Dialog.Description className="text-sm mb-2">
                      Digital Product (UX) Designer
                    </Dialog.Description>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-5">
                    <Button
                      text="Email"
                      svgComponents={EmailSvg}
                      externalLink="mailto:dareytemy@gmail.com"
                    />
                    <Button
                      text="Linkedin"
                      svgComponents={LinkedinSvg}
                      externalLink="https://www.linkedin.com/in/isaac-akinyemi"
                    />
                    <Button
                      text="Twitter"
                      svgComponents={TwitterSvg}
                      externalLink="https://twitter.com/dareytemy"
                    />
                  </div>
                  <Dialog.Close asChild>
                    <button
                      className="absolute top-0 right-0 m-4"
                      aria-label="Close"
                    >
                      <CloseIcon />
                    </button>
                  </Dialog.Close>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};

export default Contact;
