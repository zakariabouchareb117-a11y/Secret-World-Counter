import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertWish } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useWishes() {
  return useQuery({
    queryKey: [api.wishes.list.path],
    queryFn: async () => {
      const res = await fetch(api.wishes.list.path);
      if (!res.ok) throw new Error("Failed to fetch wishes");
      return api.wishes.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateWish() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertWish) => {
      const res = await fetch(api.wishes.create.path, {
        method: api.wishes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create wish");
      return api.wishes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.wishes.list.path] });
      toast({ title: "Wish Made", description: "May it come true soon! ⭐" });
    },
  });
}

export function useToggleWish() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.wishes.toggle.path, { id });
      const res = await fetch(url, {
        method: api.wishes.toggle.method,
      });
      if (!res.ok) throw new Error("Failed to toggle wish");
      return api.wishes.toggle.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.wishes.list.path] });
      toast({ title: "Status Updated", description: "Wish updated successfully!" });
    },
  });
}
