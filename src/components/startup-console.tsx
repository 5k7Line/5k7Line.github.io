import { useEffect, useRef, useState } from "react"
import { Check, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { findBenchmark } from "@/lib/benchmarks"
import { cn } from "@/lib/utils"

type Line = { at: number; tag?: string; text: string }

const names = Array.from(
  { length: 128 },
  (_, i) => `startup_${String(i).padStart(3, "0")}`
)

/** Spreads the lines of all resources evenly between two times. */
const resources = (
  from: number,
  to: number,
  lines: (name: string) => Omit<Line, "at">[]
) =>
  names.flatMap((name, i) =>
    lines(name).map((line) => ({
      ...line,
      at: from + ((to - from) * (i + 1)) / names.length,
    }))
  )

const [, stockTime, rustTime] = findBenchmark(
  "Startup with 128 Lua resources"
).row

// The real console output of one start of each server. "at" is the part of the
// start that had passed when the line was printed.
const servers: { name: string; time: number; lines: Line[] }[] = [
  {
    name: "FXServer-Rust",
    time: rustTime,
    lines: [
      { at: 0.04, text: "  FXSERVER  /  FXSERVER-RUST  |  Standalone setup" },
      { at: 0.04, text: "  FXSERVER  /  [OK] Base resources" },
      { at: 0.04, text: "  FXSERVER  /  [OK] OneSync dictionary" },
      { at: 0.22, text: "  FXSERVER  /  [OK] Node.js runtime" },
      ...resources(0.3, 0.95, (name) => [
        { text: `[server-bench] ${name} end 1` },
      ]),
      {
        at: 0.96,
        text: "FxServer-Rust HTTP status listening on http://127.0.0.1:30120 (129 resources discovered)",
      },
      {
        at: 0.96,
        text: "FxServer-Rust UDP discovery listening on 127.0.0.1:30120",
      },
    ],
  },
  {
    name: "FXServer",
    time: stockTime,
    lines: [
      { at: 0.15, tag: "resources", text: "Scanning resources." },
      { at: 0.15, tag: "resources", text: "Found 132 resources." },
      {
        at: 0.15,
        tag: "svadhesive",
        text: "Authenticating server license key...",
      },
      {
        at: 0.48,
        tag: "svadhesive",
        text: "Server license key authentication succeeded. Welcome!",
      },
      ...resources(0.52, 0.98, (name) => [
        {
          tag: "c-scripting-core",
          text: `Creating script environments for ${name}`,
        },
        { tag: `script:${name}`, text: `[server-bench] ${name} end 1` },
        { tag: "resources", text: `Started resource ${name}` },
      ]),
    ],
  },
]

const longest = Math.max(...servers.map(({ time }) => time))
const visibleLines = 13

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`

/** Both servers start at the same moment, in real time. The tabs choose whose console is shown. */
export function StartupConsole() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [run, setRun] = useState(0)
  const [elapsed, setElapsed] = useState(0)

  // The first start waits until the console is in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setRun(1)
        observer.disconnect()
      },
      { threshold: 0.6 }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!run) return
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const passed = Math.max(0, now - start)
      setElapsed(Math.min(passed, longest))
      if (passed < longest) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [run])

  function show(index: number) {
    setActive(index)
    setRun((run) => run + 1)
  }

  const { name, time, lines } = servers[active]
  const ready = elapsed >= time
  const printed = lines.filter(({ at }) => at * time <= elapsed)

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950"
    >
      <div className="flex items-end gap-1 bg-neutral-900 px-2 pt-2">
        <div role="tablist" aria-label="Server" className="flex min-w-0 gap-1">
          {servers.map(({ name, time }, i) => (
            <button
              key={name}
              role="tab"
              id={`console-tab-${i}`}
              aria-selected={i === active}
              aria-controls="console"
              onClick={() => show(i)}
              className="flex cursor-pointer items-center gap-1.5 rounded-t-lg px-2 py-2 text-xs font-medium whitespace-nowrap text-neutral-400 transition-colors hover:text-white aria-selected:bg-neutral-950 aria-selected:text-white sm:gap-2 sm:px-4 sm:text-sm"
            >
              {name}
              <span
                className={cn(
                  "flex items-center gap-1 tabular-nums",
                  elapsed >= time && "text-orange-500"
                )}
              >
                {seconds(Math.min(elapsed, time))}
                {elapsed >= time && <Check className="size-3.5" />}
              </span>
            </button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Start both again"
          onClick={() => setRun((run) => run + 1)}
          className="mb-1 ml-auto cursor-pointer text-neutral-400 hover:text-white"
        >
          <RotateCcw />
        </Button>
      </div>
      <div
        id="console"
        role="tabpanel"
        aria-labelledby={`console-tab-${active}`}
        className="flex h-80 flex-col justify-end overflow-hidden p-4 font-mono text-[0.6875rem]/5 text-neutral-300 sm:text-xs/5"
      >
        {printed.slice(-visibleLines).map(({ tag, text }, i) => (
          <p key={i} aria-hidden className="truncate whitespace-pre">
            {tag && (
              <span className="text-neutral-500">{`[${tag.padStart(20)}] `}</span>
            )}
            {text}
          </p>
        ))}
        <p className="h-5 font-semibold text-orange-500">
          {ready && `${name} is ready after ${seconds(time)}`}
        </p>
      </div>
    </div>
  )
}
