import { timeAgo, timeLeft } from '../../utils/date.js'
import { useCopy } from './hooks/useCopy.js'
import { useExpiry } from './hooks/useExpiry.js'
import styles from './styles.module.css'

export const EntryItem = ({ entry, now, onRemove }) => {
  const { copy, label } = useCopy(entry.text)
  const { expires, left, urgent, percent } = useExpiry(entry, now)

  return (
    <li className={`${styles.item} ${urgent ? styles.urgent : ''}`}>
      <p className={styles.text}>{entry.text}</p>
      <div className={styles.footer}>
        <span className={styles.time}>
          {timeAgo(entry.createdAt, now)}
          {expires && <span className={styles.expires}> · expires in {timeLeft(left)}</span>}
        </span>
        <button className={styles.action} onClick={copy}>
          {label}
        </button>
        <button className={`${styles.action} ${styles.danger}`} onClick={() => onRemove(entry.key)}>
          Delete
        </button>
      </div>
      {expires && <div className={styles.bar} style={{ width: `${percent}%` }} />}
    </li>
  )
}
