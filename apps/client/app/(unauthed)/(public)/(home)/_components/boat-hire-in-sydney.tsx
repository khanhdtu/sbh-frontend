import { Button } from "@workspace/ui/components/button";
import { TypographySpanRed } from "@workspace/ui/components/typography";
import Image from "next/image";
import Link from "next/link";

export function BoatHireInSydney() {
  return (
    <section className="mt-16 lg:mt-32 mb-20 lg:mb-40">
      <div className="flex flex-col items-center lg:px-16">
        <div className="relative max-w-[100rem] bg-[url('/image/home-cover.png')] p-4 text-white md:px-12 lg:rounded-t-2xl lg:px-16">
          <h3 className="mt-9 text-3xl font-medium lg:mt-10 lg:text-6xl">Boat Hire in Sydney</h3>
          <p className="pb-12 pt-7 text-sm leading-7 lg:text-base xl:w-3/4">
            As a well-established boating hire business that is located in the heart of Sydney.
            Operating since 2010, Sydney Boat Hire is known to be one of Sydney’s leading boat
            rental businesses that specialize in luxury boat hire charters and Private Events on
            Sydney Harbour. While we have over 150 charter boats to choose from, We are not only an
            agent, but we also own some of our own vessels such as Aquarius, Susurrar and Platypus 2
          </p>
        </div>
        <div className="grid max-w-[100rem] gap-y-10 bg-white px-4 py-12 md:grid-cols-2 md:gap-x-12 md:px-12 lg:gap-x-28 lg:px-16 lg:py-16 lg:rounded-b-2xl">
          <BoatHireContent
            title="Leading Self-Drive Hire Industry"
            content={
              <>
                Based in the inner-west of Sydney, we have a pure obsession with the beautiful
                <TypographySpanRed> Sydney Harbour</TypographySpanRed> and our vision is to share
                our majestic harbour with the world! Whether you are traveling from overseas on a
                holiday or are a local Sydney-sider, our friendly staff are sure to provide you with
                the best experience that any Sydney Harbour boat agency has to offer.
              </>
            }
          />
          <BoatHireContent
            title="Family-Friendly Options"
            content={
              <>
                The self-drive boat hire Sydney packages that we own are perfect for families and
                small friend groups having a day out on the beautiful Sydney Harbour. The
                <TypographySpanRed> party pontoon </TypographySpanRed>
                boats do not require a license, and you only need to be over 21 years of age to
                drive it yourself. They are also equipped with non-slip flooring, making them the
                perfect option for families with small children. If you have a license and want
                something a bit faster, you can hire out one of our self-drive vessels, Cruiseabout
                or Easyrider 539 or 509. All of our packages also allow dogs to come on board, so
                they really are a perfect option for the whole family.
              </>
            }
          />
          <BoatHireContent
            title="Expanding Fleet and Services"
            content={
              <>
                In the early stages of Sydney Boat Hire, we were Leading the self-drive hire
                industry since 2010, Sydney Boat Hire previously owned a spectacular range of
                self-drive vessels for hire for any occasion on the wonderful Sydney Harbour perfect
                for Australia Day, Easter, and Holiday seasons. Whether you wished to enjoy Sydney
                Harbour&#39;s stunning scenery, experience the world&#39;s greatest firework show
                for <TypographySpanRed>New Year&#39;s Eve</TypographySpanRed>, or simply want to
                gain some boating experience on the Harbour, the experienced staff at Sydney Boat
                Hire made it possible. Our previous fleet of self-drive hire range was made up of
                both license required and no license required vessels, so anyone can be the captain!
                Regardless of your experience with boating, our team always made sure that you are
                100% comfortable behind the wheel. We will gave a full rundown of the boat that you
                have hired, including the features that it offers, and the safety procedures on
                board. Another great perk of hiring a boat with Sydney Boat Hire is that we make
                sure that the tank is full before you board at no extra cost to you.
              </>
            }
          />
          <BoatHireContent
            title="Diverse Charter Boat Selection"
            content={
              <>
                We handpick all of our charter boats so that you can choose from only the best of
                the best. Whether you are interested in having a laid back and casual summers day on
                a catamaran, or a luxurious formal event on luxurious
                <TypographySpanRed> large event boat</TypographySpanRed>, we guarantee that we have
                the right charter for you. Our range includes over 90 vessels such as;
                <TypographySpanRed> sailing yachts</TypographySpanRed>,
                <TypographySpanRed> catamarans</TypographySpanRed>,
                <TypographySpanRed> cruisers</TypographySpanRed>,
                <TypographySpanRed> motor yachts</TypographySpanRed>,
                <TypographySpanRed> super yachts</TypographySpanRed>, and large event boats. Our
                private boat hire with the smallest capacity is an intimate sailing yacht, Cutting
                Loose, and our boat with the largest capacity is Starship Sydney that holds close to
                1000 guests. Our range has a variety of features on board that is sure to keep you
                and your guests entertained. Perfect features for summer include; kayaks, hot tubs,
                showers, and sunbeds. If you are looking to entertain, many of our boats come with
                surround sound, a bar, dancefloor, and{" "}
                <Button variant="ghost" className="text-red max-h-4 px-0 py-0 underline" asChild>
                  <Link href="/">more</Link>
                </Button>
                !
              </>
            }
          />
          <BoatHireContent
            title="Expansion into Private Boats"
            content={
              <>
                Since then, Sydney Boat Hire has revolved into something bigger and better! We
                expanded our fleet to private charter boats that range up to 200ft! Considering
                booking a charter boat hire on Sydney Harbour? Call the office line on 02 8765 1222
                and speak to one of our charter consultants to put together a perfectly tailored
                package for you complete with crew, drinks, catering, food and everything you need.
                Our boat hire Sydney prices are in our booking system, all you need to do it tell us
                your occasion, the number of guests that will be on board, which catering and
                beverage option you are interested in, and we will find you the perfect charter to
                suit your needs. Once you are happy and have made your decision, our team will
                forward you the invoice and booking agreement form so that we can confirm your
                booking with a 50% deposit.
              </>
            }
          />
          <BoatHireContent
            title="Recognition and Awards"
            content={
              <>
                Regardless of whether you would like to chartering your own luxury yacht, or being
                the captain for the day on a self-drive hire, our guarantee is that you will have a
                memorable experience from booking with us for your private corporate events,
                weddings, birthdays and celebrations.
                <br />
                Celebrate your special occasion in style with our luxurious
                <TypographySpanRed> yacht hire in Sydney</TypographySpanRed>, offering unparalleled
                views and unforgettable experiences on the stunning Sydney Harbour.
              </>
            }
          />
          <Image
            src="/image/home-boat-in-sydney.png"
            width={539}
            height={639}
            alt="Sydney Boat Hire"
            className="h-full w-full object-cover rounded-lg"
          />

          <BoatHireContent
            title="Community Engagement and Social Responsibility"
            content={
              <>
                In 2017, 2018, 2019, 2020, 2021 and 2021, Sydney Boat Hire was awarded the
                &#39;Travel & Hospitality Award Winner&#39; for our excellence in services. Our
                <TypographySpanRed> 5-star excellence in TripAdvisor </TypographySpanRed>
                also shows our determination towards satisfactory customer service and a great array
                of boating services for what ever boat you want to hire such as yacht, luxury
                catamaran, and sailing boats that we have to offer.
                <br />
                Not only do we care about our customers, but we also care about our community. We
                are always looking to give back in any way possible. For Father&#39;s Day 2019, we
                partnered with TODAY on Channel 9 to give a Sydney dad who had been battling cancer
                a memorable experience on the superyacht, Prometheus. We were so honoured to get to
                give him and his whole family such a memorable experience onboard.
                <br />
                During Spring of 2019, we partnered with the Australian registered charity Pound
                Paws to launch our campaign All Paws On Deck. For every dog brought onboard, we
                would donate $20 to Pound Paws. As a team of avid animal lovers, this partnership
                was a great fit for us.
                <br />
                We are also passionate about ensuring that Sydney Harbour stays just as beautiful
                for future generations. Over the course of the year, we have done numerous harbour
                cruise clean-ups at the Five Dock Bay boat ramp. During these clean-ups, we invite
                the local community to come down and help out. For updates on these events, be sure
                to check our Facebook page.
              </>
            }
          />
        </div>
      </div>
    </section>
  );
}

function BoatHireContent({ title, content }: { title: string; content: React.ReactNode }) {
  return (
    <div>
      <h5 className="text-red text-[1.125rem] font-light italic lg:text-3xl">{title}</h5>
      <div className="text-neutral-gray mt-5 text-xs leading-7 lg:text-sm">{content}</div>
    </div>
  );
}
