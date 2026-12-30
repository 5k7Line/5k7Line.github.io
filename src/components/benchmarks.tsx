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

const groups: {
  title: string
  higherIsBetter?: boolean
  // [measurement, FXServer, Rust, how to show a value]
  rows: [string, number, number, (n: number) => string][]
}[] = [
  {
    title: "Startup and memory with 128 Lua resources",
    rows: [
      ["Startup", 2132, 674, (n) => `${number(0)(n)} ms`],
      ["Memory in use", 170.7, 88.3, (n) => `${number(1)(n)} MiB`],
      ["Private memory", 796, 90.3, (n) => `${number(1)(n)} MiB`],
      ["Idle CPU, one core", 2.3, 0, (n) => (n ? `${n}%` : "<0.5%")],
    ],
  },
  {
    title: "HTTP, requests per second",
    higherIsBetter: true,
    rows: [
      ["1 connection, kept open", 3158, 5514, number(0)],
      ["8 connections, kept open", 6019, 6949, number(0)],
      ["32 connections, kept open", 5915, 6742, number(0)],
      ["1 connection, new for each request", 1266, 1575, number(0)],
      ["8 connections, new for each request", 3643, 4159, number(0)],
      ["32 connections, new for each request", 3471, 3639, number(0)],
    ],
  },
  {
    title: "Lua, milliseconds per batch",
    rows: [
      ["KVP reads", 15.336, 5.694, number(3)],
      ["KVP writes and deletes", 27.257, 14.435, number(3)],
      ["GetConvarInt", 15.827, 8.399, number(3)],
      ["Natives called by hash", 1.214, 0.679, number(3)],
      ["Arithmetic", 0.365, 0.237, number(3)],
      ["Natives called by name", 1.804, 1.211, number(3)],
      ["Lua simulation", 2.142, 1.518, number(3)],
      ["Resource files", 445.371, 344.623, number(3)],
      ["KVP scan over 32 keys", 5.242, 4.125, number(3)],
      ["GetResourceState", 6.217, 4.971, number(3)],
      ["Resource metadata and paths", 36.885, 33.464, number(3)],
      ["GlobalState write and read", 4.655, 4.265, number(3)],
      ["Password check", 330.012, 308.061, number(3)],
      ["msgpack pack and unpack", 15.791, 16.873, number(3)],
      ["GetHashKey", 4.529, 5.428, number(3)],
      ["json.encode and json.decode", 16.46, 22.659, number(3)],
      ["TriggerEvent with a table", 225.457, 329.003, number(3)],
    ],
  },
]

const cell = (best: boolean) =>
  `px-2 sm:px-4 text-right tabular-nums ${best ? "font-semibold text-white" : "text-muted-foreground"}`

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

      <div className="overflow-hidden rounded-lg bg-neutral-900/90 ring-1 ring-foreground/10">
        <Table className="text-xs sm:text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="px-2 sm:px-4">Measurement</TableHead>
              <TableHead className="px-2 text-right sm:px-4">
                FXServer
              </TableHead>
              <TableHead className="px-2 text-right sm:px-4">Rust</TableHead>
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
              {rows.map(([name, fx, rust, show]) => {
                const ratio = higherIsBetter ? rust / fx : fx / rust
                return (
                  <TableRow key={name}>
                    <TableCell className="px-2 whitespace-normal sm:px-4">
                      {name}
                    </TableCell>
                    <TableCell className={cell(ratio < 1)}>
                      {show(fx)}
                    </TableCell>
                    <TableCell className={cell(ratio > 1)}>
                      {show(rust)}
                    </TableCell>
                    <TableCell className={cell(ratio > 1)}>
                      {Number.isFinite(ratio) ? `${ratio.toFixed(2)}×` : "–"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          ))}
        </Table>
      </div>

      <p className="text-xs/relaxed text-neutral-300">
        A ratio above 1× means that Rust is better. FXServer also checked its
        license online at startup and loaded its Cfx components, Rust did not.
        The GlobalState result changed with the launch order, so count it as a
        tie. Measured on December 30, 2026 with an AMD Ryzen 5 5500, 16 GB RAM
        and Windows 11 Pro, without players.
      </p>
    </section>
  )
}
