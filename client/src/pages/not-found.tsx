import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

export default function NotFound() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  
  useEffect(() => {
    // Don't redirect admin users inappropriately - let them stay on admin routes
    if (user?.role === 'admin' && location.startsWith('/admin')) {
      return; // Stay on admin route, don't redirect
    }
    
    // For non-admin users or non-admin routes, redirect to prices as per build spec
    setLocation("/prices");
  }, [setLocation, location, user]);

  return null;
}
