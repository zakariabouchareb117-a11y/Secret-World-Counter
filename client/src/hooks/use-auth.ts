import { useMutation } from "@tanstack/react-query";
import { api, type InsertNote } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// We'll treat auth state locally since there's no /api/me in the spec
// But we still hit the API for login validation
export function useLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (credentials: z.infer<typeof api.auth.login.input>) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Incorrect email or password");
        throw new Error("Login failed");
      }
      return api.auth.login.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // In a real app we'd use a context, but for this simple flow:
      localStorage.setItem("isAuthenticated", "true");
      setLocation("/dashboard");
      toast({
        title: "Welcome Back! 💙",
        description: "Entering our secret world...",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: error.message,
      });
    },
  });
}
