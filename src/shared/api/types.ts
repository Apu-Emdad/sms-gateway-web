/** Shape of every API response, success or error. */
export interface Result<T = unknown> {
  status: number;
  message: string;
  data: T;
  error?: string;
  context?: string;
}
