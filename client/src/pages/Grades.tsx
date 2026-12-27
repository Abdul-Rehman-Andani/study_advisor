import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@clerk/clerk-react'
import { Plus, Trash2, Calculator, Pencil, Check, X } from 'lucide-react'
import {
  useGrades,
  useCreateGrade,
  useEditGrade,
  useDeleteGrade,
  type GradeItem,
} from '../hooks/grades/useGrades'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9001'

interface CourseOption {
  _id: string
  name?: string
  title?: string
}

const getGradePoint = (percentage: number) => {
  if (percentage >= 85) return { letter: 'A', point: 4.0 }
  if (percentage >= 80) return { letter: 'A-', point: 3.7 }
  if (percentage >= 75) return { letter: 'B+', point: 3.3 }
  if (percentage >= 70) return { letter: 'B', point: 3.0 }
  if (percentage >= 65) return { letter: 'B-', point: 2.7 }
  if (percentage >= 60) return { letter: 'C+', point: 2.3 }
  if (percentage >= 55) return { letter: 'C', point: 2.0 }
  if (percentage >= 50) return { letter: 'D', point: 1.0 }
  return { letter: 'F', point: 0.0 }
}

const Grades = () => {
  const { getToken } = useAuth()

  const { data: grades = [], isLoading: loadingGrades } = useGrades()
  const createGrade = useCreateGrade()
  const editGrade = useEditGrade()
  const deleteGrade = useDeleteGrade()

  const { data: courses = [], isLoading: loadingCourses } = useQuery<CourseOption[]>({
    queryKey: ['courses'],
    queryFn: async () => {
      const token = await getToken()
      const res = await fetch(`${API_URL}/api/courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) throw new Error('Failed to fetch courses')
      const json = await res.json()
      return json.data ?? json
    },
  })

  // Add form state (strings so inputs can be cleared completely)
  const [courseId, setCourseId] = useState('')
  const [credits, setCredits] = useState('')
  const [obtainedMarks, setObtainedMarks] = useState('')
  const [totalMarks, setTotalMarks] = useState('100')
  const [errorMsg, setErrorMsg] = useState('')

  // Edit row state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCredits, setEditCredits] = useState('')
  const [editObtained, setEditObtained] = useState('')
  const [editTotal, setEditTotal] = useState('')

  const getCourseIdString = (item: GradeItem) =>
    typeof item.courseId === 'object' && item.courseId !== null
      ? item.courseId._id
      : item.courseId

  // Filter out courses that already have a grade
  const addedCourseIds = new Set(grades.map(getCourseIdString))
  const availableCourses = courses.filter((c) => !addedCourseIds.has(c._id))

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!courseId || !credits || !obtainedMarks || !totalMarks) return

    if (addedCourseIds.has(courseId)) {
      setErrorMsg('This course has already been added.')
      return
    }

    createGrade.mutate(
      {
        courseId,
        credits: Number(credits),
        obtainedMarks: Number(obtainedMarks),
        totalMarks: Number(totalMarks),
      },
      {
        onSuccess: () => {
          setCourseId('')
          setCredits('')
          setObtainedMarks('')
          setTotalMarks('100')
        },
        onError: () => {
          setErrorMsg('Could not add course grade. Please try again.')
        },
      }
    )
  }

  const startEdit = (item: GradeItem) => {
    setEditingId(item._id)
    setEditCredits(String(item.credits))
    setEditObtained(String(item.obtainedMarks))
    setEditTotal(String(item.totalMarks))
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  const saveEdit = (id: string) => {
    if (!editCredits || !editObtained || !editTotal) return

    editGrade.mutate(
      {
        id,
        data: {
          credits: Number(editCredits),
          obtainedMarks: Number(editObtained),
          totalMarks: Number(editTotal),
        },
      },
      {
        onSuccess: () => {
          setEditingId(null)
        },
      }
    )
  }

  const getCourseLabel = (item: GradeItem) => {
    if (typeof item.courseId === 'object' && item.courseId !== null) {
      return item.courseId.name || (item.courseId as { title?: string }).title || 'Course'
    }
    const found = courses.find((c) => c._id === item.courseId)
    return found?.name || found?.title || 'Course'
  }

  const totalCredits = grades.reduce((sum, g) => sum + (Number(g.credits) || 0), 0)
  const totalPoints = grades.reduce((sum, g) => {
    const pct = g.totalMarks > 0 ? (g.obtainedMarks / g.totalMarks) * 100 : 0
    return sum + getGradePoint(pct).point * (Number(g.credits) || 0)
  }, 0)
  const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00'

  return (
    <div className='p-4 sm:p-8 max-w-5xl mx-auto flex flex-col gap-6'>
      {/* Header */}
      <div>
        <p className='text-sm text-[#a89080]'>My Learning</p>
        <h1 className='text-3xl font-bold text-slate-800'>GPA Calculator</h1>
      </div>

      {/* Summary Cards */}
      <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
        <div className='bg-white rounded-2xl border border-[#f0e6da] p-4'>
          <p className='text-xs text-[#a89080] font-semibold uppercase'>Current GPA</p>
          <p className='text-2xl font-bold text-[#7a4f2a] mt-1'>{gpa}</p>
        </div>
        <div className='bg-white rounded-2xl border border-[#f0e6da] p-4'>
          <p className='text-xs text-[#a89080] font-semibold uppercase'>Total Credits</p>
          <p className='text-2xl font-bold text-slate-800 mt-1'>{totalCredits}</p>
        </div>
        <div className='bg-white rounded-2xl border border-[#f0e6da] p-4 col-span-2 sm:col-span-1'>
          <p className='text-xs text-[#a89080] font-semibold uppercase'>Courses</p>
          <p className='text-2xl font-bold text-slate-800 mt-1'>{grades.length}</p>
        </div>
      </div>

      {/* Add Course Form */}
      <form
        onSubmit={handleAddCourse}
        className='bg-white rounded-2xl border border-[#f0e6da] p-4 flex flex-col gap-3'
      >
        <p className='text-xs font-bold tracking-widest text-gray-400 uppercase px-1'>
          Add Course Grade
        </p>

        <div className='grid grid-cols-2 sm:grid-cols-12 gap-3 items-center'>
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value)
              setErrorMsg('')
            }}
            required
            className='col-span-2 sm:col-span-4 bg-[#faf7f3] rounded-lg px-3 py-2.5 text-sm text-slate-700 outline-none border border-[#f0e6da]'
          >
            <option value=''>
              {loadingCourses
                ? 'Loading courses...'
                : availableCourses.length === 0
                  ? 'All courses added'
                  : 'Select a course'}
            </option>
            {availableCourses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.name || course.title}
              </option>
            ))}
          </select>

          <input
            type='number'
            min={1}
            max={6}
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            placeholder='Credits'
            required
            className='sm:col-span-2 bg-[#faf7f3] rounded-lg px-3 py-2 text-sm text-slate-700 outline-none border border-[#f0e6da]'
          />

          <input
            type='number'
            min={0}
            value={obtainedMarks}
            onChange={(e) => setObtainedMarks(e.target.value)}
            placeholder='Obtained'
            required
            className='sm:col-span-2 bg-[#faf7f3] rounded-lg px-3 py-2 text-sm text-slate-700 outline-none border border-[#f0e6da]'
          />

          <input
            type='number'
            min={1}
            value={totalMarks}
            onChange={(e) => setTotalMarks(e.target.value)}
            placeholder='Total'
            required
            className='sm:col-span-2 bg-[#faf7f3] rounded-lg px-3 py-2 text-sm text-slate-700 outline-none border border-[#f0e6da]'
          />

          <button
            type='submit'
            disabled={createGrade.isPending || !courseId || availableCourses.length === 0}
            className='col-span-2 sm:col-span-2 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#7a4f2a] text-white text-sm font-semibold hover:bg-[#6a3f1a] disabled:opacity-50 transition'
          >
            <Plus size={16} />
            {createGrade.isPending ? 'Adding...' : 'Add Course'}
          </button>
        </div>

        {errorMsg && <p className='text-xs text-red-500 px-1'>{errorMsg}</p>}
      </form>

      {/* Saved Grades List */}
      <div className='bg-white rounded-2xl border border-[#f0e6da] p-4 flex flex-col gap-3'>
        <div className='hidden sm:grid grid-cols-12 gap-3 text-[11px] font-bold tracking-widest text-gray-400 uppercase px-2'>
          <span className='col-span-4'>Course</span>
          <span className='col-span-2'>Credits</span>
          <span className='col-span-2'>Obtained</span>
          <span className='col-span-1'>Total</span>
          <span className='col-span-2'>Grade</span>
          <span className='col-span-1 text-right'>Actions</span>
        </div>

        {loadingGrades ? (
          <p className='text-sm text-gray-400 text-center py-8'>Loading grades...</p>
        ) : grades.length === 0 ? (
          <div className='flex flex-col items-center gap-2 py-8 text-gray-400'>
            <Calculator size={24} />
            <p className='text-sm'>Select a course above and click Add Course</p>
          </div>
        ) : (
          grades.map((item) => {
            const isEditing = editingId === item._id
            const previewObt = isEditing ? Number(editObtained) || 0 : item.obtainedMarks
            const previewTot = isEditing ? Number(editTotal) || 0 : item.totalMarks
            const pct = previewTot > 0 ? (previewObt / previewTot) * 100 : 0
            const { letter, point } = getGradePoint(pct)

            return (
              <div
                key={item._id}
                className='grid grid-cols-2 sm:grid-cols-12 gap-3 items-center bg-[#faf7f3] p-3 rounded-xl'
              >
                <span className='col-span-2 sm:col-span-4 text-sm font-medium text-slate-800 truncate'>
                  {getCourseLabel(item)}
                </span>

                {isEditing ? (
                  <>
                    <input
                      type='number'
                      min={1}
                      max={6}
                      value={editCredits}
                      onChange={(e) => setEditCredits(e.target.value)}
                      className='sm:col-span-2 bg-white rounded-lg px-2 py-1.5 text-sm text-slate-700 outline-none border border-[#e5d8c8]'
                    />
                    <input
                      type='number'
                      min={0}
                      value={editObtained}
                      onChange={(e) => setEditObtained(e.target.value)}
                      className='sm:col-span-2 bg-white rounded-lg px-2 py-1.5 text-sm text-slate-700 outline-none border border-[#e5d8c8]'
                    />
                    <input
                      type='number'
                      min={1}
                      value={editTotal}
                      onChange={(e) => setEditTotal(e.target.value)}
                      className='sm:col-span-1 bg-white rounded-lg px-2 py-1.5 text-sm text-slate-700 outline-none border border-[#e5d8c8]'
                    />
                  </>
                ) : (
                  <>
                    <span className='sm:col-span-2 text-sm text-slate-600'>
                      {item.credits} cr
                    </span>
                    <span className='sm:col-span-2 text-sm text-slate-600'>
                      {item.obtainedMarks}
                    </span>
                    <span className='sm:col-span-1 text-sm text-slate-600'>
                      {item.totalMarks}
                    </span>
                  </>
                )}

                <div className='sm:col-span-2 flex items-center gap-1'>
                  <span className='text-xs font-bold text-[#7a5c3f] bg-[#f5f0e8] px-2 py-1 rounded-lg'>
                    {letter}
                  </span>
                  <span className='text-[11px] text-gray-400'>({point})</span>
                </div>

                <div className='sm:col-span-1 flex items-center justify-end gap-2'>
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => saveEdit(item._id)}
                        disabled={editGrade.isPending}
                        className='text-green-600 hover:text-green-700 transition'
                        aria-label='Save grade'
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className='text-gray-400 hover:text-slate-600 transition'
                        aria-label='Cancel edit'
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(item)}
                        className='text-gray-400 hover:text-[#7a4f2a] transition'
                        aria-label='Edit grade'
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => deleteGrade.mutate(item._id)}
                        className='text-gray-300 hover:text-red-400 transition'
                        aria-label='Delete grade'
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Grades