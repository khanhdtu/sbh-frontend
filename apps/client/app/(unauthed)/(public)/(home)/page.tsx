import { BrandsWeWorkWith } from "@client/app/components/brands-we-work-with";
import { CreateYourOwnCustomVoyage } from "@client/app/components/create-your-own-custom-voyage";

import BoatPage from "./_components/BoatPage";
import { BoatHireInSydney } from "./_components/boat-hire-in-sydney";
import { HeroBanner } from "./_components/hero-banner";
import { RecentBlogsHome } from "./_components/recent-blogs-home";
import { WelcomeToSydneyBoatHire } from "./_components/welcome-to-sydnet-boat-hire";
import { WhyOurCustomersLoveUs } from "./_components/why-customers-love-us";

export default function HomePage() {
  return (
    <div id="home" className="bg-off-white">
      <HeroBanner />
      <WelcomeToSydneyBoatHire />
      <BoatPage />
      <CreateYourOwnCustomVoyage />
      <BrandsWeWorkWith />
      <RecentBlogsHome />
      <WhyOurCustomersLoveUs />
      <BoatHireInSydney />
    </div>
  );
}
