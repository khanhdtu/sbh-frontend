import { parse, format } from "date-fns";

/**
 * Converts 12-hour time format (AM/PM) to 24-hour format using date-fns
 * @param time12h - Time in 12-hour format (e.g., "6:00 PM", "12:30 AM", "9:45 PM")
 * @returns Time in 24-hour format (e.g., "18:00", "00:30", "21:45")
 */
export function to24Hours(time12h: string): string {
  try {
    // Handle empty or invalid input
    if (!time12h || typeof time12h !== 'string') {
      return "00:00";
    }

    // Clean the input
    const cleanTime = time12h.trim();

    // Parse the 12-hour time format using date-fns
    // We'll use a base date (today) and parse the time
    const today = new Date();
    const dateWithTime = parse(cleanTime, "h:mm a", today);

    // Format to 24-hour format
    return format(dateWithTime, "HH:mm");
  } catch (error) {
    // If parsing fails, return default
    console.warn('error at admin/app/utils/to24Hours.ts', error);
    return "00:00";
  }
}

/**
 * Converts 24-hour time format to 12-hour format (AM/PM) using date-fns
 * @param time24h - Time in 24-hour format (e.g., "18:00", "00:30", "21:45")
 * @returns Time in 12-hour format (e.g., "6:00 PM", "12:30 AM", "9:45 PM")
 */
export function to12Hours(time24h: string): string {
  try {
    // Handle empty or invalid input
    if (!time24h || typeof time24h !== 'string') {
      return "12:00 AM";
    }

    // Clean the input
    const cleanTime = time24h.trim();

    // Parse the 24-hour time format using date-fns
    const today = new Date();
    const dateWithTime = parse(cleanTime, "HH:mm", today);

    // Format to 12-hour format
    return format(dateWithTime, "h:mm a");
  } catch (error) {
    // If parsing fails, return default
    console.warn('error at admin/app/utils/to24Hours.ts', error);
    return "12:00 AM";
  }
}
