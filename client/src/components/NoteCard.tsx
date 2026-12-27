import { ChevronRight, FileText, Trash2 } from 'lucide-react'
import { useDeleteNote } from '../hooks/notes/useDeleteNote' // adjust path if needed

interface NoteCardProps {
  id: string
  title: string
  type: string
  fileUrl?: string
}

const NoteCard = ({ id, title, type, fileUrl }: NoteCardProps) => {
  const { mutate: deleteNote, isPending } = useDeleteNote()

  const handleClick = () => {
    if (fileUrl) {
      window.open(fileUrl, '_blank')
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!id) return
    deleteNote(id)
  }

  return (
    <div
      onClick={handleClick}
      className='bg-white rounded-2xl border border-[#f0e6da] p-4 flex items-center gap-4 cursor-pointer hover:bg-[#faf7f3] transition'
    >
      <div className='w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0'>
        <FileText size={22} className='text-red-400' />
      </div>
      <div className='flex-1'>
        <h3 className='font-semibold text-slate-800 text-sm'>{title}</h3>
        <p className='text-xs text-gray-400 mt-0.5'>{type}</p>
      </div>
      <div className='flex items-center gap-2'>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className='p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 disabled:opacity-50 transition'
          aria-label='Delete note'
        >
          <Trash2 size={16} />
        </button>
        <ChevronRight size={18} className='text-gray-400' />
      </div>
    </div>
  )
}

export default NoteCard