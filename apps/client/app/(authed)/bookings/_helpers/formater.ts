export function formatNumber(number: number) {
  // Check if number is an integer
  if (Number.isInteger(number)) {
    return number.toString();
  }

  // If decimal, round to 1 decimal place
  return number.toFixed(1);
}
