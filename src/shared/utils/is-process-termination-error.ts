export const isProcessTerminationError = (error: any): error is { signal: string; exitCode: number } =>
  error && typeof error === "object" && "signal" in error && typeof error.signal === "string" && error.signal.length > 0 && "exitCode" in error && typeof error.exitCode === "number";
