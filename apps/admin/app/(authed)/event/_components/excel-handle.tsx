"use client";

import { ExcelIcon } from "@admin/app/_components/excel-icon/excel-icon";
import { api } from "@admin/trpc/react";
import { CommonCode } from "@workspace/schemas/common-code";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Download, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

import { EVENT_TYPE } from "../../../utils/constants/event";

type ExcelRow = Record<string, string | number | boolean | null>;

interface EventData {
  end_date: string;
  event: string;
  event_name: string;
  start_date: string;
  type: string;
  year: string;
  error: string;
}
export const formatDateLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

interface ExcelReaderProps {
  holidayTypes?: CommonCode[];
  eventTypes?: CommonCode[];
}

export const ExcelReader = ({ holidayTypes, eventTypes }: ExcelReaderProps) => {
  const [excelData, setExcelData] = useState<EventData[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (!isOpen) {
      setExcelData([]);
      setSelectedFile(null);
      setIsLoading(false);
      setUploadProgress(0);
      setIsSuccess(false);
      setIsFailed(false);
    }
  }, [isOpen]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const utils = api.useUtils();
  const { mutate: createAllEvent, isPending: isCreating } = api.event.createAll.useMutation({
    onSuccess: () => {
      utils.event.list.invalidate(undefined, {
        refetchType: "all",
      });
      toast.success("Event has been created.");
      setIsSuccess(true);
    },
    onError: (error) => {
      toast.error((error.message as string) || "An error occurred while importing the event.");
      setIsFailed(true);
    },
  });
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const removeFileAndReset = () => {
    setExcelData([]);
    setSelectedFile(null);
  };

  const handleCreateAllEvent = (): void => {
    // Validate each row and collect errors
    let hasErrors = false;
    // const errorMessages: string[] = [];

    excelData.forEach((row) => {
      // const rowNum = index + 1;
      const errors: string[] = [];
      // Remove special characters and spaces from event field
      if (row.event) {
        row.event = row.event.toLowerCase().replace(/[^a-z0-9]/g, "");
      }
      // Validate event exists in either eventTypes or holidayTypes
      if (
        !eventTypes?.some((e) => e.key === row.event) &&
        !holidayTypes?.some((h) => h.key === row.event)
      ) {
        errors.push(`Event '${row.event}' not found in valid event or holiday lists`);
      }
      // Validate year
      if (!row.year || !/^\d{4}$/.test(row.year.toString())) {
        errors.push(`Invalid year format`);
      }
      if (Number(row.year) < new Date().getFullYear()) {
        errors.push(`Year must be current year or later`);
      }

      // Validate type
      if (row.type) {
        row.type = row.type.toLowerCase().replace(/[^a-z0-9]/g, "");
      }
      if (!row.type || !EVENT_TYPE.some((t) => t.key === row.type)) {
        errors.push(`Type must be either 'Event' or 'Public Holiday'`);
      }

      // Validate event based on type
      if (row.type === "Event") {
        if (!eventTypes?.some((e) => e.key === row.event)) {
          errors.push(`Invalid event type`);
        } else
          row.event_name = eventTypes?.find((e) => e.key === row.event)?.value || row.event_name;
      } else if (row.type === "Public Holiday") {
        if (!holidayTypes?.some((h) => h.key === row.event)) {
          errors.push(`Invalid holiday type`);
        } else
          row.event_name = holidayTypes?.find((e) => e.key === row.event)?.value || row.event_name;
      }
      const startDate = new Date(row.start_date);
      const endDate = new Date(row.end_date);
      // Validate dates
      try {
        if (isNaN(startDate.getTime())) {
          errors.push(`Invalid start date`);
        }
        if (isNaN(endDate.getTime())) {
          errors.push(`Invalid end date`);
        }
        // if (
        //   startDate.getFullYear() !== Number(row.year) ||
        //   endDate.getFullYear() !== Number(row.year)
        // ) {
        //   errors.push(`Dates must be in ${row.year}`);
        // }
        // if (startDate >= endDate) {
        //   errors.push(`Start date must be before or equal to end date`);
        // }
      } catch (error) {
        errors.push(error as string);
      }

      // Validate event_name if event is "Other"
      if (
        (row.event === "event_other" || row.event === "holiday_other") &&
        (!row.event_name || row.event_name.trim() === "")
      ) {
        errors.push(`Event name is required when event type is Other`);
      }

      if (errors.length > 0) {
        hasErrors = true;
        row.error = errors.join(", ");
      } else {
        row.start_date = formatDateLocal(startDate);
        row.end_date = formatDateLocal(endDate);
      }
    });

    if (hasErrors) {
      setIsFailed(true);
      return;
    }
    const body = { data: excelData };
    createAllEvent(body);
  };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile({
      name: file.name,
      size: file.size / (1024 * 1024),
    });

    setIsLoading(true);
    setUploadProgress(0);

    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = evt.target?.result;
      if (!data) return;

      const workbook = XLSX.read(data, { type: "binary" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];

      // Check if file size exceeds 5MB
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size cannot exceed 5MB");
        removeFileAndReset();
        return;
      }
      // Configure date parsing options
      const options = {
        raw: false,
        dateNF: "yyyy-mm-dd",
        cellDates: true,
      };

      const jsonData = XLSX.utils.sheet_to_json(sheet, options) as ExcelRow[];

      // Check if number of rows exceeds 1000
      if (jsonData.length > 1000) {
        toast.error("Excel file cannot contain more than 1000 rows");
        removeFileAndReset();
        return;
      }
      // Convert Excel serial dates to JavaScript Date objects
      const processedData = jsonData.map((row) => {
        const processed = { ...row };
        // Check if the Excel file has the required columns and no excess columns
        const requiredColumns = ["end_date", "event", "event_name", "start_date", "type", "year"];
        const fileColumns = Object.keys(row);
        const missingColumns = requiredColumns.filter((col) => !fileColumns.includes(col));
        if (missingColumns.length > 0) {
          toast.error(`Missing required columns: ${missingColumns.join(", ")}`);
          removeFileAndReset();
        }

        // Type guard to ensure we have the required fields
        if (typeof processed !== "object" || processed === null) {
          toast.error("Invalid row data format");
          removeFileAndReset();
        }

        // Convert year to string
        if (processed.year) {
          processed.year = processed.year.toString();
        }

        // Validate required fields
        if (
          !processed.end_date ||
          !processed.event ||
          !processed.start_date ||
          !processed.type ||
          !processed.year
        ) {
          toast.error("Missing required fields in Excel data");
          removeFileAndReset();
          throw new Error("Missing required fields in Excel data");
        }

        if (
          (processed.event === "event_other" || processed.event === "holiday_other") &&
          !processed.event_name
        ) {
          toast.error("Event name is required when event is 'Other'");
          removeFileAndReset();
          throw new Error("Event name is required when event is 'Other'");
        }
        // Create a properly typed EventData object
        const eventData: EventData = {
          end_date: processed.end_date.toString(),
          event: processed.event.toString(),
          event_name: processed.event_name?.toString() || "",
          start_date: processed.start_date.toString(),
          type: processed.type.toString(),
          year: processed.year.toString(),
          error: "",
        };
        return eventData;
      });
      setExcelData(processedData);
      setIsLoading(false);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="secondary">
            <Upload className="mr-2 h-4 w-4" /> Import
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[646px] max-w-[646px] p-0">
          <DialogHeader className="flex flex-row items-center justify-between px-10 py-5">
            <DialogTitle className="text-lg font-semibold">
              Import Event/ Public Holiday
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>

          <div className="flex flex-col gap-6 px-10 py-8">
            {isCreating ? (
              <div className="flex flex-col items-center justify-center gap-8 py-12">
                <div className="relative h-[98px] w-[98px]">
                  <svg className="h-full w-full" viewBox="0 0 100 100">
                    <circle
                      className="stroke-[var(--input-border-default)]"
                      strokeWidth="8"
                      fill="none"
                      cx="50"
                      cy="50"
                      r="45"
                    />
                    <circle
                      className="stroke-[var(--red)]"
                      strokeWidth="8"
                      fill="none"
                      cx="50"
                      cy="50"
                      r="45"
                      strokeDasharray="283"
                      strokeDashoffset="283"
                      transform="rotate(-90 50 50)"
                    >
                      {isCreating && (
                        <animate
                          attributeName="stroke-dashoffset"
                          from="283"
                          to="0"
                          dur="2s"
                          fill="freeze"
                          begin="0s"
                        />
                      )}
                    </circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-medium text-[var(--nav-text-default)]">
                      {uploadProgress}%
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-lg font-medium text-[var(--nav-text-default)]">
                    Importing file...
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="border-input-border-default"
                  onClick={() => {
                    removeFileAndReset();
                    setIsOpen(false);
                    setIsSuccess(false);
                    setIsFailed(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : isSuccess ? (
              <div className="flex flex-col items-center justify-center gap-8 py-12">
                <div className="relative h-[98px] w-[98px]">
                  <svg className="h-full w-full" viewBox="0 0 100 100">
                    <circle
                      className="stroke-[var(--validation-positive)]"
                      strokeWidth="2"
                      fill="white"
                      cx="50"
                      cy="50"
                      r="45"
                    />
                    <path
                      className="stroke-[var(--validation-positive)]"
                      strokeWidth="3"
                      fill="none"
                      d="M37 50 L45 58 L63 40"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-validation-positive text-lg font-medium">Success!</p>
                  <p className="mt-2 text-gray-500">Your file has been successfully imported.</p>
                </div>
                <Button
                  variant="outline"
                  className="border-input-border-default"
                  onClick={() => {
                    setIsOpen(false);
                    setIsSuccess(false);
                    removeFileAndReset();
                  }}
                >
                  Confirm
                </Button>
              </div>
            ) : isFailed ? (
              <div className="flex flex-col items-center justify-center gap-8 py-12">
                <div className="relative h-[98px] w-[98px]">
                  <svg className="h-full w-full" viewBox="0 0 100 100">
                    <circle
                      className="stroke-[var(--validation-negative)]"
                      strokeWidth="2"
                      fill="white"
                      cx="50"
                      cy="50"
                      r="45"
                    />
                    <path
                      className="stroke-[var(--validation-negative)]"
                      strokeWidth="3"
                      fill="none"
                      d="M35 35 L65 65 M65 35 L35 65"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-lg font-medium text-[var(--validation-negative)]">Failed!</p>
                  <p className="mt-2 text-[var(--dark-grey)]">Your import has been failed.</p>
                </div>
                <Button
                  variant="outline"
                  className="border-input-border-default"
                  onClick={() => {
                    if (excelData.length > 0) {
                      const workbook = XLSX.utils.book_new();
                      const worksheet = XLSX.utils.json_to_sheet(excelData);
                      XLSX.utils.book_append_sheet(workbook, worksheet, "Events");
                      XLSX.writeFile(workbook, "events_with_errors.xlsx");
                    }
                    setIsOpen(false);
                    setIsFailed(false);
                    removeFileAndReset();
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Error Report
                </Button>
              </div>
            ) : (
              <>
                {/* File Upload Section */}
                <div className="flex flex-col gap-2">
                  {!selectedFile ? (
                    <div className="border-red hover:bg-red/10 flex h-[180px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-white">
                      <span className="text-red flex flex-row items-center gap-2">
                        <Upload className="text-red h-6 w-6" />
                        Browse Files
                      </span>
                      <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileUpload}
                        className="absolute h-[180px] cursor-pointer opacity-0"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl bg-gray-100 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="border-input-border-default flex h-10 w-10 items-center justify-center rounded-lg border bg-white">
                            <ExcelIcon />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{selectedFile.name}</p>
                            <p className="text-sm text-[var(--dark-grey)]">
                              {selectedFile.size.toFixed(1)} MB
                            </p>
                          </div>
                        </div>
                        <div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              removeFileAndReset();
                              const input = document.createElement("input");
                              input.type = "file";
                              input.accept = ".xlsx, .xls";
                              input.onchange = (e) =>
                                handleFileUpload(
                                  e as unknown as React.ChangeEvent<HTMLInputElement>
                                );
                              input.click();
                            }}
                          >
                            <div className="flex flex-row items-center justify-center gap-2.5">
                              <span className="text-[var(--red)] underline">Change File</span>
                            </div>
                          </Button>
                        </div>
                      </div>
                      {isLoading && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between">
                            <div className="h-2 w-full rounded-full bg-[var(--input-border-default)]">
                              <div
                                className="h-2 rounded-full bg-[var(--nav-text-default)]"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                            <span className="text-sm text-[var(--dark-grey)]">
                              {uploadProgress}%
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-[var(--dark-grey)]">
                    <span>File type allowed: XLS, XLSX</span>
                    <span>Maximum size: 5 MB</span>
                  </div>
                </div>

                {/* Import Template Section */}
                <div className="flex items-center justify-between rounded-xl bg-[var(--input-border-default)] p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6">
                        <ExcelIcon />
                      </div>
                      <span className="text-sm font-medium">Import Template</span>
                    </div>
                    <p className="text-sm text-[var(--dark-grey)]">
                      You can download the attached example and use them as a starting point for
                      your own file.
                    </p>
                  </div>
                  <a href="/demo_import_event/demo.xlsx" download>
                    <Button variant="outline" className="border-input-border-default">
                      <Download />
                    </Button>
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-4 px-10 py-6">
            {/* <Button
              variant="outline"
              className="border-red text-red"
              onClick={() => {
                setIsOpen(false);
              }}
            >
              Cancel
            </Button> */}
            {isFailed == false && isSuccess == false && (
              <Button
                onClick={handleCreateAllEvent}
                disabled={isCreating || isSuccess || !selectedFile || isFailed}
              >
                {isCreating ? "Importing..." : isSuccess ? "Imported" : "Import File"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
