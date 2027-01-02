import { useEffect, useState } from "react"

import aurum from "@/assets/aurum.png"
import dreamPvp from "@/assets/dream-pvp.webp"
import phantomCapture from "@/assets/phantom-capture.png"
import riseCity from "@/assets/rise-city.png"
import { Reveal } from "@/components/reveal"
import { Button, buttonVariants } from "@/components/ui/button"
import { repo, repoUrl } from "@/lib/repo"
import { cn } from "@/lib/utils"

// Optional: a GitHub name and where its card leads instead of the GitHub profile.
const customLinks: Record<string, string> = {
  // "Opus67-User": "https://example.com",
}

// link: where the Visit button leads. While it is empty, the button is disabled.
const partners = [
  {
    name: "Dream PVP",
    logo: dreamPvp,
    text: "Join the Dream PVP community.",
    link: "https://dreampvp.hu/",
  },
  {
    name: "Phantom Capture",
    logo: phantomCapture,
    text: "Join the Phantom Capture community.",
    link: "https://phantomcapture.hu",
  },
  {
    name: "Rise City RolePlay",
    logo: riseCity,
    logoClass: "max-h-20",
    text: "Join the Rise City RolePlay community.",
    link: "https://discord.gg/xGyWPWdAsF",
  },
  {
    name: "Aurum RolePlay",
    logo: aurum,
    logoClass: "max-h-24",
    text: "Join the Aurum RolePlay community.",
    link: "https://aurumroleplay.org",
  },
]

type Account = { id: number; login: string; html_url: string; type: string }

type Statistic = {
  total: number
  // Missing if the commits belong to no GitHub account.
  author: Account | null
}

/** The numbers of GitHub's own contributors graph: the main branch without merge commits. */
async function loadStatistics() {
  const response = await fetch(
    `https://api.github.com/repos/${repo}/stats/contributors`
  )
  // 202: GitHub counts again after every push to main, which can take minutes.
  if (response.status !== 200) return []
  const all: Statistic[] = await response.json()
  return all.flatMap(({ total, author }) =>
    author ? [{ ...author, total }] : []
  )
}

/** Always ready, but counts merge commits too. */
async function loadList() {
  const response = await fetch(
    `https://api.github.com/repos/${repo}/contributors?per_page=100`
  )
  if (!response.ok) return []
  const all: (Account & { contributions: number })[] = await response.json()
  return all.map((account) => ({ ...account, total: account.contributions }))
}

async function loadContributors() {
  let all = await loadStatistics().catch(() => [])
  if (!all.length) all = await loadList()
  if (!all.length) throw new Error("GitHub sent no contributors")
  return all
    .filter(({ type }) => type !== "Bot")
    .sort((a, b) => b.total - a.total)
}

const section = "mx-auto flex max-w-[90rem] scroll-mt-20 flex-col gap-8 py-8"

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <Reveal>
      <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 text-sm text-neutral-300 sm:text-base">{text}</p>
    </Reveal>
  )
}

/**
 * Sits on a picture of 80 x 80 px. The lower edge is an arc around the middle of the
 * picture, and the crown is turned around that same point, so it always fits the circle.
 */
function Crown() {
  return (
    <svg
      viewBox="0 0 48 36"
      role="img"
      aria-label="Most commits"
      className="absolute top-[-26px] left-4 h-9 w-12 origin-[24px_66px] rotate-[-14deg]"
    >
      <path
        d="M6 33 4 13 14.5 20 24 7 33.5 20 44 13 42 33A38 38 0 0 0 6 33Z"
        strokeWidth="3"
        strokeLinejoin="round"
        className="fill-amber-400 stroke-amber-400"
      />
    </svg>
  )
}

export function Contributors() {
  const [people, setPeople] = useState<
    Awaited<ReturnType<typeof loadContributors>>
  >([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    loadContributors()
      .then(setPeople)
      .catch(() => setFailed(true))
  }, [])

  return (
    <section id="cont" className={section}>
      <Heading
        title="Contributors"
        text="The people who build FXServer-Rust."
      />
      {failed && (
        <a
          href={`${repoUrl}/graphs/contributors`}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-white underline underline-offset-4 hover:text-amber-500"
        >
          See the contributors on GitHub
        </a>
      )}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {people.map(({ id, login, html_url, total }, i) => (
          <li key={id}>
            <Reveal delay={Math.min(i, 5) * 100}>
              <a
                href={customLinks[login] ?? html_url}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-neutral-900/90 px-3 py-5 text-center text-sm font-medium wrap-anywhere text-white transition-colors hover:border-amber-700"
              >
                <span className="relative">
                  <img
                    src={`https://avatars.githubusercontent.com/u/${id}?s=160`}
                    alt=""
                    draggable={false}
                    className="pointer-events-none size-20 rounded-full bg-white/10"
                  />
                  {i === 0 && <Crown />}
                </span>
                <span>
                  {login}
                  <span className="block text-xs font-normal text-neutral-400">
                    {total.toLocaleString("en-US")}{" "}
                    {total === 1 ? "commit" : "commits"}
                  </span>
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

const joinButton =
  "h-9 w-full bg-white/10 text-sm text-white hover:bg-white/20 hover:text-white"

export function Partners() {
  return (
    <section id="partners" className={section}>
      <Heading title="Partners" text="The communities we work with." />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {partners.map(({ name, logo, logoClass, text, link }, i) => (
          <li key={name}>
            <Reveal delay={i * 150}>
              <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-neutral-900/90 p-5 text-center">
                <div className="flex h-44 w-full items-center justify-center rounded-xl bg-black/40 p-5">
                  <img
                    src={logo}
                    alt=""
                    draggable={false}
                    className={cn(
                      "pointer-events-none max-h-full max-w-full",
                      logoClass
                    )}
                  />
                </div>
                <h3 className="mt-5 font-semibold text-white">{name}</h3>
                <p className="mt-1 mb-5 text-sm text-neutral-400">{text}</p>
                {link ? (
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit ${name}`}
                    className={cn(buttonVariants(), joinButton)}
                  >
                    Visit
                  </a>
                ) : (
                  <Button disabled className={joinButton}>
                    Visit
                  </Button>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
