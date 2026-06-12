/**
 * Re-export useAuth from AuthContext
 * This maintains compatibility with existing code
 */
export { useAuth } from "@/contexts/AuthContext";

// Use the original queryClient from lib/queryClient.ts which properly handles admin headers
import { apiRequest } from "@/lib/queryClient";

// Simple wrapper to maintain compatibility with existing code
export const authenticatedApiRequest = async (
  method: string,
  url: string,
  data?: unknown
) => {
  return apiRequest(method, url, data);
};
