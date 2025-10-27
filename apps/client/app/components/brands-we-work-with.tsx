import Image from "next/image";

export function BrandsWeWorkWith() {
  return (
    <section className="mb-10 h-164 lg:h-140 relative flex justify-center bg-[url('/image/brands-we-work-with/bg.png')] bg-cover md:h-96 md:items-center md:px-6 lg:px-8">
      {/* <Image
        src="/image/brands-we-work-with/bg.png"
        width={1440}
        height={589}
        alt="Brands We Work With"
        className="w-full object-cover absolute inset-0 h-164 md:h-90 lg:h-132"
      /> */}
      <div className="relative z-10">
        <h2 className="my-10 text-center text-sm uppercase text-white md:my-2 md:text-start lg:mt-0 lg:text-xl">
          Brands We Work With
        </h2>
        <div className="mt-7 grid h-3/4 grid-cols-2 place-items-center content-center items-center justify-center gap-x-10 gap-y-10 md:grid-cols-5 lg:mt-10 lg:grid-cols-6">
          <Image
            src="/image/brands-we-work-with/air-asia.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Air Asia"
          />
          <Image
            src="/image/brands-we-work-with/ey.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Ey"
          />
          <Image
            src="/image/brands-we-work-with/pwc.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Pwc"
          />
          <Image
            src="/image/brands-we-work-with/sony.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Sony"
          />
          <Image
            src="/image/brands-we-work-with/cgi.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Cgi"
          />
          <Image
            src="/image/brands-we-work-with/american-express.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="American Express"
          />
          <Image
            src="/image/brands-we-work-with/canva.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Canva"
          />
          <Image
            src="/image/brands-we-work-with/commonwealth-bank.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Commonwealth Bank"
          />
          <Image
            src="/image/brands-we-work-with/adobe.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Adobe"
          />
          <Image
            src="/image/brands-we-work-with/flight-centre.png"
            width={188}
            height={84.6}
            className="h-13 aspect-2/1 xl:h-22 w-28 xl:w-48"
            alt="Flight Centre"
          />
          <Image
            src="/image/brands-we-work-with/2dayfm.png"
            width={188}
            height={84.6}
            alt="2Day FM"
            className="h-13 aspect-2/1 xl:h-22 w-28 md:col-start-2 lg:col-start-auto xl:w-48"
          />
          <Image
            src="/image/brands-we-work-with/nine-network-channel.png"
            width={188}
            height={84.6}
            alt="Nine Network Channel"
            className="h-13 aspect-2/1 xl:h-22 w-28 md:col-start-4 lg:col-start-auto xl:w-48"
          />
        </div>
      </div>
    </section>
  );
}
