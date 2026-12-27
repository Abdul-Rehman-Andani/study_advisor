import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useModalStore } from '../store/modalStore'
import { useCreateCourse } from '../hooks/courses/useCreateCourse'
import { useEditCourse } from '../hooks/courses/useEditCourse'

interface CourseToEdit {
  _id: string
  title: string
  category: string
}

interface CourseModalProps {
  courseToEdit?: CourseToEdit | null
  onClose?: () => void
}

const CourseModal = ({ courseToEdit, onClose }: CourseModalProps) => {
  const { courseModalOpen, closeCourseModal } = useModalStore()
  const { mutate: createCourse, isPending: isCreating } = useCreateCourse()
  const { mutate: editCourse, isPending: isEditing } = useEditCourse()

  const [title, setTitle] = useState('')
  const [tag, setTag] = useState('')

  const isEditMode = Boolean(courseToEdit)
  const isPending = isCreating || isEditing

  // Pre-fill form when editing, clear when creating
  useEffect(() => {
    if (courseToEdit) {
      setTitle(courseToEdit.title)
      setTag(courseToEdit.category)
    } else {
      setTitle('')
      setTag('')
    }
  }, [courseToEdit, courseModalOpen])

  if (!courseModalOpen) return null

  const handleClose = () => {
    setTitle('')
    setTag('')
    onClose?.()
    closeCourseModal()
  }

  const handleSave = () => {
    if (!title.trim()) return

    const category = tag.trim().toUpperCase() || 'GENERAL'

    if (isEditMode && courseToEdit) {
      editCourse(
        { courseId: courseToEdit._id, title: title.trim(), category },
        { onSuccess: handleClose }
      )
    } else {
      createCourse(
        { title: title.trim(), category },
        { onSuccess: handleClose }
      )
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div className='absolute inset-0 bg-black/40' onClick={handleClose} />
      <div className='relative w-full max-w-lg bg-white rounded-3xl p-6 flex flex-col gap-5 z-10'>

        <div className='flex items-center justify-between'>
          <h2 className='text-xl font-bold text-slate-800'>
            {isEditMode ? 'Edit Course' : 'Add New Course'}
          </h2>
          <button onClick={handleClose} className='text-gray-400 hover:text-gray-600 transition'>
            <X size={20} />
          </button>
        </div>

        <div className='flex flex-col gap-1.5'>
          <label className='text-xs text-gray-500'>Course Name</label>
          <input
            type='text'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='e.g. Data Engineering'
            className='w-full bg-[#fbf8f4] border border-[#e6ddd2] focus:border-[#7a4f2a] rounded-xl px-4 py-3 text-sm text-slate-700 placeholder:text-gray-400 outline-none transition'
          />
        </div>

        <div className='flex flex-col gap-1.5'>
          <label className='text-xs text-gray-500'>Course Category</label>
          <input
            type='text'
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder='Technology / Business / Science'
            className='w-full bg-[#fbf8f4] border border-[#e6ddd2] focus:border-[#7a4f2a] rounded-xl px-4 py-3 text-sm text-slate-700 placeholder:text-gray-400 outline-none transition'
          />
        </div>

        <button
          onClick={handleSave}
          disabled={isPending}
          className='w-full bg-[#7a4f2a] text-white font-bold text-sm py-4 rounded-2xl hover:bg-[#6a3f1a] transition disabled:opacity-50'
        >
          {isPending ? 'Saving...' : isEditMode ? 'Update Course' : 'Save Course'}
        </button>

      </div>
    </div>
  )
}

export default CourseModal