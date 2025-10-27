"use client";

import { DatePicker } from "@workspace/ui/components/date-picker";
import { Row } from "@workspace/ui/components/flex";
import { HorizontalFormField } from "@workspace/ui/components/form";
import { format, parse } from "date-fns";
import { type UseFormReturn } from "react-hook-form";

import { type ZForm } from "../../_schemas/z-form";
import { SimpleTimePicker } from "./simple-time-picker";

interface PreTimeProps {
  form: UseFormReturn<ZForm>;
  isView?: boolean;
}

export function PreTime({ form, isView }: PreTimeProps) {
  return (
    <HorizontalFormField
      control={form.control}
      label="Pre Time"
      name="preTime"
      className="md:gap-10"
      render={({ field }) => {
        // Parse the field value to extract date and time
        const parseFieldValue = (value: string | undefined) => {
          if (!value) return { date: undefined, time: undefined };
          if (value.includes(" ")) {
            const [dateStr, timeStr] = value.split(" ");
            return {
              date: parse(dateStr, "yyyy-MM-dd", new Date()),
              time: timeStr,
            };
          }
          return {
            date: parse(value, "yyyy-MM-dd", new Date()),
            time: undefined,
          };
        };

        const { date, time } = parseFieldValue(field.value);

        if (isView) {
          return (
            <div className="min-h-[40px] w-[357px] rounded-md px-3 py-2 bg-gray-50 text-gray-700">
              {field.value || "—"}
            </div>
          );
        }

        // 👇 Editable mode (giữ nguyên)
        return (
          <Row className="gap-2 w-[357px]">
            <DatePicker
              className="w-[200px]"
              value={date}
              onSelect={(selectedDate) => {
                if (selectedDate) {
                  const currentTime = time || "00:00";
                  field.onChange(format(selectedDate, "yyyy-MM-dd") + " " + currentTime);
                }
              }}
            />
            <SimpleTimePicker
              className="w-[120px]"
              value={time}
              onChange={(timeValue) => {
                const currentDate = date
                  ? format(date, "yyyy-MM-dd")
                  : format(new Date(), "yyyy-MM-dd");
                field.onChange(currentDate + " " + timeValue);
              }}
            />
          </Row>
        );
      }}
    />
  );
}
