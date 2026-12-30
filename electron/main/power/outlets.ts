import type {
  Outlet,
  OutletState,
} from "../../../src/platform/contract/machine-power"

/** Where a smart home server answers, and what it lets the app in with. */
export type OutletServer = {
  readonly origin: string
  readonly token: string
}

/** An outlet the machine is plugged into. Each call is one request, never sent again. */
export interface PowerOutlet {
  read: () => Promise<Outlet>
  /** Resolves once the server has passed the command on, which is no proof: `read` is. */
  turn: (state: Exclude<OutletState, "unavailable">) => Promise<void>
}

/** A kind of smart home server; Home Assistant is the only one. */
export interface OutletProvider {
  list: (server: OutletServer) => Promise<Outlet[]>
  outlet: (server: OutletServer, id: string) => PowerOutlet
}
