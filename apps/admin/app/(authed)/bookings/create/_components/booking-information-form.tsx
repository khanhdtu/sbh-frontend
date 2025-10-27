"use client";

import PermissionGuard from "@admin/app/_guard/permission";
import { useVessels } from "@admin/app/_hooks/vessels";
import { type Vessel } from "@workspace/schemas/api-response";
import { Button } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import { Column, Row } from "@workspace/ui/components/flex";
import { FormControl, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { format, parse } from "date-fns";
import { FileText, Plus } from "lucide-react";
import { useMemo } from "react";
import { useState } from "react";
import { type UseFormReturn, useFieldArray } from "react-hook-form";

import { useActivePromotionByVesselId } from "../../_hooks/get-promotion-by-vessel-id";
import { type ZForm } from "../../_schemas/z-form";
import { useSelectedPackages } from "../_hooks/useSelectedPackages";
import CharterTime from "./charter-time";
import { CharterTypeSelect } from "./charter-type-select";
import { Gender } from "./gender";
import { PreTime } from "./pre-time";
import { PromotionComponent } from "./promotion";
import { SimpleTimePicker } from "./simple-time-picker";

interface BookingInformationFormProps {
  form: UseFormReturn<ZForm>;
  vessel: Vessel;
  className?: string;
}

export function BookingInformationForm({ form, vessel, className }: BookingInformationFormProps) {
  const { vessels, isLoadingVessels } = useVessels();
  const isEveningService = form.watch("isEveningService");
  const additionalPickupWharfs = form.watch("additionalPickupWharfs");
  const additionalDropoffWharfs = form.watch("additionalDropoffWharfs");
  const charterDuration = form.watch("charterDuration");
  const charterTime = form.watch("charterTime");
  const occasion = form.watch("occasionId");
  const paymentAwaitDuration = form.watch("paymentAwaitDuration");
  const occasions = form.watch("occasions");
  const charterType = form.watch("charterTypeId");
  const preferredWharfs = form.watch("preferredWharfs");
  const packageId = form.watch("eventPackageID");
  const addedEvents = form.watch("addedEvents");
  const charterDate = form.watch("charterDate");
  const charterStartTime = form.watch("charterStartTime");
  const allowGenderSurcharge = form.watch("allowGenderSurcharge");
  const [selectedOccasion, setSelectedOccasion] = useState<any>(null);

  const memoPackages = useMemo(
    () => vessel?.packagesAndTickets ?? [],
    [vessel?.packagesAndTickets]
  );
  const memoAddedEvents = useMemo(() => addedEvents ?? [], [addedEvents]);

  const { selectedPackages, selectedPackage } = useSelectedPackages(
    memoPackages,
    charterType,
    packageId,
    charterDate,
    memoAddedEvents,
    selectedOccasion,
    form
  );

  const { data: promotions } = useActivePromotionByVesselId({
    vesselId: vessel?.id as string,
    charterDate: new Date(charterDate),
  });

  const occasionPermission = {
    type: "role" as const,
    roles: ["super_admin", "admin", "client"],
  };

  const viewRemark = {
    type: "role" as const,
    roles: ["admin", "super_admin", "vessel_manager"],
  };

  const paymentPermission = {
    type: "role" as const,
    roles: ["super_admin", "admin"],
  };

  const preTimePermission = {
    type: "role" as const,
    roles: ["super_admin", "vessel_manager"],
  };

  return (
    <Column className={cn("w-full gap-8", className)}>
      <Row className="items-center gap-4">
        <Row className="rounded-full border-2 border-neutral-gray p-1.5">
          <FileText className="size-5 text-neutral-gray" />
        </Row>
        <Text size="xl" value="Booking Information" />
      </Row>

      <Row className="gap-30">
        <HorizontalFormField
          control={form.control}
          label="Preferred Vessel"
          name="preferredVesselId"
          className="w-fit"
          required
          render={({ field }) => (
            <Select
              onValueChange={(e) => {
                field.onChange(Number(e));
                form.setValue(
                  "preferredVesselDocumentId",
                  vessels.find((vessel: any) => vessel.id === Number(e))?.documentId || ""
                );
              }}
              value={field.value?.toString()}
            >
              <FormControl className="w-[330px]">
                <SelectTrigger>
                  <SelectValue placeholder="Select a vessel" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {isLoadingVessels ? (
                  <SelectItem value="-1" disabled>
                    Loading vessels...
                  </SelectItem>
                ) : vessels && vessels.length > 0 ? (
                  vessels.map((vessel: Vessel) => (
                    <SelectItem key={vessel.id} value={vessel.id.toString()}>
                      {vessel.vesselName}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="-1" disabled>
                    No vessels available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          )}
        />

        <HorizontalFormField
          control={form.control}
          label="Charter Date"
          name="charterDate"
          className="w-[330px]"
          required
          render={({ field }) => (
            <Row className="items-center gap-3 relative">
              <DatePicker
                className="w-[330px]"
                value={field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined}
                event={addedEvents?.length ? addedEvents[0] : undefined}
                onSelect={(date) => {
                  if (date) {
                    field.onChange(format(date, "yyyy-MM-dd"));
                  }
                }}
              />
              <div className="absolute top-0 -right-52">
                <PromotionComponent promotions={promotions} />
              </div>
            </Row>
          )}
        />
      </Row>

      <Row className="gap-30">
        <HorizontalFormField
          control={form.control}
          label="Charter Type"
          name="charterTypeId"
          className="w-fit"
          required
          render={({ field }) => (
            <CharterTypeSelect
              className="w-[330px]"
              onValueChange={field.onChange}
              value={field.value}
            />
          )}
        />
        {selectedPackages?.length ? (
          <div key="package-field">
            <HorizontalFormField
              control={form.control}
              label="Charter Package"
              name="eventPackageID"
              render={({ field }) => (
                <Select
                  onValueChange={(val) => field.onChange(String(val))}
                  value={field.value ? String(field.value) : ""}
                >
                  <FormControl className="w-[330px]">
                    <SelectTrigger>
                      <SelectValue placeholder="Select charter package" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {selectedPackages?.map((option: any) => (
                      <SelectItem key={option.id} value={String(option.uuid)}>
                        {option.namePackages}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        ) : null}
      </Row>

      <Row className="gap-30">
        <HorizontalFormField
          required
          control={form.control}
          label="Charter Duration"
          name="charterDuration"
          className="w-1/3"
          render={({ field }) => {
            return (
              <NumberBox
                className="w-[330px]"
                value={field.value}
                onChange={(value) => {
                  return field.onChange(value);
                }}
                min={form.watch("charterDurationMin")}
                max={form.watch("charterDurationMax")}
              />
            );
          }}
        />

        <HorizontalFormField
          control={form.control}
          label="Number of Guests"
          className="w-1/3"
          name="guestAmount"
          required
          render={({ field }) => {
            return (
              <Row className={`gap-5 relative ${allowGenderSurcharge ? "h-[150px]" : ""}`}>
                <div className="relative">
                  <NumberBox
                    className="w-full items-start justify-start "
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);

                      if (selectedPackage?.type === "PACKAGE") {
                        if (selectedPackage?.allowAdditionalGuest) {
                          const basePrice = selectedPackage?.price || 0;
                          const maxGuests = selectedPackage?.maximumNoOfGuest || 0;
                          const additionalPrice = selectedPackage?.additionalGuestPrice || 0;

                          let total = basePrice;

                          if (Number(value) > maxGuests) {
                            total += (Number(value) - maxGuests) * additionalPrice;
                          }

                          form.setValue("subTotal", total);
                        } else {
                          form.setValue("subTotal", selectedPackage?.price || 0);
                        }
                      }
                    }}
                    min={form.watch("guestAmountMin")}
                    max={form.watch("guestAmountMax")}
                  />

                  {/* Connection lines */}
                  {allowGenderSurcharge && (
                    <div className="absolute top-10 left-1/2 transform -translate-x-1/2 z-10">
                      {/* Vertical line down from Number of Guests */}
                      <div className="w-[1px] h-6 bg-gray-300"></div>

                      {/* Horizontal line connecting to gender fields */}
                      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-48 h-[1px] bg-gray-300"></div>

                      {/* Vertical lines down to gender fields */}
                      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 -translate-x-24 w-[1px] h-6 bg-gray-300"></div>
                      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 translate-x-24 w-[1px] h-6 bg-gray-300"></div>
                    </div>
                  )}

                  {allowGenderSurcharge && (
                    <div className="w-full absolute right-[80px] top-22">
                      <Gender
                        guestAmount={form.watch("guestAmount")}
                        onGenderChange={(male, female) => {
                          form.setValue("numberOfMaleGuest", male);
                          form.setValue("numberOfFemaleGuest", female);
                        }}
                      />
                    </div>
                  )}
                </div>
              </Row>
            );
          }}
        />
      </Row>

      {charterDuration > 0 && (
        <HorizontalFormField
          control={form.control}
          label="Charter Time"
          name="charterTime"
          required
          render={({ field }) => (
            <CharterTime
              key={selectedPackage?.id}
              isEveningService={isEveningService}
              onTimeSlotSelect={(e) => {
                field.onChange(e.id);
                form.setValue("charterStartTime", e.startTime);
                form.setValue("charterEndTime", e.endTime.time);
              }}
              selectedTimeSlot={field.value}
              duration={charterDuration}
              minStartTime={selectedPackage?.startTime ?? 0}
              selectedStartTime={parseInt(charterStartTime || "0")}
              turnaroundTimeMinutes={Number((vessel as any)?.turnaroundTime || 0)}
              form={form}
            />
          )}
        />
      )}

      {charterDuration > 0 && charterTime === "other" && (
        <Row className="gap-30 items-center">
          <HorizontalFormField
            className="w-[220px] min-w-[220px]"
            control={form.control}
            label="Other Time"
            name="otherStartTime"
            required
            render={({ field }) => (
              <SimpleTimePicker
                className="w-[220px] min-w-[220px]"
                value={field.value as string}
                minValue={!isEveningService ? 6 : 0}
                maxValue={!isEveningService ? 18 : 23}
                onChange={field.onChange}
              />
            )}
          />
          <HorizontalFormField
            className="w-[10px]"
            label=""
            name=""
            render={() => <Text value="to" className="text-gray-600 text-sm font-medium" />}
          />
          <HorizontalFormField
            className="w-[220px] min-w-[220px]"
            control={form.control}
            label=""
            name="otherEndTime"
            render={({ field }) => (
              <SimpleTimePicker
                className="w-[220px] min-w-[220px]"
                value={field.value as string}
                charterDuration={charterDuration}
                minValue={!isEveningService ? 6 : 0}
                maxValue={!isEveningService ? 18 : 23}
                onChange={field.onChange}
              />
            )}
          />
        </Row>
      )}

      <Text value="Pickup & Drop-off" className="text-neutral-gray mt-6" />

      {/* PRIVATE CHARTER */}
      {charterType.includes("PRI") && (
        <Row className="Row gap-30 rounded-md bg-gray-100 p-6">
          <HorizontalFormField
            control={form.control}
            label="Preferred Pickup Wharf"
            name="preferredPickupWharfId"
            className="md:gap-10 w-1/2 whitespace-nowrap"
            required
            render={({ field }) => (
              <Select
                onValueChange={(value) => field.onChange(Number(value))}
                value={field.value?.toString()}
              >
                <FormControl className="w-1/2 min-w-[330px]">
                  <SelectTrigger className="w-1/2">
                    <SelectValue placeholder="Select pickup wharf" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="w-full">
                  {preferredWharfs?.map((wharf: any, wharfIndex: number) => (
                    <SelectItem
                      key={`preferred-pickup-wharf-${wharf.id}-${wharf.type}-${wharfIndex}`}
                      value={wharf.id.toString()}
                      className="w-full"
                    >
                      {wharf.displayName || wharf.wharf}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <HorizontalFormField
            control={form.control}
            label="Preferred Drop-off Wharf"
            name="preferredDropOffWharfId"
            className="md:gap-10 w-1/2 whitespace-nowrap"
            required
            render={({ field }) => (
              <Select
                onValueChange={(value) => field.onChange(Number(value))}
                value={field.value?.toString()}
              >
                <FormControl className="w-1/2 min-w-[330px]">
                  <SelectTrigger className="w-1/2">
                    <SelectValue placeholder="Select drop-off wharf" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="w-[1/2]">
                  {preferredWharfs?.map((wharf: any, wharfIndex: number) => (
                    <SelectItem
                      key={`preferred-dropoff-wharf-${wharf.id}-${wharf.type}-${wharfIndex}`}
                      value={wharf.id.toString()}
                      className="w-full"
                    >
                      {wharf.displayName || wharf.wharf}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Row>
      )}

      {/* TICKET & PACKAGE CHARTER */}
      {!charterType.includes("PRI") && (
        <Row className="Row gap-30 rounded-md bg-gray-100 p-6">
          <HorizontalFormField
            className="whitespace-nowrap gap-4"
            required
            control={form.control}
            label="Preferred Pickup Wharf"
            name="preferredPickupWharf"
            render={({ field }) => (
              <Column className="gap-4 items-center justify-center">
                <Text
                  value={field.value ? field.value?.toString() : "No charter type selected"}
                  className="text-primary w-full text-center"
                />
              </Column>
            )}
          />
          <HorizontalFormField
            className="whitespace-nowrap gap-4"
            required
            control={form.control}
            label="Preferred Drop-off Wharf"
            name="preferredDropOffWharf"
            render={({ field }) => (
              <Column className="gap-4 items-center justify-center">
                <Text
                  value={field.value ? field.value?.toString() : "No charter type selected"}
                  className="text-primary w-full text-center"
                />
              </Column>
            )}
          />
        </Row>
      )}

      <AdditionalPickupWharf
        form={form}
        wharfs={additionalPickupWharfs}
        isEveningService={isEveningService}
      />

      <AdditionalDropoffWharf
        form={form}
        wharfs={additionalDropoffWharfs}
        isEveningService={isEveningService}
      />

      <PermissionGuard requirement={paymentPermission}>
        <Row className="gap-30">
          <HorizontalFormField
            control={form.control}
            label="Payment Awaiting Duration"
            name="paymentAwaitDuration"
            className="md:gap-10 whitespace-nowrap"
            required
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl className="w-[330px]">
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="H24">24 hours</SelectItem>
                  <SelectItem value="H48">48 hours</SelectItem>
                  <SelectItem value="H72">72 hours</SelectItem>
                  <SelectItem value="OTHER_DURATION">Other</SelectItem>
                </SelectContent>
              </Select>
            )}
          />

          {paymentAwaitDuration === "OTHER_DURATION" && (
            <HorizontalFormField
              control={form.control}
              label="Other Payment Awaiting Duration"
              name={"otherPaymentAwaitDuration" as any} // TODO: fix this when cleareded this field
              className="md:gap-30 whitespace-nowrap"
              required
              render={({ field }) => (
                <Input
                  {...field}
                  type="text"
                  value={field.value || ""}
                  placeholder="Other payment awaiting duration"
                />
              )}
            />
          )}
        </Row>
      </PermissionGuard>
      <PermissionGuard requirement={occasionPermission}>
        <Row className="gap-30">
          <HorizontalFormField
            control={form.control}
            label="Occasion"
            name="occasionId"
            className="md:gap-10"
            render={({ field }) => (
              <Select
                onValueChange={(value) => {
                  field.onChange(Number(value));
                  const occasion = occasions.find((o) => o.id.toString() === value);
                  setSelectedOccasion(occasion || null);
                  form.setValue("occasion", occasion?.key || "");
                  if (
                    value === String(occasions?.find((occ: any) => occ?.name === "Birthday")?.id)
                  ) {
                    form.setValue("age", 18);
                  } else {
                    form.setValue("age", 0);
                  }
                }}
                value={field.value?.toString()}
              >
                <FormControl className="w-[330px]">
                  <SelectTrigger>
                    <SelectValue placeholder="Select occasion" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {occasions?.map((occasion: any) => (
                    <SelectItem
                      disabled={occasion?.value === addedEvents?.[0]?.name}
                      key={occasion?.id || occasion?.documentId}
                      value={(occasion?.id || occasion?.documentId)?.toString()}
                    >
                      {occasion?.name || occasion?.event_name || occasion?.event || occasion?.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          {String(occasion) ===
            String(occasions?.find((occ: any) => occ?.name === "Birthday")?.id) && (
            <HorizontalFormField
              control={form.control}
              label="Age"
              name="age"
              render={({ field }) => (
                <NumberBox
                  value={Number(field.value)}
                  onChange={(value) => field.onChange(value)}
                  min={1}
                  max={99999}
                />
              )}
            />
          )}
        </Row>
      </PermissionGuard>

      <PermissionGuard requirement={viewRemark}>
        <HorizontalFormField
          control={form.control}
          label="Remarks"
          subLabel="Dietary information etc..."
          name="remarks"
          className="md:gap-10"
          render={() => (
            <div className="min-h-[80px] w-[330px] rounded-md px-3 py-2 bg-gray-50 text-gray-700">
              {form.watch("remarks") || ""}
            </div>
          )}
        />
      </PermissionGuard>

      <PermissionGuard
        requirement={preTimePermission}
        fallback={
          <>
            {form.watch("preTime") && <PreTime form={form} isView={true} />}

            {form.watch("preLocation") && (
              <HorizontalFormField
                control={form.control}
                label="Pre Location"
                name="preLocation"
                className="md:gap-10"
                render={() => (
                  <div className="min-h-[40px] w-[357px] rounded-md px-3 py-2 bg-gray-50 text-gray-700">
                    {form.watch("preLocation")}
                  </div>
                )}
              />
            )}
          </>
        }
      >
        <PreTime form={form} />

        <HorizontalFormField
          control={form.control}
          label="Pre Location"
          name="preLocation"
          className="md:gap-10"
          render={({ field }) => (
            <Input
              {...field}
              type="text"
              value={field.value || ""}
              placeholder="Enter pre location"
            />
          )}
        />
      </PermissionGuard>
    </Column>
  );
}

function AdditionalPickupWharf({
  form,
  wharfs,
  isEveningService,
}: {
  form: UseFormReturn<ZForm>;
  wharfs: { id: string; wharf: string; Time: number; type: "PICKUP" | "DROPOFF" }[] | any;
  isEveningService: boolean;
}) {
  const selectedPreferredPickupWharfID = form.watch("preferredPickupWharfId");
  const selectedPreferredDropoffWharfID = form.watch("preferredDropOffWharfId");
  const addedPickupWharfs = form.watch("addedPickupWharfs");

  const addedAdditionalPickupWharfs = useFieldArray({
    control: form.control,
    name: "addedPickupWharfs",
  });

  const handleAddAdditionalPickupWharf = () => {
    const charterStartTime = form.watch("charterStartTime");
    addedAdditionalPickupWharfs.append({
      time: charterStartTime || "08:00 AM",
      id: -1,
    });
  };

  return (
    <Column className="gap-8 rounded-md bg-gray-100 p-6">
      <Row className="items-center justify-between">
        <Text value="Additional Pickup Wharf" className="text-neutral-gray" />
        <Button
          disabled={
            !selectedPreferredPickupWharfID || !selectedPreferredDropoffWharfID || !wharfs?.length
          }
          className="border-red text-red ml-auto"
          onClick={handleAddAdditionalPickupWharf}
          variant="outline"
          size="sm"
          type="button"
        >
          <Plus />
          Add Pickup Wharf
        </Button>
      </Row>

      {addedAdditionalPickupWharfs?.fields?.map((wharf: any, i: number) => (
        <Column key={wharf.id}>
          <Row className="gap-30 items-center">
            <HorizontalFormField
              className="md:gap-10 whitespace-nowrap w-full"
              control={form.control}
              label={`Additional Pickup Wharf ${i + 1}`}
              name={`addedPickupWharfs.${i}.id`}
              required
              render={({ field }) => (
                <Select
                  onValueChange={(e) => {
                    addedAdditionalPickupWharfs.update(i, {
                      id: Number(e),
                      time: wharf.time,
                    });
                  }}
                  value={field.value?.toString()}
                >
                  <FormControl className="w-full">
                    <SelectTrigger>
                      <SelectValue placeholder={`Select pickup wharf ${i + 1}`} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {wharfs?.map((wharf: any) => {
                      const isAdded = addedPickupWharfs?.some(
                        (addedWharf: any) => addedWharf.id === wharf.id
                      );
                      const isPreferredWharf = selectedPreferredPickupWharfID === wharf.id;

                      return (
                        <SelectItem
                          disabled={isAdded || isPreferredWharf}
                          key={wharf.id}
                          value={wharf.id?.toString()}
                        >
                          {wharf.displayName || wharf.wharf}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
            />

            <HorizontalFormField
              className="md:gap-10 whitespace-nowrap"
              control={form.control}
              label={`Additional Pickup Time ${i + 1}`}
              name={`addedPickupWharfs.${i}.time`}
              required
              render={({ field }) => (
                <SimpleTimePicker
                  className="w-[220px] min-w-[220px]"
                  value={field.value as string}
                  minValue={!isEveningService ? 6 : 0}
                  maxValue={!isEveningService ? 18 : 23}
                  onChange={field.onChange}
                />
              )}
            />
          </Row>
          <Button
            variant="ghost"
            className="ml-auto text-red"
            onClick={() => {
              addedAdditionalPickupWharfs.remove(i);
            }}
            type="button"
          >
            Remove
          </Button>
        </Column>
      ))}
    </Column>
  );
}

function AdditionalDropoffWharf({
  form,
  wharfs,
  isEveningService,
}: {
  form: UseFormReturn<ZForm>;
  wharfs: { id: string; wharf: string; Time: number; type: "PICKUP" | "DROPOFF" }[] | any;
  isEveningService: boolean;
}) {
  const selectedPreferredPickupWharfID = form.watch("preferredPickupWharfId");
  const selectedPreferredWharfID = form.watch("preferredDropOffWharfId");
  const addedDropoffWharfs = form.watch("addedDropoffWharfs");
  const addedAdditionalDropoffWharfs = useFieldArray({
    control: form.control,
    name: "addedDropoffWharfs",
  });

  const handleAddAdditionalDropoffWharf = () => {
    const charterEndTime = form.watch("charterEndTime");
    addedAdditionalDropoffWharfs.append({
      time: charterEndTime || "11:00 AM",
      id: -1,
    });
  };

  return (
    <Column className="gap-8 rounded-md bg-gray-100 p-6">
      <Row className="items-center justify-between">
        <Text value="Additional Drop-off Wharf" className="text-neutral-gray" />
        <Button
          disabled={!selectedPreferredPickupWharfID || !selectedPreferredWharfID || !wharfs?.length}
          className="border-red text-red"
          onClick={handleAddAdditionalDropoffWharf}
          variant="outline"
          size="sm"
          type="button"
        >
          <Plus />
          Add Drop-off Wharf
        </Button>
      </Row>
      {addedAdditionalDropoffWharfs?.fields?.map((wharf: any, i: number) => (
        <Column key={wharf.id} className="gap-8">
          <Row className="gap-30 items-center">
            <HorizontalFormField
              className="md:gap-10 whitespace-nowrap w-full"
              control={form.control}
              label={`Additional Drop-off Wharf ${i + 1}`}
              name={`addedDropoffWharfs.${i}.id`}
              required
              render={({ field }) => (
                <Select
                  onValueChange={(e) => {
                    addedAdditionalDropoffWharfs.update(i, {
                      id: Number(e),
                      time: wharf.time,
                    });
                  }}
                  value={(field.value || selectedPreferredWharfID)?.toString() || ""}
                >
                  <FormControl className="w-full">
                    <SelectTrigger>
                      <SelectValue placeholder={`Select drop-off wharf ${i + 1}`} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {wharfs?.map((wharf: any) => {
                      const isAdded = addedDropoffWharfs?.some(
                        (addedWharf: any) => addedWharf.id === wharf.id
                      );

                      const isPreferredWharf = selectedPreferredPickupWharfID === wharf.id;

                      return (
                        <SelectItem
                          disabled={isAdded || isPreferredWharf}
                          key={wharf.id}
                          value={wharf.id?.toString()}
                        >
                          {wharf.displayName || wharf.wharf}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
            />

            <HorizontalFormField
              className="md:gap-10 whitespace-nowrap"
              control={form.control}
              label={`Additional Dropoff Time ${i + 1}`}
              name={`addedDropoffWharfs.${i}.time`}
              required
              render={({ field }) => (
                <SimpleTimePicker
                  className="w-[220px] min-w-[220px]"
                  value={field.value as string}
                  minValue={!isEveningService ? 6 : 0}
                  maxValue={!isEveningService ? 18 : 23}
                  onChange={field.onChange}
                />
              )}
            />
          </Row>
          <Button
            variant="ghost"
            className="ml-auto text-red"
            onClick={() => {
              addedAdditionalDropoffWharfs.remove(i);
            }}
            type="button"
          >
            Remove
          </Button>
        </Column>
      ))}
    </Column>
  );
}
