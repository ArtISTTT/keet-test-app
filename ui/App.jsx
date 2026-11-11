import { useEntries } from './hooks/useEntries.js'
import { Header } from './components/Header/index.js'
import { EntryForm } from './components/EntryForm/index.js'
import { EntryList } from './components/EntryList/index.js'
import styles from './App.module.css'

export const App = () => {
  const { entries, status, add, remove } = useEntries()

  return (
    <div className={styles.app}>
      <Header />
      <EntryForm onAdd={add} />
      <EntryList entries={entries} status={status} onRemove={remove} />
    </div>
  )
}
