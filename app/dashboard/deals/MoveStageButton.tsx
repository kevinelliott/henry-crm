'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function MoveStageButton({
  dealId,
  stage,
  label,
  primary,
}: {
  dealId: string
  stage: string
  label: string
  primary?: boolean
}) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleMove = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      await supabase.from('deals').update({ stage }).eq('id', dealId)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleMove}
      disabled={loading}
      className={`flex-1 text-xs py-1 px-2 rounded font-medium transition-colors disabled:opacity-50 ${
        primary
          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      {loading ? '...' : label}
    </button>
  )
}
