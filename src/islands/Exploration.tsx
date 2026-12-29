import { useState } from 'react';
import VideoModal from './VideoModal';
import { workImages } from '../data/assets';

const explorationProjects = [
  {
    image: workImages.picmConsult,
    title: 'PICM Consultancy - Website',
    link: 'https://drive.google.com/file/d/1r_73EYOk-aiDXZABQmVdb3exnIxXvGvA/preview',
  },
  {
    image: workImages.ybDigitals,
    title: 'YB Digitals - Website',
    link: 'https://drive.google.com/file/d/1JjFgYO4eGGKgFHnfDww9Ry0oUMqPBmu4/preview',
  },
  {
    image: workImages.bymastics,
    title: 'Bymastics - Web App',
    link: 'https://drive.google.com/file/d/1yCX_gKRiqbgd5krdPUb-KOG2HVqTC7ZA/preview',
  },
];

const Exploration = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [loading, setLoading] = useState(true);

  const handleOpenModal = (videoSrc: string, videoTitle: string) => {
    setCurrentVideo(videoSrc);
    setCurrentTitle(videoTitle);
    setIsModalOpen(true);
    setLoading(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-2 mb-6">
        {explorationProjects.map((project, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleOpenModal(project.link, project.title)}
            className="text-left p-0 border-0 bg-transparent cursor-pointer"
          >
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>
      <VideoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        videoSrc={currentVideo}
        title={currentTitle}
        loading={loading}
        setLoading={setLoading}
      />
    </>
  );
};

export default Exploration;
