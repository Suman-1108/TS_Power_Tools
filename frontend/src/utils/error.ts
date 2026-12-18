import axios from 'axios';
import type { ApiErrorPayload } from '@/interfaces';

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    if (!error.response) {
      return 'Unable to reach the server. Please check if the backend API is running.';
    }
    const data = error.response.data;
    if (data?.message) {
      return data.message;
    }
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.message).join(', ');
    }
    if (error.response.status === 401) {
      return 'Your session has expired. Please log in again.';
    }
    if (error.response.status === 403) {
      return 'You do not have permission to perform this action.';
    }
    if (error.response.status === 404) {
      return 'The requested resource was not found.';
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
