import api from "../../lib/axios";
import { useAuth } from "@clerk/clerk-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface EditCoursePayload {
  courseId: string;
  title?: string;
  category?: string;
}

export const useEditCourse = () => {
  const queryClient = useQueryClient();
  const { getToken } = useAuth();

  return useMutation({
    mutationFn: async ({ courseId, title, category }: EditCoursePayload) => {
      const token = await getToken();
      const response = await api.patch(
        `/api/courses/${courseId}`,
        { title, category },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response.data;
    },
    onSuccess: (_data, variables) => {
      // Refresh the courses list
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      // Also refresh the individual course query if you cache it by ID
      queryClient.invalidateQueries({ queryKey: ["courses", variables.courseId] });
    },
  });
};