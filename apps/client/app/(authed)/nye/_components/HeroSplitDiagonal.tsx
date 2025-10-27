import "../styles.css";

export default function HeroSplitDiagonal() {
  return (
    <section className="relative w-full flex min-h-[320px] md:min-h-[380px]">
      {/* Ribbon background with polygon shape */}
      <div
        className="absolute left-0 top-0 h-full w-full md:w-2/3 z-10 clip-path-polygon"
        style={{}}
      >
        <div className="relative h-full flex flex-col justify-center px-6 py-10 md:px-16 md:py-20 text-white">
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-3">New Year&apos;s Eve</h1>
          <h2 className="text-lg md:text-2xl font-semibold mb-5">
            Private Boat Hire Packages for 2025/26
          </h2>
          <p className="text-sm md:text-base leading-relaxed mb-6 max-w-lg opacity-90">
            Ring in the New Year in true luxury with a private Sydney Harbour cruise. Enjoy
            unparalleled views of the iconic fireworks display, indulge in delicious food and
            drinks, and create a truly unforgettable experience with your closest loved ones.
          </p>
          <p className="text-xs underline cursor-pointer hover:opacity-80 transition">
            View all options NYE packages below.
          </p>
        </div>
      </div>
      {/* Background image, top-right, aspect-video, only on md+ screens */}
      <div className="absolute right-0 top-0 h-full w-1/2 hidden md:block z-0">
        <div className="relative h-full w-full" style={{ aspectRatio: "16/9", maxHeight: 380 }}>
          <img
            src="/image/sydney.webp"
            alt="Sydney New Year Fireworks"
            className="object-cover w-full h-full rounded-none"
            style={{ maxHeight: 380, maxWidth: "100%" }}
            draggable={false}
          />
        </div>
      </div>
    </section>
  );
}
