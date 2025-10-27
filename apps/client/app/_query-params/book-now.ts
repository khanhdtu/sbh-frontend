import { parseAsInteger, parseAsString, useQueryState } from "nuqs";

type BookNowParams = {
  charterTypeId: string | null;
  charterDuration: number | null;
  charterTime: string | null;
  guestAmount: number | null;
  charterDate: string | null;
};

export const useBookNowParams = () => {
  const [charterTypeId, setCharterTypeId] = useQueryState("charterTypeId", parseAsString);
  const [charterDuration, setCharterDuration] = useQueryState("charterDuration", parseAsInteger);
  const [charterTime, setCharterTime] = useQueryState("charterTime", parseAsString);
  const [guestAmount, setGuestAmount] = useQueryState("guestAmount", parseAsInteger);
  const [charterDate, setCharterDate] = useQueryState("charterDate", parseAsString);

  const bookNowParams = {
    charterTypeId,
    charterDuration,
    charterTime,
    guestAmount,
    charterDate,
  };

  const setBookNowParams = (params: BookNowParams) => {
    setCharterTypeId(params.charterTypeId);
    setCharterDuration(params.charterDuration);
    setCharterTime(params.charterTime);
    setGuestAmount(params.guestAmount);
    setCharterDate(params.charterDate);
  }

  return { bookNowParams, setBookNowParams };
}

