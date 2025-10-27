import background1 from "@client/public/image/background-1.png";
import background2 from "@client/public/image/background-2.png";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import Image from "next/image";
import { Suspense } from "react";

import { LoginForm } from "./form";

export default function LoginPage() {
  return (
    <Suspense>
      <div className="relative flex min-h-screen flex-col lg:flex-row">
        <div className="relative hidden lg:flex flex-1 bg-bottom">
          <div
            className="relative bg-bottom flex-1"
            style={{
              backgroundImage: `url('${background1.src}')`,
              backgroundSize: "cover",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="relative flex w-full flex-col pr-18 pt-8 justify-center items-center">
              <div className="flex flex-col text-white pt-12 md:pl-6">
                <div className="flex gap-3 font-light mb-6 w-fit text-3xl">
                  <span className="font-extralight w-max">Create your own</span>
                  <span className="font-bold italic">voyage</span>
                  <span className="font-extralight">with</span>
                </div>

                <h1 className="w-fit text-[96px] tracking-[0.001em] leading-[96px] uppercase font-staatliches">
                  Sydney Boat
                </h1>

                <div className="flex items-end gap-8">
                  <h1 className="flex w-fit text-[96px] lg:items-start font-staatliches tracking-[0.001em]">
                    Hire
                  </h1>
                  <p className="w-fit max-w-sm text-lg font-extralight leading-[29px]">
                    On your own Sydney Harbour Boat Hire, experience the Australian local life. Rent
                    a boat and explore Sydney Harbour&apos;s secluded beaches and fishing spots.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden md:flex lg:hidden w-full bg-bottom">
          <div
            className="relative w-full h-full"
            style={{
              backgroundImage: `url('${background2.src}')`,
              backgroundSize: "cover",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="relative flex w-full flex-col pt-16 pl-24 pb-60">
              <div className="text-white">
                <div className="flex gap-3 font-light mb-4 w-fit text-2xl">
                  <h2>Create your own</h2>
                  <h2 className="font-bold italic">voyage</h2>
                  <h2>with</h2>
                </div>

                <h1 className="mb-8 w-fit text-6xl uppercase font-staatliches tracking-tighter">
                  Sydney Boat Hire
                </h1>

                <div className="flex gap-8">
                  <p className="w-fit max-w-md">
                    On your own Sydney Harbour Boat Hire, experience the Australian local life. Rent
                    a boat and explore Sydney Harbour&apos;s secluded beaches and fishing spots.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side with login form */}
        <div className="z-10 flex flex-1 w-full items-center justify-center bg-white lg:w-1/2">
          <div className="w-full px-4 md:px-20 h-full pt-10">
            <div className="mt-0 flex justify-center items-center md:justify-normal px-8 md:mt-20 lg:mt-0">
              <Image
                src="/logo/logo-with-sub.png"
                alt="Sydney Boat Hire Logo"
                width={150}
                height={57}
                priority
              />
            </div>
            <Card className="py-20 lg:py-48 border-none">
              <CardHeader>
                <CardTitle className="text-3xl font-medium text-black">Log in</CardTitle>
              </CardHeader>
              <CardContent>
                <LoginForm />
                <div className="mt-6 flex text-base text-muted-foreground justify-center md:justify-normal">
                  <div className="hidden md:block">Don&apos;t have an account?</div>
                  <a
                    href="/register"
                    className="text-button-red font-semibold text-primary hover:underline ml-2 text-center"
                  >
                    Create an account
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Suspense>
  );
}
