"use client";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { ArrowRightIcon, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HeroBanner() {
  const [value, setValue] = useState<number | "">("");
  const router = useRouter();

  const handleSearch = () => {
    if (typeof value === "number" && value > 0) {
      router.push(`/boat?numberOfGuest=${value}`);
    }
  };

  return (
    <section className="md:h-220 lg:h-204 h-128 relative">
      <Image
        src="/image/home-bg.png"
        alt="Sydney Boat Hire"
        width={1440}
        height={815}
        className="md:h-220 lg:h-204 h-128 absolute inset-0 w-full object-cover"
      />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-10 text-center">
        <div className="md:mt-68 mt-32 flex flex-col items-center text-base text-white md:text-2xl">
          <p>
            Create your own <strong className="italic">voyage</strong> with
          </p>
          <h1 className="font-staatliches text-4xl uppercase md:text-[6rem]">Sydney Boat Hire</h1>
        </div>
        <div className="mt-28 space-y-2 rounded-xl bg-[#F6F8FB] p-4 md:mt-52 md:flex md:space-x-4 md:space-y-0 md:p-6">
          <Input
            type="number"
            value={value}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "") {
                setValue("");
              } else if (/^\d+$/.test(val)) {
                setValue(Number(val));
              }
            }}
            className="w-full no-spinner"
            placeholder="How many?"
            start={<Users />}
          />
          <Button onClick={handleSearch} className="w-full justify-between md:flex md:w-auto">
            <span>View All Boats</span>
            <ArrowRightIcon />
          </Button>
        </div>
      </div>
    </section>
  );
}
