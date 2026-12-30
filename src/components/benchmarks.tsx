import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const number = (digits: number) => (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

const ms = (digits: number) => (n: number) => `${number(digits)(n)} ms`
const megabytes = (n: number) => `${n} MB`

type Group = {
  title: string
  higherIsBetter?: boolean
  // [measurement, left column, right column, how to show a value]
  rows: [string, number, number, (n: number) => string][]
}

// Source: docs/benchmarks.md of FxServer-Rust (Beta 42). The rows with * have the
// newer Rust value from the Beta 43 release notes, measured on the same computer.
const comparedWithFxServer: Group[] = [
  {
    title: "Startup and memory",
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
    title: "HTTP, requests per second",
    higherIsBetter: true,
    rows: [
      ["1 open connection", 897, 7371, number(0)],
      ["8 open connections", 8004, 16624, number(0)],
      ["32 open connections", 10139, 15377, number(0)],
      ["8 workers, new connection each time", 22150, 32496, number(0)],
    ],
  },
  {
    title: "Lua, milliseconds",
    rows: [
      ["15,000 KVP reads", 10.12, 3.98, number(2)],
      ["25,000 GetConvarInt", 10.55, 5.74, number(2)],
      ["1,000 msgpack.unpack*", 6.52, 3.75, number(2)],
      ["2,000 KVP changes", 16.87, 10.07, number(2)],
      ["1,000 GlobalState reads*", 7.34, 4.62, number(2)],
      ["4,000 natives by hash", 0.8, 0.51, number(2)],
      ["4,000 natives by name", 1.14, 0.83, number(2)],
      ["5,000 rounds of resource information", 35.01, 25.57, number(2)],
      ["Math in a loop", 1.31, 0.98, number(2)],
      ["2,000 LoadResourceFile", 173.8, 130.7, number(1)],
      ["1,000 TriggerEvent*", 16.99, 13.4, number(2)],
      ["25,000 GetResourceState", 3.93, 3.27, number(2)],
      ["25,000 GetHashKey*", 2.94, 2.47, number(2)],
      ["1,000 msgpack.pack", 5.68, 5.1, number(2)],
      ["1,000 TriggerClientEvent", 6.65, 6.04, number(2)],
      ["300 KVP searches", 3.17, 2.95, number(2)],
      ["1,000 json.decode", 7.79, 7.56, number(2)],
      ["3 VerifyPasswordHash", 256.5, 266.3, number(1)],
      ["1,000 json.encode*", 3.86, 4.8, number(2)],
    ],
  },
]

const comparedWithBeta42: Group[] = [
  {
    title: "New in Beta 43",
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

const cell = (best: boolean) =>
  `px-2 sm:px-4 text-right tabular-nums ${best ? "font-semibold text-white" : "text-muted-foreground"}`

function Results({
  left,
  right,
  groups,
}: {
  left: string
  right: string
  groups: Group[]
}) {
  return (
    <div className="overflow-hidden rounded-lg bg-neutral-900/90 ring-1 ring-foreground/10">
      <Table className="text-xs sm:text-sm">
        <TableHeader>
          <TableRow>
            <TableHead className="px-2 sm:px-4">Measurement</TableHead>
            <TableHead className="px-2 text-right sm:px-4">{left}</TableHead>
            <TableHead className="px-2 text-right sm:px-4">{right}</TableHead>
            <TableHead className="px-2 text-right sm:px-4">Ratio</TableHead>
          </TableRow>
        </TableHeader>
        {groups.map(({ title, higherIsBetter, rows }) => (
          <TableBody key={title}>
            <TableRow className="bg-white/5 hover:bg-white/5">
              <TableHead
                colSpan={4}
                scope="colgroup"
                className="px-2 font-semibold whitespace-normal text-amber-500 sm:px-4"
              >
                {title}
              </TableHead>
            </TableRow>
            {rows.map(([name, before, after, show]) => {
              const ratio = higherIsBetter ? after / before : before / after
              return (
                <TableRow key={name}>
                  <TableCell className="px-2 whitespace-normal sm:px-4">
                    {name}
                  </TableCell>
                  <TableCell className={cell(ratio < 1)}>
                    {show(before)}
                  </TableCell>
                  <TableCell className={cell(ratio > 1)}>
                    {show(after)}
                  </TableCell>
                  <TableCell className={cell(ratio > 1)}>
                    {ratio.toFixed(2)}×
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        ))}
      </Table>
    </div>
  )
}

export function Benchmarks() {
  return (
    // The page is always dark, so the shadcn components inside must be too.
    <section className="dark flex flex-col gap-4 pt-8 pb-16 text-foreground lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Benchmarks
        </h1>
        <p className="mt-2 text-sm text-neutral-300 sm:text-base">
          FXServer build 38790 and FXServer-Rust on the same computer. The
          better result is bold.
        </p>
      </div>

      <Results left="FXServer" right="Rust" groups={comparedWithFxServer} />
      <p className="text-xs/relaxed text-neutral-300">
        A ratio above 1× means that Rust is better. Differences below about 10%
        mean nothing. Rust was measured with Beta 42. The rows with * were
        measured again with Beta 43, in a separate run on the same computer.
        FXServer also checked its license online at startup, Rust did not.
      </p>

      <Results left="Beta 42" right="Beta 43" groups={comparedWithBeta42} />
      <p className="text-xs/relaxed text-neutral-300">
        The Fog of War rows are the time of one server tick with simulated
        players. Everything was measured on December 30, 2026 with an Intel
        i7-13700H, 32 GB RAM and Windows 11.
      </p>
    </section>
  )
}
