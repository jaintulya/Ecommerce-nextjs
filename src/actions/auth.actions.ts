"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validations/auth";
import { ActionState, formatZodErrors } from "@/lib/validations/common";

export async function registerUserAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  void _prevState;

  const raw = {
    name: formData.get("name")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    confirmPassword: formData.get("confirmPassword")?.toString() ?? "",
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = formatZodErrors(parsed.error);
    return {
      success: false,
      message: "Please correct the highlighted fields.",
      errors: fieldErrors,
      fieldErrors,
      data: { name: raw.name, email: raw.email },
    };
  }

  try {
    await connectToDatabase();

    const existing = await User.findOne({ email: parsed.data.email }).lean();
    if (existing) {
      return {
        success: false,
        message: "An account with this email address already exists.",
        fieldErrors: { email: ["Email address is already registered."] },
        errors: { email: ["Email address is already registered."] },
        data: { name: raw.name, email: raw.email },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    // Role is strictly fixed to USER on self-registration
    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
      role: "USER",
      wishlist: [],
    });

    return {
      success: true,
      message: "Account created successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }
}
