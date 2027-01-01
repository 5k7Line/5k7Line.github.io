import type { MouseEvent } from "react"
import { EyeOff, Package, ScanEye } from "lucide-react"

import { Reveal } from "@/components/reveal"
import { StartupConsole } from "@/components/startup-console"
import { findBenchmark, ratioOf } from "@/lib/benchmarks"

// The names of rows on the benchmarks page, which hold the numbers.
const highlights: { row: string; title: string; text?: string }[] = [
  {
    row: "Startup with 128 Lua resources",
    title: "Starts faster",
    text: "The console shows both servers starting 128 resources.",
  },
  { row: "Memory with 128 Lua resources", title: "Needs less memory" },
  { row: "1,000 TriggerClientEvent", title: "Faster events to players" },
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
    <section className="mx-auto max-w-5xl scroll-mt-20 space-y-4 py-8">
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[2fr_3fr] lg:grid-rows-[auto_1fr]">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Why FXServer-Rust?
          </h2>
          <p className="mt-2 text-sm text-neutral-300 sm:text-base">
            Measured against the original FXServer on the same computer.
          </p>
        </Reveal>

        {/* On phones the console comes right after the title. */}
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <StartupConsole />
          <p className="mt-3 text-xs/relaxed text-neutral-300">
            The total times are real, the median of 5 starts. The lines between
            are a replay. The time of FXServer includes its online license
            check, Rust ran without one.
          </p>
        </div>

        <Reveal>
          <ul className="space-y-5">
            {highlights.map(({ row: name, title, text }) => {
              const { group, row } = findBenchmark(name)
              const [, before, after, show] = row
              return (
                <li key={name} className="flex items-center gap-4">
                  <p className="w-20 shrink-0 text-4xl font-extrabold tracking-tight text-orange-500 tabular-nums">
                    {ratioOf(group, row).toFixed(1)}×
                  </p>
                  <div>
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="text-sm text-neutral-300">
                      {text ??
                        `${name}: ${show(after)} instead of ${show(before)}`}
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
