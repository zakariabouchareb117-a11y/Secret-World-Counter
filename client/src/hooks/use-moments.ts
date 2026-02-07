import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertMoment } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useMoments() {
  return useQuery({
    queryKey: [api.moments.list.path],
    queryFn: async () => {
      const res = await fetch(api.moments.list.path);
      if (!res.ok) throw new Error("Failed to fetch moments");
      return api.moments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMoment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertMoment) => {
      const res = await fetch(api.moments.create.path, {
        method: api.moments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create moment");
      return api.moments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.moments.list.path] });
      toast({ title: "Moment Captured", description: "A new memory stored forever 📸" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Error", description: "Could not save moment" });
    },
  });
}
