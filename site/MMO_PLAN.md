# Turning the Pokémon overworld into an MMO — what it would take

## Where this stands today

The `pokemon` experiment is a static, client-only React/Vite app:

- `src/pokemon/*` — overworld rendering, tile layer, player movement, dialog/menus, all driven by local React state (`usePlayer.ts`, `useInput.ts`).
- `scripts/build-world.ts` + `scripts/terrain.ts` — build-time generation of the world map into static JSON/tiles served from `public/world`.
- No server, no database, no network layer, no auth. Every player who loads the page gets their own private, single-player world.

"MMO" specifically implies a **persistent, shared, many-concurrent-player world** — that's a different category of system, not an incremental feature on top of this. Below are two real paths, from cheapest to full-scope.

## Option A: Lightweight multiplayer (see-your-friends-move)

Keep everything client-authoritative and add just a thin realtime layer so a handful of people see each other on the same map.

**What's needed:**
- A small realtime relay — WebSocket server (Node + `ws`, or a hosted service like PartyKit/Supabase Realtime/Ably) that just broadcasts position updates between connected clients.
- Ephemeral session identity (no accounts) — a random player id + chosen sprite/name, held in memory server-side, gone on disconnect.
- Client changes: `usePlayer.ts` starts sending position deltas over the socket and rendering other connected players' sprites in `Overworld.tsx`/`TileLayer.tsx`.
- Basic interpolation/smoothing so remote players don't visibly teleport between updates.

**What's explicitly out of scope:** persistence (nothing survives a server restart), anti-cheat (clients self-report position, so it's trust-based), accounts, inventory, combat — anyone could open devtools and fly around.

**Effort:** a few days. **Cost:** one small always-on Node process or a hosted realtime tier (often free at low scale).

This preserves the fun (a shared living map) without taking on server-authoritative game design.

## Option B: An actual MMO

This means a rewrite of the runtime, not an addition to it.

### Core pieces required

1. **Authoritative game server**
   - Owns world state and the simulation tick (movement validation, collision, NPC/gym logic, combat if any).
   - Client becomes a renderer + input sender, not a source of truth — this is the fundamental architectural flip from what exists today.
   - Needs a tick loop (e.g. 10–20Hz) and a way to shard/instance areas if player count grows, since a single Node process can only simulate so many entities.

2. **Networking**
   - WebSocket (or UDP-over-WebRTC for lower latency) connections per player.
   - A wire protocol for state sync — naive full-state broadcast works at small scale; anything bigger needs delta compression and area-of-interest filtering (only send players what's near them).

3. **Persistence**
   - A database for accounts, character state, world state (Postgres is the standard default; add Redis for hot ephemeral state like current positions).
   - Save/load strategy: periodic snapshotting vs. event-sourcing the player's actions.

4. **Auth & accounts**
   - Real login (even a simple magic-link/OAuth flow), since character progress now needs to survive across sessions and devices.
   - Session/token handling between the client and the game server.

5. **World scaling**
   - `build-world.ts`'s static terrain generation becomes the *seed* for a live world; entities (players, NPCs, items) become dynamic records layered on top of that static terrain, not part of the static JSON.
   - Decide instancing model: one shared world (simplest to build, doesn't scale past maybe dozens concurrently in a single Node process) vs. sharded zones/instances (standard MMO approach, meaningfully more infra).

6. **Anti-cheat / validation**
   - Server must reject impossible moves (speed hacking, walking through walls) since the client can no longer be trusted — this is most of the "hard" work in an MMO server, more than the graphics.

7. **Ops**
   - Deployment target for a stateful, always-on server (not a static host — this can't live on whatever currently serves the static site).
   - Monitoring, reconnect/resume handling, and a migration story for the DB schema as features grow.

### Suggested stack if pursued

- **Server:** Node/TypeScript (reuse types from `src/pokemon/types.ts`) with a game loop, e.g. Colyseus (purpose-built for exactly this: authoritative rooms, state sync, client SDK) rather than hand-rolling the sync protocol.
- **DB:** Postgres for durable state, Redis for live position/session cache.
- **Transport:** WebSockets to start; revisit only if latency becomes a real problem.
- **Deploy:** any host that supports long-lived processes (Fly.io, Railway, a small VPS) — not the current static hosting setup.

### Effort

Realistically **multiple weeks** for a minimal but real version (shared world, persistent characters, basic movement sync, no combat) even reusing all the existing art/tile/movement code. Combat, items, quests, chat, and moderation are each their own additional chunks of work on top of that baseline.

## Recommendation

Start with **Option A** if the goal is "it'd be cool to see other people wandering the map I already built" — it's days of work and keeps 100% of the existing client code. Only take on **Option B** if the actual goal is a persistent game with real progression, since that's committing to running and maintaining a stateful backend service indefinitely, which is a materially different kind of project than a personal site.
