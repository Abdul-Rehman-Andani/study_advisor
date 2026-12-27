import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@clerk/clerk-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9001'

export interface GradeItem {
  _id: string
  clerkId: string
  courseId: {
    _id: string
    name: string
  } | string
  credits: number
  obtainedMarks: number
  totalMarks: number
  createdAt?: string
  updatedAt?: string
}

export interface GradePayload {
  courseId: string
  credits: number
  obtainedMarks: number
  totalMarks: number
}

// 1. GET all grades
export const useGrades = () => {
  const { getToken } = useAuth()

  return useQuery<GradeItem[]>({
    queryKey: ['grades'],
    queryFn: async () => {
      const token = await getToken()
      const res = await fetch(`${API_URL}/api/grades`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) throw new Error('Failed to fetch grades')
      const json = await res.json()
      return json.data
    },
  })
}

// 2. CREATE a grade
export const useCreateGrade = () => {
  const { getToken } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: GradePayload) => {
      const token = await getToken()
      const res = await fetch(`${API_URL}/api/grades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('Failed to create grade')
      const json = await res.json()
      return json.data as GradeItem
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] })
    },
  })
}

// 3. EDIT a grade
export const useEditGrade = () => {
  const { getToken } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: Partial<GradePayload>
    }) => {
      const token = await getToken()
      const res = await fetch(`${API_URL}/api/grades/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Failed to update grade')
      const json = await res.json()
      return json.data as GradeItem
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] })
    },
  })
}

// 4. DELETE a grade
export const useDeleteGrade = () => {
  const { getToken } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const token = await getToken()
      const res = await fetch(`${API_URL}/api/grades/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) throw new Error('Failed to delete grade')
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grades'] })
    },
  })
}