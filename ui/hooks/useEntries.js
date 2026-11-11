import { useEffect, useState } from 'react'
import { request, subscribe } from '../workerClient.js'

export const useEntries = () => {
  const [entries, setEntries] = useState([])
  const [status, setStatus] = useState('loading') // ready, loading, error

  const load = async () => {
    try {
      let list = await request('list')

      list = list.map((item) => {
        const { key, value } = item

        return {
          key,
          ...JSON.parse(value)
        }
      })

      setEntries(list.sort((a, b) => b.createdAt - a.createdAt))
      setStatus('ready')
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  const add = async (text) => {
    await request('add', {
      key: crypto.randomUUID(),
      value: JSON.stringify({ text, createdAt: Date.now() })
    })
  }

  const remove = async (key) => {
    await request('remove', { key })
  }

  useEffect(() => {
    load()
    const unsubscribe = subscribe((message) => {
      if (message.type === 'update') {
        load()
      }
    })

    return unsubscribe
  }, [])

  return { entries, status, load, add, remove }
}
