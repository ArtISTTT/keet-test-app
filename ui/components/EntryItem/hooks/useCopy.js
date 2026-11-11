import { useEffect, useRef, useState } from 'react'

const LABELS = { init: 'Copy', copied: 'Copied', failed: 'Failed' }

export const useCopy = (text) => {
  const [state, setState] = useState('init')
  const timer = useRef(null)

  useEffect(() => {
    return () => clearTimeout(timer.current)
  }, [])

  const copy = async () => {
    let result = 'copied'

    try {
      await navigator.clipboard.writeText(text)
    } catch (error) {
      console.error(error)
      result = 'failed'
    }

    setState(result)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('init'), 1500)
  }

  return { copy, label: LABELS[state] }
}
