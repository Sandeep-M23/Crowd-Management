import { toast } from 'sonner';

// Surfaces a failed call as a toast without ever echoing request data or tokens
export const handleError = (error: unknown, fallback = 'Something went wrong') => {
  const message =
    (error as { response?: { data?: { errorMessage?: string; message?: string } } })?.response?.data
      ?.errorMessage ??
    (error as { response?: { data?: { message?: string } } })?.response?.data?.message ??
    fallback;

  toast.error(message);
};
