import { useEffect, useState } from "react"
import { ChevronDown, Users } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  loadDetails,
  savedDetails,
  type AllDetails,
  type Details,
} from "@/lib/server-details"
import { cn } from "@/lib/utils"

type Server = { code: string; last_seen: number }

type Result = { servers: Server[]; time: number } | { problem: string }

const onlineSeconds = 180

const problems: Record<number, string> = {
  401: "The login has expired. Log out and log in again.",
  403: "This account may not see the servers.",
  404: "The ping receiver is not set up yet.",
  429: "Too many requests. The list loads again in a minute.",
}

async function loadServers(token: string): Promise<Result> {
  try {
    const response = await fetch("/admin/servers", {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (response.ok)
      return { servers: await response.json(), time: Date.now() / 1000 }
    return {
      problem:
        problems[response.status] ??
        `The ping receiver answered ${response.status}.`,
    }
  } catch {
    return { problem: "The ping receiver could not be reached." }
  }
}

function More({ details }: { details?: Details }) {
  if (!details)
    return (
      <p className="border-t border-white/10 p-4 text-sm text-neutral-400">
        The public FiveM list did not answer for this server. The page tries
        again every minute.
      </p>
    )
  const { text, banner, facts, links } = details
  return (
    <div className="flex flex-col gap-5 border-t border-white/10 p-4 text-sm select-text">
      {banner && (
        <img
          src={banner}
          alt=""
          loading="lazy"
          className="max-h-48 max-w-full self-start rounded-xl"
        />
      )}
      {text && (
        <p dir="auto" className="wrap-anywhere text-neutral-300">
          {text}
        </p>
      )}
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {links.map(([label, url]) => (
            <li key={label}>
              <a
                href={url}
                title={url}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants(),
                  "h-9 bg-white/10 px-4 text-sm text-white hover:bg-white/20 hover:text-white"
                )}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-neutral-400">{label}</dt>
            <dd dir="auto" className="mt-0.5 wrap-anywhere text-white">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Row({
  code,
  online,
  details,
}: {
  code: string
  online: boolean
  details?: Details
}) {
  const name = details?.name || code
  return (
    <li
      className={cn(
        "rounded-2xl border border-white/10 bg-neutral-900/90 transition-colors hover:border-amber-700",
        !online && "opacity-60"
      )}
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 rounded-2xl p-4 sm:flex-nowrap [&::-webkit-details-marker]:hidden">
          {details?.icon ? (
            <img
              src={details.icon}
              alt=""
              loading="lazy"
              draggable={false}
              className="pointer-events-none size-16 shrink-0 rounded-xl bg-black/40 object-contain"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl font-bold text-white uppercase"
            >
              {[...name][0]}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h3
              dir="auto"
              title={name}
              className="truncate font-semibold text-white"
            >
              {name}
            </h3>
            {details?.text && (
              <p
                dir="auto"
                title={details.text}
                className="mt-0.5 line-clamp-2 text-sm wrap-anywhere text-neutral-300"
              >
                {details.text}
              </p>
            )}
            <p className="mt-1 text-xs text-neutral-400">
              <span className={online ? "text-green-400" : undefined}>
                {online ? "Online" : "Offline"}
              </span>{" "}
              · cfx.re/join/{code}
            </p>
          </div>
          <div className="flex w-full items-center justify-between gap-5 sm:w-auto">
            {online && details && (
              <span className="flex items-center gap-2 text-sm whitespace-nowrap text-white tabular-nums">
                <Users aria-hidden className="size-4 text-neutral-400" />
                {details.players} / {details.slots}
                <span className="sr-only">players</span>
              </span>
            )}
            <span className="ml-auto flex items-center gap-1 text-sm font-medium text-neutral-300">
              Details
              <ChevronDown
                aria-hidden
                className="size-4 transition-transform group-open:rotate-180"
              />
            </span>
          </div>
        </summary>
        <More details={details} />
      </details>
    </li>
  )
}

export function Servers({ token }: { token: string }) {
  const [result, setResult] = useState<Result>()
  const [details, setDetails] = useState<AllDetails>(savedDetails)

  useEffect(() => {
    let current = true
    async function load() {
      const result = await loadServers(token)
      if (!current) return
      setResult(result)
      if ("problem" in result) return
      const details = await loadDetails(result.servers.map(({ code }) => code))
      if (current) setDetails(details)
    }
    load()
    const timer = setInterval(load, 60_000)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [token])

  if (!result || "problem" in result)
    return (
      <p role="status" className="text-sm text-neutral-300">
        {result?.problem ?? "Loading the servers..."}
      </p>
    )

  const servers = result.servers
    .map(({ code, last_seen }) => ({
      code,
      online: result.time - last_seen < onlineSeconds,
      details: details[code],
    }))
    .sort(
      (a, b) =>
        Number(b.online) - Number(a.online) ||
        (b.details?.players ?? -1) - (a.details?.players ?? -1) ||
        a.code.localeCompare(b.code)
    )

  const online = servers.filter(({ online }) => online).length

  return (
    <div className="w-full max-w-[90rem] text-left">
      <h2 className="text-lg font-semibold text-white">
        {online} {online === 1 ? "server" : "servers"} online, {servers.length}{" "}
        seen so far
      </h2>
      <ul className="mt-4 grid gap-3">
        {servers.map((server) => (
          <Row key={server.code} {...server} />
        ))}
      </ul>
    </div>
  )
}
