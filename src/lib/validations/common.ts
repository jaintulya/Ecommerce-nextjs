import { z } from "zod";

export interface ActionState<T = unknown> {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  fieldErrors?: Record<string, string[]>;
  data?: T;
  productId?: string;
  orderId?: string;
  timestamp?: string;
}

export const initialActionState: ActionState = {
  success: false,
  message: "",
  errors: {},
  fieldErrors: {},
};

export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] ? String(issue.path[0]) : "general";
    if (!errors[field]) {
      errors[field] = [];
    }
    errors[field].push(issue.message);
  }
  return errors;
}
