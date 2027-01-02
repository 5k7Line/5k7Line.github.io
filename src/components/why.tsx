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
    title: "Decoy player",
    text: "A made-up player that only a suspect gets, controlled by your scripts.",
    href: "/docs/natives#setplayerdecoy",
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
    <section className="mx-auto max-w-[90rem] scroll-mt-20 space-y-4 py-8">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] xl:gap-14">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl xl:text-5xl">
            Why FXServer-Rust?
          </h2>
          <p className="mt-2 text-sm text-neutral-300 sm:text-base">
            Measured against the original FXServer on the same computer.
          </p>
          <ul className="mt-6 space-y-5">
            {highlights.map(({ row: name, title }) => {
              const { group, row } = findBenchmark(name)
              const [, before, after, show] = row
              return (
                <li key={name} className="flex items-center gap-4">
                  <p className="w-20 shrink-0 text-4xl font-extrabold tracking-tight text-orange-500 tabular-nums xl:w-28 xl:text-5xl">
                    {ratioOf(group, row).toFixed(1)}×
                  </p>
                  <div>
                    <h3 className="font-semibold text-white xl:text-lg">
                      {title}
                    </h3>
                    <p className="text-sm text-neutral-300">
                      {name}: {show(after)} instead of {show(before)}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
          <a
            href="/benchmarks"
            onClick={go}
            className="mt-6 inline-block text-sm font-medium text-white underline underline-offset-4 hover:text-amber-500"
          >
            See all results
          </a>
        </Reveal>

        <div className="min-w-0">
          <StartupConsole />
          <p className="mt-3 text-xs/relaxed text-neutral-300">
            Both start 128 Lua resources, in real time and timed to the median
            of 5 starts. FXServer also checks its license online here, Rust does
            not.
          </p>
        </div>
      </div>

      <ul className="grid gap-4 pt-4 md:grid-cols-3">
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
