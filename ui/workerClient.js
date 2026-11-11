export const workers = {
  main: '/workers/main.js'
}

export const decoder = new TextDecoder('utf-8')

let nextId = 1
const pending = new Map()
const listeners = new Set()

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

export function request(type, payload) {
  return new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    window.bridge.writeWorkerIPC(workers.main, JSON.stringify({ id, type, payload }))
  })
}

export function subscribe(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}
