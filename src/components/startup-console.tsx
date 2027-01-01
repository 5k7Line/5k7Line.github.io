import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { Check, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { findBenchmark } from "@/lib/benchmarks"
import { cn } from "@/lib/utils"

/** A piece of text with its color. */
type Part = [text: string, color?: string]
type Line = { at: number; parts: Part[] }

// The colors of a Windows console.
const white = "#f2f2f2"
const green = "#16c60c"
const cyan = "#61d6d6"
const darkCyan = "#3a96dd"
const blue = "#3b78ff"

/** One of the 256 terminal colors. */
function terminalColor(index: number) {
  if (index >= 232) return `rgb(${Array(3).fill(8 + (index - 232) * 10)})`
  const level = (value: number) => (value ? 55 + value * 40 : 0)
  const cube = index - 16
  return `rgb(${[Math.floor(cube / 36), Math.floor(cube / 6) % 6, cube % 6].map(level)})`
}

/** Both servers pick the color of a script from its name, with this hash. */
function scriptColor(channel: string) {
  let hash = 0
  for (const letter of channel) {
    hash = (hash + letter.charCodeAt(0)) | 0
    hash = (hash + (hash << 10)) | 0
    hash ^= hash >>> 6
  }
  hash = (hash + (hash << 3)) | 0
  hash ^= hash >>> 11
  hash = (hash + (hash << 15)) | 0
  return terminalColor(17 + ((hash >>> 0) % 214))
}

const tag = (name: string, color: string): Part => [
  `[${name.padStart(20)}] `,
  color,
]
const script = (name: string): Part[] => [
  tag(`script:${name}`, scriptColor(`script:${name}`)),
  [`[server-bench] ${name} end 1`],
]
const resourcesTag = tag("resources", terminalColor(83))
const licenseTag = tag("svadhesive", terminalColor(66))
const setup = (text: string): Part[] => [
  ["  "],
  ["FXSERVER", cyan],
  ["  /  "],
  [text, white],
]

const names = Array.from(
  { length: 128 },
  (_, i) => `startup_${String(i).padStart(3, "0")}`
)

/** Spreads the lines of all resources evenly between two times. */
const resources = (
  from: number,
  to: number,
  lines: (name: string) => Part[][]
): Line[] =>
  names.flatMap((name, i) =>
    lines(name).map((parts) => ({
      parts,
      at: from + ((to - from) * (i + 1)) / names.length,
    }))
  )

const logo: Part[][] = [
  [
    ["   _____  ", darkCyan],
    [" __   __", blue],
  ],
  [
    ["  |  ___| ", darkCyan],
    [" \\ \\ / /", blue],
    ["    FxServer-Rust", white],
  ],
  [
    ["  | |_    ", darkCyan],
    ["  \\ V / ", blue],
    ["    "],
    ["128", white],
    [" resources started"],
  ],
  [
    ["  |  _|   ", darkCyan],
    ["  /   \\", blue],
  ],
  [
    ["  |_|     ", darkCyan],
    [" /_/ \\_\\", blue],
  ],
]

const [, stockTime, rustTime] = findBenchmark(
  "Startup with 128 Lua resources"
).row

// The console of one start of each server. "at" is the part of the start that
// had passed when the line was printed.
const servers: { name: string; time: number; lines: Line[] }[] = [
  {
    name: "FXServer-Rust",
    time: rustTime,
    lines: [
      { at: 0.04, parts: setup("FXSERVER-RUST  |  Standalone setup") },
      { at: 0.04, parts: setup("[OK] Base resources") },
      { at: 0.04, parts: setup("[OK] OneSync dictionary") },
      { at: 0.22, parts: setup("[OK] Node.js runtime") },
      ...resources(0.3, 0.95, (name) => [script(name)]),
      ...logo.map((parts) => ({ at: 0.96, parts })),
    ],
  },
  {
    name: "FXServer",
    time: stockTime,
    lines: [
      { at: 0.15, parts: [resourcesTag, ["Scanning resources.", green]] },
      { at: 0.15, parts: [resourcesTag, ["Found 132 resources.", green]] },
      {
        at: 0.15,
        parts: [licenseTag, ["Authenticating server license key..."]],
      },
      {
        at: 0.48,
        parts: [
          licenseTag,
          ["Server license key authentication succeeded. Welcome!"],
        ],
      },
      ...resources(0.52, 0.98, (name) => [
        [
          tag("c-scripting-core", terminalColor(161)),
          [`Creating script environments for ${name}`],
        ],
        script(name),
        [resourcesTag, [`Started resource ${name}`]],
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
        setRun((run) => run || 1)
        observer.disconnect()
      },
      { threshold: 0.6 }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!run) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setElapsed(longest))
      return () => cancelAnimationFrame(frame)
    }
    const start = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const passed = Math.max(0, now - start)
      setElapsed(Math.min(passed, longest))
      if (passed < longest) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [run])

  function restart() {
    setElapsed(0)
    setRun((run) => run + 1)
  }

  function show(index: number) {
    setActive(index)
    restart()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    const next = 1 - active
    show(next)
    document.getElementById(`console-tab-${next}`)?.focus()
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
        <div
          role="tablist"
          aria-label="Server"
          onKeyDown={onKeyDown}
          className="flex min-w-0 gap-1"
        >
          {servers.map(({ name, time }, i) => (
            <button
              key={name}
              role="tab"
              aria-label={name}
              tabIndex={i === active ? 0 : -1}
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
          onClick={restart}
          className="mb-1 ml-auto cursor-pointer text-neutral-400 hover:text-white"
        >
          <RotateCcw />
        </Button>
      </div>
      {/* The race: both bars grow on the same clock. */}
      <div aria-hidden className="space-y-1.5 px-4 pt-4">
        {servers.map(({ name, time }, i) => (
          <div
            key={name}
            className={cn(
              "h-1.5 rounded-[3px]",
              i ? "bg-white" : "bg-orange-500"
            )}
            style={{ width: `${(Math.min(elapsed, time) / longest) * 100}%` }}
          />
        ))}
      </div>
      <div
        id="console"
        role="tabpanel"
        aria-labelledby={`console-tab-${active}`}
        className="flex h-80 flex-col justify-end overflow-hidden p-4 font-mono text-[0.6875rem]/5 text-neutral-300 sm:text-xs/5"
      >
        {printed.slice(-visibleLines).map(({ parts }, i) => (
          <p key={i} aria-hidden className="truncate whitespace-pre">
            {parts.map(([text, color], i) => (
              <span key={i} style={{ color }}>
                {text}
              </span>
            ))}
          </p>
        ))}
        <p aria-live="polite" className="h-5 font-semibold text-orange-500">
          {ready && `${name} is ready after ${seconds(time)}`}
        </p>
      </div>
    </div>
  )
}
