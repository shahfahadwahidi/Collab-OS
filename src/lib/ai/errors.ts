export type AIErrorCode =
  | "configuration"
  | "rate_limit"
  | "upstream"
  | "invalid_output"
  | "timeout";

export class AIServiceError extends Error {
  constructor(
    message: string,
    readonly code: AIErrorCode,
    readonly retryable = false,
  ) {
    super(message);
    this.name = "AIServiceError";
  }
}
