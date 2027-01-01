const number = (digits: number) => (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

const ms = (digits: number) => (n: number) => `${number(digits)(n)}\u00a0ms`
const requests = (n: number) => `${number(0)(n)}\u00a0req/s`
const megabytes = (n: number) => `${n}\u00a0MB`

export type Group = {
  title: string
  notes: string[]
  higherIsBetter?: boolean
  // [measurement, left column, right column, how to show a value]
  rows: [string, number, number, (n: number) => string][]
}

const measuredWith = "Rust was measured with Beta 55."

// Source: docs/benchmarks.md of FxServer-Rust (Beta 55).
export const groups: Group[] = [
  {
    title: "Startup and memory",
    notes: [
      measuredWith,
      "Each row is the median of five starts.",
      "FXServer also checked its license online at startup, Rust did not.",
    ],
    rows: [
      ["Startup with 128 Lua resources", 947, 340, ms(0)],
      ["Startup with 8 JavaScript resources", 1602, 535, ms(0)],
      ["First start with 1 GB of stream files", 5868, 445, ms(0)],
      ["Second start with 1 GB of stream files", 2051, 215, ms(0)],
      ["Memory with 128 Lua resources", 134, 59, megabytes],
      ["Memory with 8 JavaScript resources", 104, 86, megabytes],
    ],
  },
  {
    title: "HTTP",
    notes: [
      measuredWith,
      "The row with new connections varies a lot between runs.",
    ],
    higherIsBetter: true,
    rows: [
      ["1 open connection", 1006, 13262, requests],
      ["8 open connections", 9032, 15039, requests],
      ["32 open connections", 9168, 10226, requests],
      ["8 workers, new connection each time", 3606, 3432, requests],
    ],
  },
  {
    title: "Lua",
    notes: [measuredWith],
    rows: [
      ["15,000 KVP reads", 11.34, 3.93, ms(2)],
      ["25,000 GetConvarInt", 11.76, 5.7, ms(2)],
      ["1,000 msgpack.unpack", 7.15, 3.01, ms(2)],
      ["2,000 KVP changes", 19.83, 9.83, ms(2)],
      ["1,000 GlobalState reads", 7.83, 3.39, ms(2)],
      ["4,000 natives by hash", 0.79, 0.48, ms(2)],
      ["4,000 natives by name", 1.28, 0.8, ms(2)],
      ["5,000 rounds of resource information", 38.13, 26.95, ms(2)],
      ["Math in a loop", 1.33, 1.01, ms(2)],
      ["2,000 LoadResourceFile", 229.7, 126.3, ms(1)],
      ["1,000 TriggerEvent", 21.38, 8.52, ms(2)],
      ["25,000 GetResourceState", 4.64, 3.2, ms(2)],
      ["25,000 GetHashKey", 3.08, 2.01, ms(2)],
      ["1,000 msgpack.pack", 6.59, 1.61, ms(2)],
      ["1,000 TriggerClientEvent", 7.5, 2.21, ms(2)],
      ["300 KVP searches", 3.71, 2.26, ms(2)],
      ["1,000 json.decode", 8.51, 5.19, ms(2)],
      ["3 VerifyPasswordHash", 306.3, 314.4, ms(1)],
      ["1,000 json.encode", 4.46, 2.05, ms(2)],
    ],
  },
]

export type Row = Group["rows"][number]

/** How many times better the right column is. */
export const ratioOf = ({ higherIsBetter }: Group, [, before, after]: Row) =>
  higherIsBetter ? after / before : before / after

/** A row of the benchmarks page by its name. */
export function findBenchmark(name: string) {
  for (const group of groups) {
    const row = group.rows.find(([row]) => row === name)
    if (row) return { group, row }
  }
  throw new Error(`No benchmark is called ${name}`)
}
