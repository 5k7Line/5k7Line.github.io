import { Tabs } from "@animate-ui/react/primitives/base-ui/tabs"
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number"
import { Bar, BarChart, useChart } from "@bklit/ui"

import { groups, ratioOf, type Group } from "@/lib/benchmarks"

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

/** The best result stands above the chart, so it is left out here. */
function OtherResults({ group }: { group: Group }) {
  const data = bestFirst(group)
    .slice(1)
    .map((row) => {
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
          Other results
        </h2>
        {[
          ["FXServer", leftColor],
          ["Rust", rightColor],
        ].map(([label, background]) => (
          <span key={label} className="flex items-center gap-2">
            <span className="h-3 w-5 rounded-[3px]" style={{ background }} />
            {label}
          </span>
        ))}
        <span className="text-neutral-400">
          {group.higherIsBetter ? "Longer is better" : "Shorter is better"}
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
              <th>FXServer</th>
              <th>Rust</th>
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
        FXServer: {show(before)} → Rust: {show(after)}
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

              <OtherResults group={group} />

              <p className="mx-auto max-w-3xl text-center text-xs/relaxed text-balance text-neutral-300">
                {group.notes.join(" ")} Differences below about 10% mean
                nothing. Measured on January 1, 2027 with an Intel i7-13700H, 32
                GB RAM and Windows 11.
              </p>
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
    </section>
  )
}
