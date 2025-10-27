import useEmblaCarousel from "embla-carousel-react";
import React, { useCallback, useEffect, useState } from "react";

import { Thumb } from "./EmblaCarouselThumbsButton";

interface EmblaCarouselProps {
  url: string[];
}

// Helper function to check if URL is a video
const isVideo = (url: string): boolean => {
  const videoExtensions = [".mp4", ".webm", ".ogg", ".mov", ".avi", ".mkv"];
  return videoExtensions.some((ext) => url.toLowerCase().includes(ext));
};

const EmblaCarousel: React.FC<EmblaCarouselProps> = (props) => {
  const { url } = props;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel({
    loop: true,
  });
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: "keepSnaps",
    dragFree: true,
  });

  const onThumbClick = useCallback(
    (index: number) => {
      if (!emblaMainApi) return;
      emblaMainApi.scrollTo(index);
    },
    [emblaMainApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    setSelectedIndex(emblaMainApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap());
  }, [emblaMainApi, emblaThumbsApi]);

  useEffect(() => {
    if (!emblaMainApi) return;
    onSelect();
    emblaMainApi.on("select", onSelect);
    emblaMainApi.on("reInit", onSelect);
  }, [emblaMainApi, onSelect]);

  return (
    <>
      <div className="embla">
        <div className="embla__viewport" ref={emblaMainRef}>
          <div className="embla__container">
            {url.map((file, idx) => (
              <div className="embla__slide" key={file}>
                <div className="embla__slide__number">
                  <span>{idx + 1}</span>
                </div>
                {isVideo(file) ? (
                  <video
                    className="embla__slide__img"
                    controls
                    autoPlay={idx === 0}
                    muted
                    loop
                    playsInline
                  >
                    <source src={file} type={`video/${file.split(".").pop()}`} />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <img className="embla__slide__img" src={file} alt={file} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="embla-thumbs">
        <div className="embla-thumbs__viewport" ref={emblaThumbsRef}>
          <div className="embla-thumbs__container">
            {url.map((file, idx) => (
              <Thumb
                onClick={() => onThumbClick(idx)}
                selected={idx === selectedIndex}
                index={idx}
                imgSrc={file}
                key={file}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default EmblaCarousel;
