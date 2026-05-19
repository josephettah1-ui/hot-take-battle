'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Flame, ThumbsUp, ThumbsDown } from 'lucide-react'

type Take = {
  id: string
  text: string
  agree_votes: number
  disagree_votes: number
}

export default function Home() {
  const [takes, setTakes] = useState<Take[]>([])
  const [newTake, setNewTake] = useState('')

  async function fetchTakes() {
    const { data } = await supabase
      .from('takes')
      .select('*')
      .order('created_at', { ascending: false })

    setTakes(data || [])
  }

  useEffect(() => {
    fetchTakes()
  }, [])

  async function createTake() {
    if (!newTake.trim()) return

    await supabase.from('takes').insert({
      text: newTake,
    })

    setNewTake('')
    fetchTakes()
  }

  async function vote(id: string, type: 'agree' | 'disagree') {
    const take = takes.find((t) => t.id === id)

    if (!take) return

    const updates = {
      agree_votes:
        type === 'agree'
          ? take.agree_votes + 1
          : take.agree_votes,

      disagree_votes:
        type === 'disagree'
          ? take.disagree_votes + 1
          : take.disagree_votes,
    }

    await supabase
      .from('takes')
      .update(updates)
      .eq('id', id)

    fetchTakes()
  }

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-8">
          <Flame className="text-orange-500" />
          <h1 className="text-4xl font-bold">
            Hot Take Battle
          </h1>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-4 mb-6">
          <textarea
            className="w-full bg-zinc-800 rounded-xl p-3 outline-none resize-none"
            placeholder="Drop your hottest take..."
            value={newTake}
            onChange={(e) => setNewTake(e.target.value)}
          />

          <button
            onClick={createTake}
            className="mt-3 bg-orange-500 hover:bg-orange-600 px-5 py-2 rounded-xl font-semibold"
          >
            Post Take
          </button>
        </div>

        <div className="space-y-4">
          {takes.map((take) => (
            <div
              key={take.id}
              className="bg-zinc-900 rounded-2xl p-5"
            >
              <p className="text-lg mb-4">
                {take.text}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => vote(take.id, 'agree')}
                  className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-xl"
                >
                  <ThumbsUp size={18} />
                  {take.agree_votes}
                </button>

                <button
                  onClick={() => vote(take.id, 'disagree')}
                  className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-xl"
                >
                  <ThumbsDown size={18} />
                  {take.disagree_votes}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}