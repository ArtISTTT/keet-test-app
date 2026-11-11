import { useNow } from '../../hooks/useNow.js'
import { EntryItem } from '../EntryItem/index.js'
import styles from './styles.module.css'

export const EntryList = ({ entries, status, onRemove }) => {
  const now = useNow(1000)

  if (status === 'loading') return <p className={styles.status}>Loading</p>
  if (status === 'error') return <p className={styles.status}>Failed to load</p>
  if (entries.length === 0) return <p className={styles.status}>Nothing here yet</p>

  return (
    <ul className={styles.list}>
      {entries.map((entry) => (
        <EntryItem key={entry.key} entry={entry} now={now} onRemove={onRemove} />
      ))}
    </ul>
  )
}
