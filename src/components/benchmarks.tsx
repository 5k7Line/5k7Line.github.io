import { Tabs } from "@animate-ui/react/primitives/base-ui/tabs"
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number"
import { Bar, BarChart, useChart } from "@bklit/ui"

const number = (digits: number) => (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

const ms = (digits: number) => (n: number) => `${number(digits)(n)} ms`
const requests = (n: number) => `${number(0)(n)} req/s`
const megabytes = (n: number) => `${n} MB`

type Group = {
  title: string
  left: string
  right: string
  notes: string[]
  higherIsBetter?: boolean
  // [measurement, left column, right column, how to show a value]
  rows: [string, number, number, (n: number) => string][]
}

const comparedWithFxServer = { left: "FXServer", right: "Rust" }

const measuredWith =
  "Rust was measured with Beta 42. The rows with * were measured again with Beta 43, in a separate run on the same computer."

// Source: docs/benchmarks.md of FxServer-Rust (Beta 42). The rows with * have the
// newer Rust value from the Beta 43 release notes, measured on the same computer.
const groups: Group[] = [
  {
    title: "Startup and memory",
    ...comparedWithFxServer,
    notes: [
      measuredWith,
      "FXServer also checked its license online at startup, Rust did not.",
    ],
    rows: [
      ["Startup with 128 Lua resources", 1246, 487, ms(0)],
      ["Startup with 8 JavaScript resources*", 744, 316, ms(0)],
      ["First start with 1 GB of stream files", 22300, 3400, ms(0)],
      ["Second start with 1 GB of stream files", 1104, 120, ms(0)],
      ["Memory with 128 Lua resources", 134, 80, megabytes],
      ["Memory with 8 JavaScript resources", 106, 134, megabytes],
    ],
  },
  {
    title: "HTTP",
    ...comparedWithFxServer,
    notes: [measuredWith],
    higherIsBetter: true,
    rows: [
      ["1 open connection", 897, 7371, requests],
      ["8 open connections", 8004, 16624, requests],
      ["32 open connections", 10139, 15377, requests],
      ["8 workers, new connection each time", 22150, 32496, requests],
    ],
  },
  {
    title: "Lua",
    ...comparedWithFxServer,
    notes: [measuredWith],
    rows: [
      ["15,000 KVP reads", 10.12, 3.98, ms(2)],
      ["25,000 GetConvarInt", 10.55, 5.74, ms(2)],
      ["1,000 msgpack.unpack*", 6.52, 3.75, ms(2)],
      ["2,000 KVP changes", 16.87, 10.07, ms(2)],
      ["1,000 GlobalState reads*", 7.34, 4.62, ms(2)],
      ["4,000 natives by hash", 0.8, 0.51, ms(2)],
      ["4,000 natives by name", 1.14, 0.83, ms(2)],
      ["5,000 rounds of resource information", 35.01, 25.57, ms(2)],
      ["Math in a loop", 1.31, 0.98, ms(2)],
      ["2,000 LoadResourceFile", 173.8, 130.7, ms(1)],
      ["1,000 TriggerEvent*", 16.99, 13.4, ms(2)],
      ["25,000 GetResourceState", 3.93, 3.27, ms(2)],
      ["25,000 GetHashKey*", 2.94, 2.47, ms(2)],
      ["1,000 msgpack.pack", 5.68, 5.1, ms(2)],
      ["1,000 TriggerClientEvent", 6.65, 6.04, ms(2)],
      ["300 KVP searches", 3.17, 2.95, ms(2)],
      ["1,000 json.decode", 7.79, 7.56, ms(2)],
      ["3 VerifyPasswordHash", 256.5, 266.3, ms(1)],
      ["1,000 json.encode*", 3.86, 4.8, ms(2)],
    ],
  },
  {
    title: "Beta 43",
    left: "Beta 42",
    right: "Beta 43",
    notes: [
      "The Fog of War rows are the time of one server tick with simulated players.",
    ],
    rows: [
      ["Fog of War, 256 players standing together", 89, 17, ms(0)],
      ["1,000 msgpack.unpack", 6.01, 3.75, ms(2)],
      ["1,000 GlobalState reads", 6.94, 4.62, ms(2)],
      ["25,000 GetHashKey", 3.54, 2.47, ms(2)],
      ["1,000 json.encode", 5.85, 4.8, ms(2)],
      ["1,000 TriggerEvent with a large table", 15.9, 13.4, ms(1)],
      ["Startup with 8 JavaScript resources", 358, 316, ms(0)],
      ["Fog of War, 128 sprinting players", 4.6, 4.3, ms(1)],
    ],
  },
]

type Row = Group["rows"][number]

/** How many times better the right column is. */
const ratioOf = ({ higherIsBetter }: Group, [, before, after]: Row) =>
  higherIsBetter ? after / before : before / after

const bestFirst = (group: Group) =>
  group.rows.toSorted((a, b) => ratioOf(group, b) - ratioOf(group, a))

const times = (ratio: number) => `${ratio.toFixed(2)}×`

const rowHeight = 72
const barGap = 0.6
// Room for the value behind the longest bar.
const valueWidth = 60

const leftColor = "var(--color-neutral-500)"
const rightColor = "var(--color-white)"

/** The name and the ratio above each pair of bars, and the value behind each bar. */
function BarLabels() {
  const { data, barScale, bandWidth = 0, innerWidth, yScale } = useChart()
  return data.map((row) => {
    const { name, ratio, left, right, before, after } = row as ChartRow
    return (
      <g
        key={name}
        transform={`translate(0 ${barScale?.(name) ?? 0})`}
        className="fill-white text-xs sm:text-sm"
      >
        <text y={-9}>{name}</text>
        <text
          x={innerWidth + valueWidth}
          y={-9}
          textAnchor="end"
          className={ratio > 1 ? "font-semibold" : "fill-neutral-400"}
        >
          {times(ratio)}
        </text>
        <text
          x={yScale(left) + 8}
          y={bandWidth / 4}
          dominantBaseline="central"
          className="fill-neutral-400 text-xs"
        >
          {before}
        </text>
        <text
          x={yScale(right) + 8}
          y={(bandWidth * 3) / 4}
          dominantBaseline="central"
          className="text-xs"
        >
          {after}
        </text>
      </g>
    )
  })
}

type ChartRow = {
  name: string
  ratio: number
  // The length of the bars: the longer one of the two is 1.
  left: number
  right: number
  before: string
  after: string
}

function ComparisonChart({ data }: { data: ChartRow[] }) {
  return (
    // The chart leaves one gap free above the first row, for its name, and one
    // below the last row, which the negative margin takes away.
    <div
      style={{
        height: (data.length + barGap) * rowHeight,
        marginBottom: -barGap * rowHeight,
      }}
    >
      <BarChart
        data={data}
        orientation="horizontal"
        aspectRatio="auto"
        className="h-full"
        barGap={barGap}
        margin={{ top: 0, right: valueWidth, bottom: 0, left: 0 }}
      >
        <Bar dataKey="left" fill={leftColor} lineCap={3} />
        <Bar dataKey="right" fill={rightColor} lineCap={3} />
        <BarLabels />
      </BarChart>
    </div>
  )
}

function AllResults({ group }: { group: Group }) {
  const { left, right, higherIsBetter } = group
  const data = bestFirst(group).map((row) => {
    const [name, before, after, show] = row
    const longest = Math.max(before, after)
    return {
      name,
      ratio: ratioOf(group, row),
      left: before / longest,
      right: after / longest,
      before: show(before),
      after: show(after),
    }
  })
  const half = Math.ceil(data.length / 2)

  return (
    <div className="rounded-2xl border border-white/10 bg-neutral-900/90 p-5 sm:p-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-300">
        <h2 className="mr-auto text-lg font-semibold text-white">
          All results
        </h2>
        {[
          [left, leftColor],
          [right, rightColor],
        ].map(([label, background]) => (
          <span key={label} className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-[3px]" style={{ background }} />
            {label}
          </span>
        ))}
        <span className="text-neutral-400">
          {higherIsBetter ? "Longer is better" : "Shorter is better"}
        </span>
      </div>
      <div className="grid gap-x-12 lg:grid-cols-2">
        <ComparisonChart data={data.slice(0, half)} />
        <ComparisonChart data={data.slice(half)} />
      </div>
      {/* Screen readers cannot read the charts. */}
      <div className="sr-only">
        <table>
          <caption>{group.title}</caption>
          <thead>
            <tr>
              <th>Measurement</th>
              <th>{left}</th>
              <th>{right}</th>
              <th>Ratio</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ name, before, after, ratio }) => (
              <tr key={name}>
                <th>{name}</th>
                <td>{before}</td>
                <td>{after}</td>
                <td>{times(ratio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function BestResult({ group }: { group: Group }) {
  const best = bestFirst(group)[0]
  const [name, before, after, show] = best
  return (
    <div className="text-center">
      <p className="flex justify-center text-7xl font-extrabold tracking-tight text-white tabular-nums [text-shadow:0_6px_20px_rgb(0_0_0/0.5)] sm:text-9xl">
        <SlidingNumber number={ratioOf(group, best)} decimalPlaces={2} />×
      </p>
      <p className="mt-2 font-semibold text-white sm:text-lg">{name}</p>
      <p className="mt-1 text-sm text-neutral-300 sm:text-base">
        {group.left}: {show(before)} → {group.right}: {show(after)}
      </p>
    </div>
  )
}

export function Benchmarks() {
  return (
    // The page is always dark, so the shadcn components inside must be too.
    <section className="dark mx-auto flex w-full max-w-5xl flex-col items-center gap-8 pt-16 pb-16 text-foreground">
      <div className="animate-in text-center duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Benchmarks
        </h1>
        <p className="mt-2 text-sm text-neutral-300 sm:text-base">
          FXServer build 38790 and FXServer-Rust on the same computer.
        </p>
      </div>

      <Tabs.Root
        defaultValue={groups[0].title}
        className="flex w-full flex-col items-center gap-8"
      >
        <Tabs.List
          aria-label="Benchmarks"
          className="relative flex gap-1 rounded-xl border border-white/10 bg-neutral-900/80 p-1 backdrop-blur-md"
        >
          {groups.map(({ title }) => (
            <Tabs.Tab
              key={title}
              value={title}
              className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-neutral-300 hover:bg-white/10 hover:text-white sm:px-3 sm:text-sm data-active:bg-white/10 data-active:text-white"
            >
              {title}
            </Tabs.Tab>
          ))}
        </Tabs.List>

        <div className="w-full">
          {groups.map((group) => (
            <Tabs.Panel
              key={group.title}
              value={group.title}
              className="flex flex-col gap-8"
            >
              <BestResult group={group} />

              <AllResults group={group} />

              <p className="mx-auto max-w-3xl text-center text-xs/relaxed text-balance text-neutral-300">
                {group.notes.join(" ")} Differences below about 10% mean
                nothing. Measured on December 30, 2026 with an Intel i7-13700H,
                32 GB RAM and Windows 11.
              </p>
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
    </section>
  )
}
