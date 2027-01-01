import { useEffect, useState } from "react"

type Server = {
  code: string
  first_seen: number
  last_seen: number
  pings: number
}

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

const date = (seconds: number) => new Date(seconds * 1000).toLocaleString()

export function Servers({ token }: { token: string }) {
  const [result, setResult] = useState<Result>()

  useEffect(() => {
    let current = true
    const load = () =>
      loadServers(token).then((result) => current && setResult(result))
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

  const online = (server: Server) =>
    result.time - server.last_seen < onlineSeconds

  return (
    <div className="w-full max-w-4xl rounded-2xl border border-white/10 bg-neutral-900/90 p-5 text-left sm:p-8">
      <h2 className="text-lg font-semibold text-white">
        {result.servers.filter(online).length} servers online,{" "}
        {result.servers.length} seen so far
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm whitespace-nowrap text-neutral-300 tabular-nums">
          <thead className="text-left text-neutral-400">
            <tr className="[&>th]:pr-6 [&>th]:pb-2 [&>th]:font-medium">
              <th>Server</th>
              <th>Status</th>
              <th>First ping</th>
              <th>Last ping</th>
              <th>Pings</th>
            </tr>
          </thead>
          <tbody>
            {result.servers.map((server) => (
              <tr
                key={server.code}
                className="border-t border-white/10 [&>td]:py-2 [&>td]:pr-6"
              >
                <td>
                  <a
                    href={`https://cfx.re/join/${server.code}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-white underline underline-offset-4"
                  >
                    cfx.re/join/{server.code}
                  </a>
                </td>
                <td className={online(server) ? "text-green-400" : undefined}>
                  {online(server) ? "Online" : "Offline"}
                </td>
                <td>{date(server.first_seen)}</td>
                <td>{date(server.last_seen)}</td>
                <td>{server.pings.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
