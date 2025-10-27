import React from "react";

// Helper function to check if URL is a video
const isVideo = (url: string): boolean => {
  const videoExtensions = [".mp4", ".webm", ".ogg", ".mov", ".avi", ".mkv"];
  return videoExtensions.some((ext) => url.toLowerCase().includes(ext));
};

export const Thumb = (props: {
  selected: boolean;
  imgSrc: string;
  index: number;
  onClick: () => void;
}) => {
  const { selected, imgSrc, index, onClick } = props;

  return (
    <div className={"embla-thumbs__slide".concat(selected ? " is-selected" : "")}>
      <button onClick={onClick} className="embla-thumbs__slide__button" type="button">
        <div className="embla-thumbs__slide__number">
          <span>{index + 1}</span>
        </div>
        {isVideo(imgSrc) ? (
          <video className="embla-thumbs__slide__img" muted loop playsInline>
            <source src={imgSrc} type={`video/${imgSrc.split(".").pop()}`} />
          </video>
        ) : (
          <img className="embla-thumbs__slide__img" src={imgSrc} alt="Your alt text" />
        )}
      </button>
    </div>
  );
};
