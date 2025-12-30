import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Sửa lại để đảm bảo truyền đúng tham số vào clsx
export function cn(...inputs) {
  return twMerge(clsx(...inputs)); // Truyền các tham số rời vào clsx
}