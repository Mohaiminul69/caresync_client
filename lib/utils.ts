import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const taka = new Intl.NumberFormat("en-IN");

export function formatTaka(amount: number) {
  return `৳${taka.format(amount)}`;
}
