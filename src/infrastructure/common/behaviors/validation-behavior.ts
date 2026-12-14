import { ZodType } from 'zod';
import { toValidationException } from '@/infrastructure/common/exceptions/zod-validation.helper';

export interface UseCase<TInput, TOutput> {
  execute(input: TInput): Promise<TOutput>;
}

// Wraps any use case so DTO validation runs automatically before execute()
export function ValidationBehavior<TInput, TOutput>(
  useCase: UseCase<TInput, TOutput>,
  schema: ZodType<TInput>,
): UseCase<TInput, TOutput> {
  return {
    async execute(input: TInput): Promise<TOutput> {
      const parsed = schema.safeParse(input);

      if (!parsed.success) {
        throw toValidationException(parsed.error);
      }

      // Passes the parsed and sanitized DTO into the actual use case
      return useCase.execute(parsed.data as TInput);
    },
  };
}
