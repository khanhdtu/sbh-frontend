"use client";

import { useVessels } from "@client/app/_hooks/vessels";
import { type VesselAndVesselPost } from "@workspace/schemas/api-response";
import { FormControl, HorizontalFormField } from "@workspace/ui/components/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { type Control } from "react-hook-form";

interface VesselSelectProps {
  control: Control<any>;
  name: string;
  label?: string;
  required?: boolean;
}

export function VesselSelect({
  control,
  name,
  label = "Preferred Vessel",
  required = false,
}: VesselSelectProps) {
  const { vessels, isLoadingVessels } = useVessels();

  return (
    <HorizontalFormField
      control={control}
      label={label}
      name={name}
      required={required}
      render={({ field }) => (
        <Select onValueChange={field.onChange} value={field.value}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select a vessel" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {isLoadingVessels ? (
              <SelectItem value="" disabled>
                Loading vessels...
              </SelectItem>
            ) : vessels && vessels.length > 0 ? (
              vessels.map((vessel: VesselAndVesselPost) => (
                <SelectItem key={vessel.id} value={vessel.documentId}>
                  {vessel.vesselName}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="" disabled>
                No vessels available
              </SelectItem>
            )}
          </SelectContent>
        </Select>
      )}
    />
  );
}
