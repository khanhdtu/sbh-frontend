import { type ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { type TPriceType } from "@client/app/(authed)/bookings/_types/t-price-type";

import { ZFabService } from "../_schemas/z-fab-service";

const _getPriceType = (priceType: string = ""): TPriceType => {
  const formattedPriceType =
    priceType.replaceAll("-", " ")?.replaceAll("_", " ").toLowerCase() || "";

  if (formattedPriceType.includes("staff")) {
    if (formattedPriceType.includes("flat")) {
      return "flat-staff";
    }
    if (formattedPriceType.includes("percentage")) {
      return "percentage-staff";
    }
    if (formattedPriceType.includes("guest")) {
      return "guest-staff";
    }
    return "staff";
  }

  if (formattedPriceType.includes("guest") && formattedPriceType.includes("duration")) {
    if (formattedPriceType.includes("chef")) {
      return "guest-duration__chef";
    }

    return "guest-duration";
  }
  if (formattedPriceType.includes("flat") && formattedPriceType.includes("service")) {
    return "flat-service";
  }
  if (formattedPriceType.includes("flat")) return "flat";
  if (formattedPriceType.includes("guest")) return "guest";
  if (formattedPriceType.includes("hour")) return "hour";
  if (formattedPriceType.includes("poa")) return "poa";
  if (formattedPriceType.includes("byo")) return "byo";
  if (formattedPriceType.includes("percentage")) return "percentage";
  return "guest";
};

function _getMinQuantity(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (addedService?.isRequired) {
    return addedService?.quantity || 0;
  }

  if (formatedPriceType === "flat") {
    return addedService?.minQuantity || 0;
  }

  if (formatedPriceType === "hour") {
    return addedService?.minQuantity || 0;
  }

  return addedService?.minQuantity || 0;
}

function _getMaxQuantity(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (addedService?.isRequired) {
    return addedService?.quantity || 1;
  }

  if (formatedPriceType === "flat") {
    return 1;
  }

  if (formatedPriceType === "hour") {
    return addedService?.maxQuantity || 999;
  }

  return addedService?.maxQuantity || 999;
}

function _getQuantity(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (formatedPriceType === "flat") {
    return addedService?.quantity || 0;
  }

  if (formatedPriceType === "hour") {
    return addedService?.quantity || 0;
  }

  return addedService?.quantity || 0;
}

function _getMinDuration(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (addedService?.isRequired) {
    return addedService?.minDuration || 0;
  }

  if (formatedPriceType === "flat") {
    return addedService?.minDuration || 0;
  }

  return addedService?.minDuration || 0;
}

function _getMaxDuration(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (formatedPriceType === "flat") {
    return 1;
  }

  if (addedService?.isRequired) {
    return addedService?.duration || 1;
  }

  return addedService?.maxDuration || 99;
}

function _getDuration(addedService: ZAddedService, formatedPriceType: TPriceType) {
  if (formatedPriceType === "guest") {
    return addedService?.guestAmount || 0;
  }

  return addedService?.duration || 0;
}

export function calculateSubTotal(
  addedService: ZAddedService,
  newQuantity: number = 0,
  newDuration: number = 0,
  newGuestAmount: number = 0
) {
  const priceType = _getPriceType(addedService.priceType);
  const newPriceType = _getPriceType(addedService.newPriceType);
  const newPrice = addedService.newPrice || 0;
  const price = addedService?.price || 0;
  const eventPrice = addedService?.eventPrice || 0;
  const eventPriceType = _getPriceType(addedService.eventPriceType);
  const quantity = newQuantity || addedService?.quantity || 0;
  const duration = newDuration || addedService?.duration || 0;
  const guestAmount = newGuestAmount || addedService?.guestAmount || 0;
  const time = addedService?.time || 0;
  const additionalHourRate = addedService?.additionalHourRate || 0;
  const staffAmount = addedService?.staffAmount || 0;
  const additionalDuration = duration > time ? duration - time : 0;
  const deliveryFee = addedService?.deliveryFeeValue || 0;
  const additionalFee = addedService?.additionalFeeValue || 0;
  const promotion = !addedService?.promotion ? 0 : addedService?.promotion?.discount_value || 0;
  const promotionType = !addedService?.promotion
    ? ""
    : addedService?.promotion?.discount_type || "";

  let sumBasePrice = 0;
  let sumTotalPrice = 0;

  switch (priceType) {
    case "staff":
      sumBasePrice = (price + additionalDuration * additionalHourRate) * staffAmount;
      break;
    case "flat-service":
      sumBasePrice = quantity ? price * quantity : 0;
      break;
    case "flat":
      sumBasePrice = quantity ? price : 0;
      break;
    case "guest-duration__chef":
      sumBasePrice = price * duration * quantity;
      break;
    case "guest-duration":
      sumBasePrice = price * duration * quantity;
      break;
    case "guest":
      sumBasePrice = price * guestAmount;
      break;
    case "hour":
      sumBasePrice = price * duration * quantity;
      break;
    case "poa":
      sumBasePrice = 0;
      break;
    case "percentage":
      sumBasePrice = (price * quantity * 0) / 100;
      break;
    default:
      sumBasePrice = price;
      break;
  }

  // New Price Promotion replace base price
  if (promotion && promotionType.toLowerCase().includes("new")) {
    sumBasePrice = promotion;
  }

  switch (eventPriceType) {
    case "flat-staff":
      sumTotalPrice =
        (eventPrice + additionalDuration * additionalHourRate) * staffAmount * quantity;
      break;
    case "percentage-staff":
      sumTotalPrice = sumBasePrice + (sumBasePrice * eventPrice) / 100;
      break;
    case "guest-staff":
      sumTotalPrice = sumBasePrice + (sumBasePrice * eventPrice) / 100;
      break;
    case "flat":
      sumTotalPrice = eventPrice;
      break;
    case "guest":
      sumTotalPrice = sumBasePrice + eventPrice * guestAmount;
      break;
    case "percentage":
      sumTotalPrice = sumBasePrice + (sumBasePrice * eventPrice) / 100;
      break;
    case "hour":
      sumTotalPrice = sumBasePrice + eventPrice * duration * quantity;
      break;
    case "poa":
      sumTotalPrice += 0;
      break;
    default:
      sumTotalPrice = sumBasePrice + eventPrice;
      break;
  }

  switch (newPriceType) {
    case "flat-staff":
      sumTotalPrice = (newPrice + additionalDuration * additionalHourRate) * staffAmount;
      break;
    case "percentage-staff":
      sumTotalPrice =
        (price + (price * newPrice) / 100 + additionalDuration * additionalHourRate) * staffAmount;
      break;
    case "guest-staff":
      // sumTotalPrice += (sumTotalPrice * newPrice / 100);
      break;
    case "flat":
      sumTotalPrice += newPrice;
      break;
    case "guest":
      // sumTotalPrice = newPrice * guestAmount;
      break;
    case "percentage":
      sumTotalPrice += (sumTotalPrice * newPrice) / 100;
      break;
    case "hour":
      sumTotalPrice += newPrice * duration * quantity;
      break;
    case "poa":
      sumTotalPrice += 0;
      break;
    default:
      sumTotalPrice = newPrice;
      break;
  }

  // Percentage Promotion replace total price
  if (promotion && promotionType.toLowerCase().includes("percentage")) {
    sumTotalPrice = sumTotalPrice * (1 - promotion / 100);
  }

  return Number((sumTotalPrice + deliveryFee + additionalFee).toFixed(1));
}

export function getPriceTypeLabel(addedService: ZAddedService) {
  const priceType = _getPriceType(addedService.priceType);

  if (priceType === "guest-duration__staff") {
    return "Per Staff x Duration";
  }

  if (priceType === "guest-duration__chef") {
    return "Per Chef x Duration";
  }

  if (priceType === "guest-duration") {
    return "Per Guest x Duration";
  }

  if (priceType.includes("staff")) {
    return `Per ${addedService.time} hours`;
  }

  if (priceType === "flat") {
    return "Flat Price";
  }

  if (priceType === "hour") {
    return "Per Hour";
  }

  if (priceType === "guest") {
    return "Per Guest";
  }

  if (priceType === "percentage") {
    return "Percentage";
  }

  if (priceType === "poa") {
    return "POA";
  }

  if (priceType === "byo") {
    return "BYO";
  }

  return addedService.priceType;
}

export function withCashier(
  service: ZAddedService,
  updatedQuantity: number = 0,
  updatedDuration: number = 0,
  updatedGuestAmount: number = 0
): ZAddedService | ZFabService {
  const priceType = _getPriceType(service.priceType);
  const minQuantity = _getMinQuantity(service, priceType);
  const maxQuantity = _getMaxQuantity(service, priceType);
  const minDuration = _getMinDuration(service, priceType);
  const maxDuration = _getMaxDuration(service, priceType);
  const quantity = updatedQuantity || _getQuantity(service, priceType);
  const duration = updatedDuration || _getDuration(service, priceType);
  const guestAmount = updatedGuestAmount || service?.guestAmount || 0;

  return {
    ...service,
    minQuantity,
    maxQuantity,
    minDuration,
    maxDuration,
    quantity,
    duration,
    guestAmount,
    subTotal: calculateSubTotal({ ...service, quantity, duration, guestAmount }),
  };
}
