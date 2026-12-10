"use client";

import { toast as sonnerToast } from "sonner";

/**
 * Enterprise Toast wrapper helper. Exposes standard triggers for success, error,
 * warning, and info notifications, backed by the sonner engine.
 */
export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, { description });
  },
  error: (message: string, description?: string) => {
    sonnerToast.error(message, { description });
  },
  info: (message: string, description?: string) => {
    sonnerToast.info(message, { description });
  },
  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, { description });
  },
  default: (message: string, description?: string) => {
    sonnerToast(message, { description });
  },
  custom: sonnerToast,
};
