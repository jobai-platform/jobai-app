import { z } from "zod";
import type {
  AuthRepository,
  RequestPasswordResetInput,
  ResetPasswordInput,
} from "@/domain/auth/auth-repository";

const requestPasswordResetSchema = z.object({
  email: z.string().email(),
});

const passwordSchema = z
  .string()
  .min(12)
  .regex(/[A-Z]/)
  .regex(/\d/)
  .regex(/[^A-Za-z0-9]/);

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
});

export class RequestPasswordResetUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(input: RequestPasswordResetInput): Promise<void> {
    const parsed = requestPasswordResetSchema.parse(input);

    try {
      await this.authRepository.requestPasswordReset(parsed);
    } catch {
      // Password recovery must not reveal account existence or delivery state.
    }
  }
}

export class ResetPasswordUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const parsed = resetPasswordSchema.parse(input);
    await this.authRepository.resetPassword(parsed);
  }
}
