import background1 from "@client/public/image/background-1.png";
import background2 from "@client/public/image/background-2.png";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import Image from "next/image";
import { Suspense } from "react";

import { RegisterForm } from "./form";

export default function LoginPage() {
  return (
    <div className="relative flex flex-col lg:flex-row">
      <div className="relative hidden h-screen bg-bottom lg:flex">
        <div
          className="relative bg-bottom"
          style={{
            backgroundImage: `url('${background1.src}')`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="relative flex w-full flex-col p-20">
            <div className="text-white">
              <div className="mb-4 flex w-fit gap-3 font-light text-2xl">
                <h2>Create your own</h2>
                <h2 className="font-bold italic">voyage</h2>
                <h2>with</h2>
              </div>

              <h1 className="mb-8 w-fit font-staatliches text-6xl uppercase tracking-tighter">
                Sydney Boat
              </h1>

              <div className="flex gap-8">
                <h1 className="mb-8 w-fit font-staatliches text-6xl tracking-tighter">Hire</h1>
                <p className="w-fit max-w-md font-extralight text-lg">
                  On your own Sydney Harbour Boat Hire, experience the Australian local life. Rent a
                  boat and explore Sydney Harbour&apos;s secluded beaches and fishing spots.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden w-full bg-bottom md:flex lg:hidden">
        <div
          className="relative h-full w-full"
          style={{
            backgroundImage: `url('${background2.src}')`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="relative flex w-full flex-col pt-16 pb-60 pl-24">
            <div className="text-white">
              <div className="mb-4 flex w-fit gap-3 font-light text-2xl">
                <h2>Create your own</h2>
                <h2 className="font-bold italic">voyage</h2>
                <h2>with</h2>
              </div>

              <h1 className="mb-8 w-fit font-staatliches text-6xl uppercase tracking-tighter">
                Sydney Boat Hire
              </h1>

              <div className="flex gap-8">
                <p className="w-fit max-w-md">
                  On your own Sydney Harbour Boat Hire, experience the Australian local life. Rent a
                  boat and explore Sydney Harbour&apos;s secluded beaches and fishing spots.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side with login form */}
      <div className="z-10 flex w-full flex-1 items-center justify-center bg-white lg:max-h-screen lg:w-1/2">
        <div className="flex h-full w-full max-w-[600px] flex-col">
          <div className="mt-0 flex items-center justify-center px-8 md:mt-20 md:justify-normal lg:mt-0">
            <Image
              src="/logo/logo-with-sub.png"
              alt="Sydney Boat Hire Logo"
              width={150}
              height={57}
              priority
            />
          </div>
          <Card className="overflow-auto border-none">
            <CardHeader>
              <CardTitle className="font-medium text-3xl text-black">Create new account</CardTitle>
              <div className="mt-6 flex justify-center text-base text-muted-foreground md:justify-normal">
                <div className="hidden md:block">Already have an account?</div>
                <a
                  href="/login"
                  className="ml-2 text-center font-semibold text-button-red text-primary hover:underline"
                >
                  Login now
                </a>
              </div>
            </CardHeader>
            <CardContent>
              <Suspense>
                <RegisterForm />
              </Suspense>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
