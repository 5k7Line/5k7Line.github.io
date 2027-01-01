import {
  createContext,
  useContext,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"
import { Check, Copy, Info, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

export type Go = (event: MouseEvent<HTMLAnchorElement>) => void

/** Opens a link of this site without a reload. */
export const GoContext = createContext<Go>(() => {})

export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** Plain text with `code` and [links](/docs/settings). */
export function Text({ children }: { children: string }) {
  const go = useContext(GoContext)
  return children.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("`"))
      return (
        <code
          key={i}
          className="rounded-sm bg-white/8 px-1.5 py-0.5 font-mono text-[0.8125rem] wrap-anywhere text-neutral-100"
        >
          {part.slice(1, -1)}
        </code>
      )
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (!link) return part
    const outside = link[2].startsWith("http")
    return (
      <a
        key={i}
        href={link[2]}
        {...(outside
          ? { target: "_blank", rel: "noreferrer" }
          : { onClick: go })}
        className="text-amber-400 underline-offset-4 hover:underline"
      >
        <Text>{link[1]}</Text>
      </a>
    )
  })
}

export function P({ children }: { children: string }) {
  return (
    <p>
      <Text>{children}</Text>
    </p>
  )
}

export function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 marker:text-neutral-600">
      {items.map((item) => (
        <li key={item}>
          <Text>{item}</Text>
        </li>
      ))}
    </ul>
  )
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="list-decimal space-y-1.5 pl-5 marker:text-neutral-500">
      {items.map((item) => (
        <li key={item}>
          <Text>{item}</Text>
        </li>
      ))}
    </ol>
  )
}

export function Note({
  children,
  warning,
}: {
  children: string
  warning?: boolean
}) {
  const Icon = warning ? TriangleAlert : Info
  return (
    <p
      className={`flex gap-3 border-l-2 py-1 pl-4 ${warning ? "border-amber-500 text-amber-100" : "border-neutral-600"}`}
    >
      <Icon
        className={`mt-1 size-4 shrink-0 ${warning ? "text-amber-500" : "text-neutral-500"}`}
      />
      <span>
        <Text>{children}</Text>
      </span>
    </p>
  )
}

// Comments, texts, values, and the command at the start of a line.
const tokens =
  /((?:#|-- ).*)|("[^"]*")|\b(true|false|on|off|allow|deny|\d+)\b|^([ \t]*\w+)/gm
const tokenColors = [
  undefined,
  "text-neutral-500",
  "text-emerald-300",
  "text-sky-300",
  "text-amber-400",
]

/** split() with four groups returns plain text at every fifth place, then one slot per group. */
function highlight(code: string) {
  return code.split(tokens).map((text, i) => (
    <span key={i} className={tokenColors[i % 5]}>
      {text}
    </span>
  ))
}

/** Code with a label that says where it belongs. */
export function Code({ label, children }: { label: string; children: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <figure className="overflow-hidden rounded-lg border bg-neutral-900">
      <figcaption className="flex items-center justify-between py-1 pr-1 pl-4 text-xs text-neutral-500">
        {label}
        <Button
          variant="ghost"
          size="icon"
          aria-label={copied ? "Copied" : "Copy"}
          onClick={copy}
          className="cursor-pointer text-neutral-500 hover:text-white"
        >
          {copied ? <Check className="text-amber-500" /> : <Copy />}
        </Button>
      </figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto px-4 pb-4 font-mono text-[0.8125rem]/relaxed text-neutral-200"
      >
        {highlight(children)}
      </pre>
    </figure>
  )
}

/** Name, details such as the type or the default, and meaning. */
export type Row = [name: string, meaning: string, details?: string]

/** linked: other pages can link to a row, so its name must be unique on the page. */
export function Rows({ rows, linked }: { rows: Row[]; linked?: boolean }) {
  return (
    <dl className="divide-y border-y">
      {rows.map(([name, meaning, details]) => (
        <div
          key={name}
          id={linked ? slug(name) : undefined}
          className="grid scroll-mt-24 gap-x-6 gap-y-1 py-3 md:grid-cols-[15rem_minmax(0,1fr)]"
        >
          <dt>
            <span className="font-mono text-[0.8125rem]/6 wrap-anywhere text-neutral-100">
              {name}
            </span>
            {details && (
              <span className="block text-xs text-neutral-500">{details}</span>
            )}
          </dt>
          <dd>
            <Text>{meaning}</Text>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
        {title}
      </h3>
      {children}
    </div>
  )
}

/** Every native and event has the same parts in the same order. */
export function Entry({
  text,
  syntax,
  arguments: rows,
  fields,
  returns,
  hash,
  notes,
  example,
  more,
}: {
  text: string
  syntax?: string
  arguments: Row[]
  fields?: { of: string; rows: Row[] }
  returns?: string
  hash?: string
  notes?: string[]
  example: string
  more?: { title: string; code: string }
}) {
  return (
    <div className="space-y-6">
      <P>{text}</P>
      {syntax && <Code label="Syntax">{syntax}</Code>}
      <Part title="Arguments">
        <Rows rows={rows} />
      </Part>
      {fields && (
        <Part title={`Fields of ${fields.of}`}>
          <Rows rows={fields.rows} />
        </Part>
      )}
      {returns && (
        <Part title="Returns">
          <P>{returns}</P>
        </Part>
      )}
      {hash && (
        <Part title="Hash">
          <P>{`\`${hash}\``}</P>
        </Part>
      )}
      {notes && (
        <Part title="Notes">
          <List items={notes} />
        </Part>
      )}
      <Part title="Example">
        <Code label="Lua">{example}</Code>
        {more && <Code label={more.title}>{more.code}</Code>}
      </Part>
    </div>
  )
}
