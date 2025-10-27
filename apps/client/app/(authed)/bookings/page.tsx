"use client";

import { Button } from "@workspace/ui/components/button";
import { PlusIcon } from "lucide-react";
import Link from "next/link";

import PageTitle from "../_components/page/title";
import BookingFilter from "./_components/filter";
import BookingTable from "./_components/table";

export default function BookingPage() {
  return (
    <div className="ml-0 mr-0 lg:ml-5 lg:mr-5 flex h-full flex-col gap-7">
      <PageTitle title="Booking List" backable={false} />
      <div className=" flex-1 flex-col gap-4">
        <div className="flex flex-col items-center justify-between gap-2 lg:flex-row">
          <BookingFilter className="w-full lg:w-1/2" />
          <div className="flex w-full gap-2 lg:w-fit">
            <Link href="/bookings/create">
              <Button className="w-full">
                <PlusIcon className="h-4 w-4 text-white" />
                New Booking
              </Button>
            </Link>
          </div>
        </div>
        <BookingTable className="mt-5 flex-1 basis-0" />
      </div>
    </div>
  );
}
