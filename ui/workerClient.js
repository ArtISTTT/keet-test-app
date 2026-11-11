const workers = {
  main: '/workers/main.js'
}

const decoder = new TextDecoder('utf-8')

const REQUEST_TIMEOUT = 10000

let nextId = 1
const pending = new Map()
const listeners = new Set()

export function request(type, payload) {
  return new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })

    setTimeout(() => {
      if (!pending.delete(id)) return
      reject(new Error(`Request "${type}" timed out`))
    }, REQUEST_TIMEOUT)
    window.bridge.writeWorkerIPC(workers.main, JSON.stringify({ id, type, payload }))
  })
}

function handleMessage(data) {
  const decoded = decoder.decode(data)
  let parsedMessage

  try {
    parsedMessage = JSON.parse(decoded)
  } catch (error) {
    return
  }

  const { id, ok, result, error } = parsedMessage

  if (id) {
    const promise = pending.get(id)

    if (!promise) return

    pending.delete(id)

    if (ok) {
      promise.resolve(result)
    } else {
      promise.reject(new Error(error))
    }

    return
  }

  return listeners.forEach((listener) => listener(parsedMessage))
}

export function connect() {
  window.bridge.startWorker(workers.main)

  return window.bridge.onWorkerIPC(workers.main, handleMessage)
}

export function subscribe(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}
