import * as Dialog from '@radix-ui/react-dialog';
import { CloseIcon } from '../components/icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  videoSrc: string;
  title: string;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

const VideoModal = ({
  isOpen,
  onClose,
  videoSrc,
  title,
  loading,
  setLoading,
}: Props) => {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center" />
        <Dialog.Content
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="bg-greywhite100 rounded-2xl p-5 max-w-lg h-[50vh] w-full pointer-events-auto">
            <div className="flex justify-between items-center mb-4 border-b-[0.5px] border-greyblack600">
              <Dialog.Title className="text-lg font-grotesque mb-2">
                {title}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button onClick={onClose} className="mb-2" aria-label="Close">
                  <CloseIcon />
                </button>
              </Dialog.Close>
            </div>
            <div className="relative w-full h-[38vh] rounded-xl overflow-hidden">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-greyblack600 bg-opacity-70 z-10">
                  <div className="w-10 h-10 border-4 border-primaryblue border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <iframe
                src={videoSrc}
                title={title}
                width="100%"
                height="100%"
                onLoad={() => setLoading(false)}
                allow="autoplay"
              />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default VideoModal;
