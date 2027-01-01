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

const measuredWith =
  "Rust was measured with Beta 52, while other programs were open on the computer."

// Source: docs/benchmarks.md of FxServer-Rust (Beta 52).
export const groups: Group[] = [
  {
    title: "Startup and memory",
    notes: [
      measuredWith,
      "The memory of JavaScript resources was measured with Beta 53.",
      "The rows with stream files come from two starts of each server.",
      "FXServer also checked its license online at startup, Rust did not.",
    ],
    rows: [
      ["Startup with 128 Lua resources", 1538, 571, ms(0)],
      ["Startup with 8 JavaScript resources", 1331, 527, ms(0)],
      ["First start with 1 GB of stream files", 4561, 327, ms(0)],
      ["Second start with 1 GB of stream files", 1428, 160, ms(0)],
      ["Memory with 128 Lua resources", 133, 61, megabytes],
      ["Memory with 8 JavaScript resources", 106, 86, megabytes],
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
      ["1 open connection", 973, 16219, requests],
      ["8 open connections", 9102, 14509, requests],
      ["32 open connections", 8111, 11983, requests],
      ["8 workers, new connection each time", 3680, 4118, requests],
    ],
  },
  {
    title: "Lua",
    notes: [measuredWith],
    rows: [
      ["15,000 KVP reads", 9.49, 3.84, ms(2)],
      ["25,000 GetConvarInt", 10.62, 5.55, ms(2)],
      ["1,000 msgpack.unpack", 6.69, 3.01, ms(2)],
      ["2,000 KVP changes", 16.68, 9.82, ms(2)],
      ["1,000 GlobalState reads", 7.41, 3.68, ms(2)],
      ["4,000 natives by hash", 0.76, 0.52, ms(2)],
      ["4,000 natives by name", 1.14, 0.79, ms(2)],
      ["5,000 rounds of resource information", 35.26, 24.47, ms(2)],
      ["Math in a loop", 1.28, 1.04, ms(2)],
      ["2,000 LoadResourceFile", 182.1, 136, ms(1)],
      ["1,000 TriggerEvent", 18.28, 8.5, ms(2)],
      ["25,000 GetResourceState", 4.03, 3.02, ms(2)],
      ["25,000 GetHashKey", 2.94, 2.02, ms(2)],
      ["1,000 msgpack.pack", 5.66, 1.77, ms(2)],
      ["1,000 TriggerClientEvent", 6.79, 2.62, ms(2)],
      ["300 KVP searches", 3.24, 2.28, ms(2)],
      ["1,000 json.decode", 7.84, 5.02, ms(2)],
      ["3 VerifyPasswordHash", 252.7, 268.5, ms(1)],
      ["1,000 json.encode", 4.09, 2.04, ms(2)],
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
