import { useEffect, useRef, useState } from 'react'
import { timeAgo } from '../../utils/date.js'
import styles from './styles.module.css'

const COPY_LABELS = { idle: 'Copy', copied: 'Copied', failed: 'Failed' }

export const EntryItem = ({ entry, now, onRemove }) => {
  const [copyState, setCopyState] = useState('idle')
  const timer = useRef(null)

  useEffect(() => {
    return () => clearTimeout(timer.current)
  }, [])

  const onCopy = async () => {
    let result = 'copied'

    try {
      await navigator.clipboard.writeText(entry.text)
    } catch (error) {
      console.error(error)
      result = 'failed'
    }

    setCopyState(result)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopyState('idle'), 1500)
  }

  return (
    <li className={styles.item}>
      <p className={styles.text}>{entry.text}</p>
      <div className={styles.footer}>
        <span className={styles.time}>{timeAgo(entry.createdAt, now)}</span>
        <button className={styles.action} onClick={onCopy}>
          {COPY_LABELS[copyState]}
        </button>
        <button className={`${styles.action} ${styles.danger}`} onClick={() => onRemove(entry.key)}>
          Delete
        </button>
      </div>
    </li>
  )
}
