export const MAX_IMAGE_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_SIZE_LABEL = "2 MB";

export function isImageFileTooLarge(file: File): boolean {
  return file.size > MAX_IMAGE_FILE_BYTES;
}
