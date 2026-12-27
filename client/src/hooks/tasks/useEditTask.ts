import api from "../../lib/axios";
import { useAuth } from "@clerk/clerk-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface EditTaskPayload {
  id: string;
  [key: string]: any; // Replace with your exact task fields (e.g., title?: string; completed?: boolean; dueDate?: string;)
}

export const useEditTask = () => {
  const queryClient = useQueryClient();
  const { getToken } = useAuth();

  return useMutation({
    mutationFn: async ({ id, ...updates }: EditTaskPayload) => {
      const token = await getToken();
      const { data } = await api.patch(`/api/tasks/${id}`, updates, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return data.data;
    },
    onSuccess: (_data, variables) => {
      // Refresh the tasks list automatically
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      // Refresh individual task if cached by ID
      queryClient.invalidateQueries({ queryKey: ["tasks", variables.id] });
    },
  });
};