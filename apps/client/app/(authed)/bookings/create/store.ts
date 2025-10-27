import type { ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
import type { Vessel } from "@workspace/schemas/vessel";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export type CreateBookingFlow = {
  createBooking: ZForm | undefined;
  vessels: Vessel[];
};

const defaultBookingFlow: CreateBookingFlow = {
  createBooking: undefined,
  vessels: [],
};

export const bookingFlowCacheAtom = atomWithStorage<CreateBookingFlow>(
  "BOOKING_CREATE_FLOW",
  defaultBookingFlow
);

// Action to fetch vessels from API
export const fetchVesselsAction = atom(null, async (get, set, api: any) => {
  try {
    const vessels = await api.vessel.list.query();
    set(bookingFlowCacheAtom, (prev) => ({
      ...prev,
      vessels: vessels.data || [],
    }));
  } catch (error) {
    console.error("Error fetching vessels:", error);
    set(bookingFlowCacheAtom, (prev) => ({
      ...prev,
      vessels: [],
    }));
  }
});
