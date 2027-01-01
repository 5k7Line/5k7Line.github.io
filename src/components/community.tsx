import { useEffect, useState } from "react"

import dreamPvp from "@/assets/dream-pvp.webp"
import phantomCapture from "@/assets/phantom-capture.png"
import riseCity from "@/assets/rise-city.png"
import { repo, repoUrl } from "@/lib/repo"
import { cn } from "@/lib/utils"

// Optional: a GitHub name and where its card leads instead of the GitHub profile.
const customLinks: Record<string, string> = {
  // "Opus67-User": "https://example.com",
}

const partners = [
  {
    name: "Dream PVP",
    logo: dreamPvp,
    link: "https://dreampvp.hu/",
  },
  {
    name: "Phantom Capture",
    logo: phantomCapture,
    link: "https://phantomcapture.hu",
  },
  {
    name: "Rise City RolePlay",
    logo: riseCity,
    logoClass: "max-h-20",
    link: "https://discord.gg/xGyWPWdAsF",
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

const section = "mx-auto max-w-5xl scroll-mt-20 py-10"
const heading = "mb-6 text-2xl font-bold tracking-tight text-white"
const tile =
  "flex rounded-xl border bg-neutral-900 text-sm font-medium text-white transition-colors hover:border-neutral-600"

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
      <h2 className={heading}>Contributors</h2>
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
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {people.map(({ id, login, html_url, total }, i) => (
          <li key={id}>
            <a
              href={customLinks[login] ?? html_url}
              target="_blank"
              rel="noreferrer"
              className={cn(
                tile,
                "h-full flex-col items-center gap-3 px-3 pt-8 pb-5 text-center wrap-anywhere"
              )}
            >
              <span className="relative">
                <img
                  src={`https://avatars.githubusercontent.com/u/${id}?s=160`}
                  alt=""
                  className="size-20 rounded-full bg-white/10"
                />
                {i === 0 && <Crown />}
              </span>
              <span>
                {login}
                <span className="block text-xs font-normal text-neutral-500">
                  {total.toLocaleString("en-US")}{" "}
                  {total === 1 ? "commit" : "commits"}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Partners() {
  return (
    <section id="partners" className={section}>
      <h2 className={heading}>Partners</h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {partners.map(({ name, logo, logoClass, link }) => (
          <li key={name}>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className={cn(tile, "flex-col items-center gap-5 p-6")}
            >
              <span className="flex h-28 items-center">
                <img
                  src={logo}
                  alt=""
                  className={cn("max-h-full max-w-full", logoClass)}
                />
              </span>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
