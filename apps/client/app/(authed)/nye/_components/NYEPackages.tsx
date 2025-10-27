type Package = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  image: string;
  label: string;
  link: string;
};

const example_data: Array<Package> = Array.from({ length: 20 }, (_, i) => ({
  id: `pkg${i + 1}`,
  title: `Luxury Yacht ${i + 1}`,
  subtitle: `Up to ${10 + i * 2} guests • 6 hours`,
  description: `Experience an unforgettable New Year's Eve on Sydney Harbour aboard Luxury Yacht ${i + 1}. Enjoy gourmet catering, premium drinks, and front-row seats to the fireworks.`,
  price: 15000 + i * 1200,
  image: `https://sbhstorage.blob.core.windows.net/dev-test-storage/media/0_seaduced_768x411_ffae97c343.jpeg`,
  label: i % 2 === 0 ? "Most Popular" : "Limited",
  link: `/nye/packages/pkg${i + 1}`,
}));

export default function NYEPackages({ data = example_data }: { data?: Array<Package> }) {
  return (
    <div className="flex flex-col gap-7 md:gap-12 w-full px-6 md:px-16">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 w-full  pb-7 md:pb-15  border-b border-gray-200">
        {/* Example: Render packages here */}
        {data.map((pkg: Package) => (
          <div
            key={pkg.id}
            className="bg-white rounded-lg shadow p-0 flex flex-col items-stretch overflow-hidden relative group transition hover:shadow-lg hover:transform hover:scale-105"
          >
            {/* Image with "SOLD OUT" ribbon if label is "SOLD OUT" */}
            <div className="relative w-full h-48">
              <img
                src={pkg.image}
                alt={pkg.title}
                className="w-full h-full object-cover"
                draggable={false}
              />
              {pkg.label?.toLowerCase() === "sold out" && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
                  <span
                    className="bg-[#ff5a5f] text-white text-lg font-bold px-8 py-2 rounded rotate-12 shadow-lg tracking-wide"
                    style={{
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      letterSpacing: "0.05em",
                    }}
                  >
                    SOLD OUT
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-col flex-1 px-6 py-5">
              <h3 className="text-[var(--color-red)] font-bold text-lg md:text-xl lg:text-2xl xl:text-3xl truncate">
                {pkg.title}
              </h3>
              <h4 className="text-base text-gray-500 mb-2 truncate">{pkg.subtitle}</h4>
              <p className="text-gray-700 text-sm mb-4 space-y-1">
                {/* Example bullet points, you may want to parse pkg.description into bullets */}
                {pkg.description}
              </p>
              <div className="flex items-end justify-between mt-auto">
                <a
                  href={pkg.link}
                  className="inline-block px-6 py-3 bg-[#ff5a5f] text-white text-base font-semibold rounded transition hover:bg-[#e14c50] shadow"
                  style={{ letterSpacing: "0.01em" }}
                >
                  VIEW PACKAGE &amp; BOOK
                </a>
                <div className="text-[#ff5a5f] text-2xl font-light ml-3 mb-1">
                  ${pkg.price.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
