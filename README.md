# Stash

A small desktop app for things you need to move around but should not keep: a Wi-Fi password, a one-time code, a link, a snippet. You drop a piece of text in, choose how long it should live, and it removes itself when the time is up.

Built on [Autopass](https://github.com/holepunchto/autopass), starting from the [hello-pear-electron](https://github.com/holepunchto/hello-pear-electron) template.

## The idea

Notes apps and password managers are built to keep things forever. Most of what I actually paste between apps and devices is the opposite: useful for a minute or an hour, and a liability after that.

Stash treats lifetime as part of the entry:

- every entry gets a lifetime when it is created (1 minute, 1 hour, 1 day, or forever), and one hour is the default;
- each card shows how much time is left, with a bar that shrinks, and turns red for the last ten seconds;
- when the time is up the entry is removed from storage, including entries that expired while the app was closed.

Where I would take it next is described in [What I would do next](#what-i-would-do-next).

## Running it

Requirements: Node.js 22+ and npm. I developed and tested on macOS (Apple Silicon) only; the template supports Linux and Windows, but I have not run this app there.

### From source

```sh
npm run install:mac   # on macOS
npm run install:all   # on Linux and Windows

npm run build:ui      # build the React UI into renderer/
npm start
```

For development with hot reload, use two terminals:

```sh
npm run dev
PEAR_DEV_SERVER_URL=http://localhost:5173 npm start
```

Vite reloads only the window. After changing `workers/main.js`, type `rs` in the `npm start` terminal to restart the worker.

### Installing the shared build

```sh
pear install pear://jj7138tsq3q9zqxoubqw1cjoktnanzdrxwtgrkrrmrfqbe96puoo
```

Two things to know:

- The build is **Apple Silicon (darwin-arm64) only**. I could only build on my own machine.
- It is seeded from my laptop, so it is available while that machine is online. If the install times out, please run from source or tell me and I will make sure the seeder is up.

The build is not signed with an Apple Developer ID.

### Checks

```sh
npm test       # unit tests
npm run lint   # prettier + lunte, as in the template
```

## How it is built

```
 renderer (React)            Electron main            Bare worker
 ui/                         electron/                workers/main.js
┌──────────────────┐        ┌───────────────┐        ┌──────────────────┐
│ components       │        │               │        │                  │
│   ↓              │        │  forwards     │        │  request handler │
│ useEntries       │ bridge │  bytes both   │  pipe  │        ↓         │
│   ↓              │ ─────► │  ways         │ ─────► │  Autopass        │
│ workerClient     │ ◄───── │               │ ◄───── │  (own Corestore) │
└──────────────────┘        └───────────────┘        └──────────────────┘
```

`electron/` is the template's bridge and is unchanged. My code is in `workers/main.js` and `ui/`.

### Protocol between the window and the worker

The template gives a framed byte pipe and no message format, so I added a small one. Everything is JSON.

| Direction       | Shape                                                         |
| --------------- | ------------------------------------------------------------- |
| window → worker | `{ id, type, payload }` where type is `list`, `add`, `remove` |
| worker → window | `{ id, ok: true, result }` or `{ id, ok: false, error }`      |
| worker → window | `{ type: 'update' }`, an event with no `id`                   |

The `id` is there because answers do not come back in the order requests were sent. I saw this while testing by hand: `add`, `list`, `remove` sent together came back as 2nd, 1st, 3rd. `ui/workerClient.js` keeps a map of pending requests by `id` and turns the pipe into `await request(type, payload)`.

### Layers in the UI

- `ui/workerClient.js` is the only file that knows about the pipe. It exposes `connect`, `request` and `subscribe`.
- `ui/hooks/useEntries.js` holds the list and exposes `add` and `remove`.
- Components render entries and call those two functions. They know nothing about the worker.

Styles are CSS Modules next to each component, with shared values (colors, spacing, radii, font sizes, durations) as custom properties in `ui/styles/tokens.css`.

## Decisions

- **The client is a module, not a hook.** There is one connection per app. A hook would create a listener per component that uses it.
- **One way for the list to change.** `add` and `remove` do not touch the list in the UI. The worker emits `update`, and the hook reloads. A change made locally and a change replicated from another device would go through the same path.
- **Requests wait for Autopass to be ready in the worker.** The worker's `ready` event is sent once, and a reloaded window misses it. So the window does not depend on that event: each request awaits `autopass.ready()`.
- **Requests time out after 10 seconds.** If the worker dies, the UI gets an error to show instead of a promise that never settles.
- **Errors always produce an answer.** Every request runs inside one `try/catch` in the worker, and an unknown type is an error like any other, so the window is never left waiting.
- **Entry values are JSON strings.** Autopass stores a string per key, so `{ text, createdAt, expiresAt }` is serialized on write and parsed on read. An entry that fails to parse is skipped, so one bad record cannot break the list. Keys are random UUIDs.
- **One timer for expiry.** The hook sets a single timeout for the nearest expiry. When it fires, expired entries are removed, the list reloads, and the next timeout is set. Entries that expired while the app was closed get a negative delay and are removed right after the first load, with no separate code path.
- **Autopass has its own Corestore**, in a separate directory from the one the template uses for app updates.
- **`renderer/` is build output.** UI sources live in `ui/`, Vite builds into `renderer/`, and that directory is ignored by git, prettier and lunte.
- **Template CI and Linux store packaging were removed.** The workflows need Holepunch's secrets and would fail on every push in this repository.

## Limitations

- **Expiry is about the interface, not about erasing data.** Autopass sits on an append-only log. Removing an entry removes it from the view, but the data stays in the log on disk, and would stay on any peer that replicated it. Real erasure would need each entry encrypted with its own key that is thrown away on expiry.
- **Expiry runs only while the app is open.** Nothing removes an expired entry until some instance of the app starts.
- **Single device.** Pairing is not implemented, so the `update` path has only been exercised with local changes.
- **The list is not virtualized**, and every card re-renders once a second for the countdown. Fine for tens of entries, not for thousands.
- **No file attachments**, although Autopass supports them.
- **Tests cover pure logic only**: the worker client, date formatting and expiry math. The hook, the components and the worker are tested by hand. The `timeAgo` branch for dates older than 30 days is not tested because its output depends on the machine's locale.

## What I would do next

1. **Pairing, so Stash works between your own devices.** One device calls `createInvite()` and shows the invite; the other calls `Autopass.pair()` with it. Pairing needs a fresh Corestore, so the worker would open a second store, wait for the pairing to finish, then swap the active instance and remember the choice for the next launch. The UI needs no new data path, because replicated changes already arrive as `update`. I started on this and removed it: I did not want to submit a flow I had not fully worked through in the time available.
2. **Read-only guests.** `createInvite({ readOnly: true })` already exists in Autopass. That gives a one-way drop: hand a guest the Wi-Fi password for a day without letting them write to your stash.
3. **Dropping files**, with the same lifetimes.
4. **Real erasure** with per-entry keys, as described under Limitations.
5. **Virtualized list**, keyed by entry and tolerant of inserts in the middle, since entries from a device that was offline can land anywhere in the order.

## Use of AI

I used Claude (Claude Code) during this exercise, in the ways the task allows:

- **Understanding the stack**: explaining the template's layout, how the window, Electron main and the Bare worker are connected, and what Autopass does. It also read the Autopass source and the Pear docs to answer specific questions, such as the shape of an entry and how sharing works now that `pear run` is gone.
- **Exploring options and planning**: the order of work, the shape of the request/response protocol, how to structure expiry.
- **Code review**: I wrote the code, asked for a review, and fixed what was pointed out.
- **Visual design**: my first version of the UI worked but looked rough. I reworked the styles (spacing, colors, the card layout) with Claude's help.
- **Tests**: the three `*.node.test.js` files were written by Claude, following the conventions I use at my current job.
- **This README** was drafted by Claude from the work above and edited by me.

Apart from the styling help above, the application code in `workers/main.js` and `ui/` (outside the test files) was written by me.
