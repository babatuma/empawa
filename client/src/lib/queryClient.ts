import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    const error = new Error(`${res.status}: ${text}`);
    console.error('❌ API Error:', error.message);
    throw error;
  }
}

// Production authentication system - replaces emergency admin session
function getAuthToken(): string | null {
  // Check localStorage first
  const token = localStorage.getItem('auth-token');
  if (token) {
    return token;
  }
  
  // Check cookies as fallback
  const cookies = document.cookie.split(';');
  const authCookie = cookies.find(c => c.trim().startsWith('auth-token='));
  if (authCookie) {
    return authCookie.split('=')[1];
  }
  
  return null;
}

export async function apiRequest(
  url: string,
  methodOrOptions?: string | { method?: string; body?: unknown },
  body?: unknown,
): Promise<Response> {
  // Handle both call patterns: apiRequest(url, method, body) and apiRequest(url, {method, body})
  let method: string;
  let data: unknown;
  
  if (typeof methodOrOptions === 'string') {
    // Legacy pattern: apiRequest(url, method, body)
    method = methodOrOptions;
    data = body;
  } else {
    // Object pattern: apiRequest(url, {method, body})
    method = methodOrOptions?.method || 'GET';
    data = methodOrOptions?.body;
  }
  const authToken = getAuthToken();
  
  let headers: Record<string, string> = {
    ...(data ? { "Content-Type": "application/json" } : {}),
    ...(authToken ? { "Authorization": `Bearer ${authToken}` } : {}),
  };
  
  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok && res.status === 401) {
    // Clear invalid auth token
    localStorage.removeItem("auth-token");
    
    // Redirect to login if on admin route
    if (url.includes('/api/admin/')) {
      console.log('❌ Authentication required, redirecting to login');
      // The auth store will handle this via useAuthStore
    }
  }

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const authToken = getAuthToken();
    const url = queryKey.join("/") as string;
    
    let headers: Record<string, string> = authToken ? {
      "Authorization": `Bearer ${authToken}`,
    } : {};
    
    const res = await fetch(url, {
      credentials: "include",
      headers,
    });

    if (res.status === 401) {
      localStorage.removeItem("auth-token");
      
      if (unauthorizedBehavior === "throw") {
        throw new Error(`Authentication required for ${url}`);
      }
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes default for all routes
      retry: (failureCount, error) => {
        // Don't retry on auth errors
        if (error.message.includes('Authentication required') || error.message.includes('401')) {
          return false;
        }
        return failureCount < 3;
      },
      throwOnError: false, // Don't throw errors, let components handle them
    },
    mutations: {
      retry: false,
      throwOnError: true,
    },
  },
});

// Production authentication - emergency admin system removed
export const AdminAuthContext = {
  isAuthenticated: false,
  sessionId: null,
  error: 'Emergency admin system removed - use proper login',
};

// Legacy function - redirects to proper authentication
export async function bootstrapAdminAuth(): Promise<boolean> {
  console.warn('⚠️  bootstrapAdminAuth is deprecated - use proper authentication system');
  return false;
}
