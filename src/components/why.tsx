import type { MouseEvent } from "react"
import { EyeOff, Package, ScanEye } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { StartupConsole } from "@/components/startup-console"
import { findBenchmark, ratioOf } from "@/lib/benchmarks"

// The names of rows on the benchmarks page, which hold the numbers.
const highlights = [
  { row: "Memory with 128 Lua resources", title: "Needs less memory" },
  { row: "1,000 TriggerClientEvent", title: "Sends events faster" },
  { row: "15,000 KVP reads", title: "Reads saved data faster" },
]

const extras = [
  {
    icon: EyeOff,
    title: "Fog of War",
    text: "Players behind walls are not sent until shortly before they come into view.",
    href: "/docs/fog_of_war",
  },
  {
    icon: ScanEye,
    title: "Cheater checks",
    text: "Reports hits through walls and tests suspects with a decoy player.",
    href: "/docs/cheater_checks",
  },
  {
    icon: Package,
    title: "One file",
    text: "FXServer.exe has txAdmin included. Your Lua, JavaScript and C# resources run on it.",
    href: "/docs/setup",
  },
]

const card =
  "flex h-full flex-col rounded-2xl border border-white/10 bg-neutral-900/90 p-5"

export function Why({
  go,
}: {
  go: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  return (
    <section className="mx-auto flex max-w-5xl scroll-mt-20 flex-col items-center gap-8 py-8">
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Why FXServer-Rust?
        </h2>
        <p className="mt-2 text-center text-sm text-balance text-neutral-300 sm:text-base">
          Measured against the original FXServer on the same computer.
        </p>
      </Reveal>

      <div className="w-full">
        <StartupConsole />
        <p className="mt-3 text-center text-xs/relaxed text-balance text-neutral-300">
          Both start 128 Lua resources, in real time. Recorded console output,
          timed to the median of 5 starts. FXServer also checks its license
          online here, Rust does not.
        </p>
      </div>

      <ul className="grid w-full gap-4 md:grid-cols-3">
        {highlights.map(({ row: name, title }, i) => {
          const { group, row } = findBenchmark(name)
          const [, before, after, show] = row
          return (
            <li key={name}>
              <Reveal delay={i * 150}>
                <div className={card}>
                  <p className="text-5xl font-extrabold tracking-tight text-orange-500 tabular-nums">
                    {ratioOf(group, row).toFixed(1)}×
                  </p>
                  <h3 className="mt-2 font-semibold text-white">{title}</h3>
                  <p className="text-sm text-neutral-400">{name}</p>
                  <dl className="mt-5 space-y-3 text-sm">
                    {[
                      {
                        label: "FXServer",
                        value: before,
                        bar: "bg-white",
                      },
                      {
                        label: "Rust",
                        value: after,
                        bar: "bg-orange-500",
                      },
                    ].map(({ label, value, bar }) => (
                      <div key={label}>
                        <div className="flex justify-between text-neutral-300">
                          <dt>{label}</dt>
                          <dd className="tabular-nums">{show(value)}</dd>
                        </div>
                        <div
                          aria-hidden
                          className={`mt-1 h-2 rounded-[3px] ${bar}`}
                          style={{
                            width: `${(value / Math.max(before, after)) * 100}%`,
                          }}
                        />
                      </div>
                    ))}
                  </dl>
                </div>
              </Reveal>
            </li>
          )
        })}
      </ul>

      <a
        href="/benchmarks"
        onClick={go}
        className="text-sm font-medium text-white underline underline-offset-4 hover:text-amber-500"
      >
        See all results and how they were measured
      </a>

      <ul className="grid w-full gap-4 md:grid-cols-3">
        {extras.map(({ icon: Icon, title, text, href }, i) => (
          <li key={title}>
            <Reveal delay={i * 150}>
              <a
                href={href}
                onClick={go}
                className={`${card} transition-colors hover:border-amber-700`}
              >
                <Icon className="size-6 text-amber-500" />
                <h3 className="mt-3 font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm text-neutral-400">{text}</p>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
