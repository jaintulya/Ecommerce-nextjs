import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits")
    .max(20, "Phone number cannot exceed 20 characters")
    .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters")
    .max(250, "Street address cannot exceed 250 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(80, "City name cannot exceed 80 characters"),
  state: z
    .string()
    .trim()
    .min(2, "State / Province is required")
    .max(80, "State name cannot exceed 80 characters"),
  pincode: z
    .string()
    .trim()
    .min(4, "Postal / Pincode must be at least 4 characters")
    .max(12, "Postal / Pincode cannot exceed 12 characters")
    .regex(/^[A-Za-z0-9\s-]+$/, "Postal / Pincode contains invalid characters"),
});

export type CheckoutFormValues = z.infer<typeof shippingAddressSchema>;
