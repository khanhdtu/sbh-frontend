/**
 * Utility function to detect if a URL points to a video file
 * @param url - The URL to check
 * @returns boolean - True if the URL points to a video file
 */
export function isVideoUrl(url: string): boolean {
  const videoExtensions = [".mp4", ".webm", ".ogg", ".mov", ".avi", ".mkv"];
  return videoExtensions.some((ext) => url.toLowerCase().includes(ext));
}

/**
 * Utility function to detect if a File object is a video
 * @param file - The File object to check
 * @returns boolean - True if the file is a video
 */
export function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/");
}
