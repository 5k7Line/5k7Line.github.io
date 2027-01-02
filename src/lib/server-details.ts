/** What the public FiveM list knows about a server. */
export type Details = {
  name: string
  text: string
  icon: string | null
  banner: string | null
  players: number
  slots: number
  /** Label and value. */
  facts: [string, string][]
  /** Label and address. */
  links: [string, string][]
}

export type AllDetails = Record<string, Details>

type Data = {
  hostname: string
  clients: number
  sv_maxclients: number
  gametype?: string
  mapname?: string
  server?: string
  resources?: string[]
  ownerName?: string
  ownerProfile?: string
  vars: Record<string, string | undefined>
}

const storageKey = "server-details"

/** Without color codes such as ^1. */
const plain = (value: unknown) =>
  String(value ?? "")
    .replace(/\^\d/g, "")
    .trim()

// Servers write these themselves, so only pictures stored by Cfx are loaded.
const picture = (url?: string) =>
  url?.startsWith("https://cfx-server-metadata.cfx-services.net/") ? url : null

function link(value?: string) {
  const text = plain(value)
  const url = /^discord\.(gg|com)\//i.test(text) ? `https://${text}` : text
  return /^https?:\/\/\S+$/i.test(url) && URL.canParse(url) ? url : null
}

function read({ vars, ...data }: Data): Details {
  const ownLinks = Object.entries(vars)
    .filter(([name]) => !/^(icon_url|banner_|sv_|discord_link$)/.test(name))
    .map(([name, value]) => [plain(name), link(value)] as const)
  const links = [
    ["Discord", link(vars.discord_link)] as const,
    ...ownLinks,
    ["Owner on the Cfx.re forum", link(data.ownerProfile)] as const,
  ]
  const facts: [string, unknown][] = [
    ["Host name", data.hostname],
    ["Owner", data.ownerName],
    ["Most players", vars.peak_players],
    ["Game type", data.gametype],
    ["Map", data.mapname],
    ["Language", vars.locale],
    ["Tags", vars.tags?.split(",").join(", ")],
    ["Resources", data.resources?.length],
    ["Server version", data.server],
    ["Game build", vars.sv_enforceGameBuild || vars.sv_defaultGameBuild],
    ["OneSync", vars.onesync_enabled === "true" ? "On" : "Off"],
    ["txAdmin", vars["txAdmin-version"]],
  ]
  return {
    name: plain(vars.sv_projectName) || plain(data.hostname),
    text: plain(vars.sv_projectDesc),
    icon: picture(vars.icon_url),
    banner: picture(vars.banner_detail),
    players: data.clients,
    slots: data.sv_maxclients,
    facts: facts
      .map(([label, value]): [string, string] => [label, plain(value)])
      .filter(([, value]) => value),
    links: links.flatMap(([label, url]): [string, string][] =>
      url ? [[label, url]] : []
    ),
  }
}

async function load(code: string): Promise<[string, Details][]> {
  try {
    const response = await fetch(
      `https://frontend.cfx-services.net/api/servers/single/${code}`,
      { signal: AbortSignal.timeout(10_000) }
    )
    if (!response.ok) return []
    return [[code, read((await response.json()).Data)]]
  } catch {
    return []
  }
}

/** The details from the last visit. */
export function savedDetails(): AllDetails {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "{}")
  } catch {
    return {}
  }
}

/**
 * Reads the servers by join code. Cfx sometimes caches an answer that browsers
 * may not read for a minute, so a server that fails keeps its last details.
 */
export async function loadDetails(codes: string[]): Promise<AllDetails> {
  const loaded = (await Promise.all(codes.map(load))).flat()
  const details = { ...savedDetails(), ...Object.fromEntries(loaded) }
  try {
    localStorage.setItem(storageKey, JSON.stringify(details))
  } catch {
    // Without storage only the next visit starts with the codes.
  }
  return details
}
