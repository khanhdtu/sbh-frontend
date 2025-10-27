function formatDays(daysStr: string): string {
  if (!daysStr) return "";

  const dayList = daysStr.split(",").map((day) => day.trim());

  if (dayList.length === 1) {
    return dayList[0].charAt(0).toUpperCase() + dayList[0].slice(1);
  }

  if (dayList.length === 2) {
    return dayList.map((day) => day.charAt(0).toUpperCase() + day.slice(1)).join(", ");
  }

  // Nếu có 3+ days liên tiếp, hiển thị "Monday to Wednesday"
  const firstDay = dayList[0].charAt(0).toUpperCase() + dayList[0].slice(1);
  const lastDay =
    dayList[dayList.length - 1].charAt(0).toUpperCase() + dayList[dayList.length - 1].slice(1);
  return `${firstDay} to ${lastDay}`;
}

function formatMonths(monthsStr: string): string {
  if (!monthsStr) return "";

  const monthList = monthsStr.split(",").map((month) => month.trim());

  if (monthList.length === 1) {
    return monthList[0].charAt(0).toUpperCase() + monthList[0].slice(1);
  }

  if (monthList.length === 2) {
    return monthList.map((month) => month.charAt(0).toUpperCase() + month.slice(1)).join(", ");
  }

  // Nếu có 3+ months liên tiếp, hiển thị "January to March"
  const firstMonth = monthList[0].charAt(0).toUpperCase() + monthList[0].slice(1);
  const lastMonth =
    monthList[monthList.length - 1].charAt(0).toUpperCase() +
    monthList[monthList.length - 1].slice(1);
  return `${firstMonth} to ${lastMonth}`;
}

export function buildFriendlyDays(days: string, months: string) {
  const formattedDays = formatDays(days);
  const formattedMonths = formatMonths(months);

  if (formattedDays && formattedMonths) {
    return `${formattedDays} in ${formattedMonths}`;
  } else if (formattedDays) {
    return formattedDays;
  } else if (formattedMonths) {
    return formattedMonths;
  }

  return "";
}
