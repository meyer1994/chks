import type { WSClient, WSServer } from '@trpc/server/adapters/ws'
import { getWSConnectionHandler } from '@trpc/server/adapters/ws'
import { Buffer } from 'node:buffer'
import type { IncomingMessage } from 'node:http'
import { defineWebSocketHandler } from 'nitro'
import type { Env } from '../../lib/env'
import { createTRPCContext } from '../../lib/trpc'
import { appRouter } from '../../trpc'

type Listener = (...args: never[]) => void
type PeerLike = {
  send: (data: string | Uint8Array) => unknown
  close: (code?: number, reason?: string) => void
  terminate: () => void
}

// Gives a crossws peer the ws-library shape that tRPC's adapter drives
class PeerClient implements WSClient {
  readyState = 1
  private listeners = new Map<string, Listener[]>()

  constructor(private peer: PeerLike, readonly env: Env) {}

  on(event: string, listener: Listener) {
    const list = this.listeners.get(event) ?? []
    list.push(listener)
    this.listeners.set(event, list)
    return this
  }

  once(event: 'close', listener: () => void) {
    const wrapped = () => {
      this.off(event, wrapped)
      listener()
    }
    return this.on(event, wrapped)
  }

  off(event: string, listener: Listener) {
    this.listeners.set(event, (this.listeners.get(event) ?? []).filter(l => l !== listener))
  }

  emit(event: string, ...args: unknown[]) {
    for (const l of [...(this.listeners.get(event) ?? [])]) (l as (...a: unknown[]) => void)(...args)
  }

  send(data: string | Uint8Array) {
    this.peer.send(data)
  }

  close(code?: number, reason?: string) {
    this.readyState = 2
    this.peer.close(code, reason)
  }

  terminate() {
    this.readyState = 3
    this.peer.terminate()
  }
}

// All upgrades land in the single $DurableObject instance, so every client
// (and the in-memory emitter in the router) shares this isolate
const clients = new Map<string, PeerClient>()

// tRPC's adapter only needs `wss` to type the client; we feed it connections
// ourselves instead of through `on('connection')`
const wss: WSServer<PeerClient> = {
  clients: new Set<PeerClient>(),
  on: () => wss,
}

const onConnection = getWSConnectionHandler({
  router: appRouter,
  wss,
  createContext: ({ res }) => createTRPCContext(res.env),
  // a pending timer keeps the Durable Object from hibernating, which would
  // drop the in-memory subscriptions
  keepAlive: { enabled: true, pingMs: 10_000, pongWaitMs: 5_000 },
})

export default defineWebSocketHandler({
  open(peer) {
    const request = peer.request as Request & { runtime?: { cloudflare?: { env?: Env } } }
    const env = request.runtime?.cloudflare?.env
    if (!env) {
      peer.close(1011, 'Missing bindings')
      return
    }

    const client = new PeerClient(peer, env)
    clients.set(peer.id, client)

    const url = new URL(request.url)
    // tRPC only reads url and headers off the Node request
    onConnection(client, {
      method: 'GET',
      url: url.pathname + url.search,
      headers: Object.fromEntries(request.headers),
    } as unknown as IncomingMessage)
  },

  message(peer, message) {
    const client = clients.get(peer.id)
    // unknown after a hibernation: make the client reconnect
    if (!client) return peer.close(1012, 'Reconnect')
    // tRPC only parses Buffers, ws-library style
    client.emit('message', Buffer.from(message.uint8Array()), false)
  },

  close(peer) {
    const client = clients.get(peer.id)
    if (!client) return
    clients.delete(peer.id)
    client.readyState = 3
    client.emit('close')
  },

  error(peer, error) {
    clients.get(peer.id)?.emit('error', error)
  },
})
