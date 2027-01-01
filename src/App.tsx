import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import { Menu } from "lucide-react"

import logo from "@/assets/logo.png"
import { Contributors, Partners } from "@/components/community"
import { Docs, findTopic } from "@/components/docs"
import { Button, buttonVariants } from "@/components/ui/button"
import { repoUrl } from "@/lib/repo"
import { scrollToSection } from "@/lib/scroll-to-section"
import { cn } from "@/lib/utils"

// Loaded on its own, so the other pages do not download the chart library.
const Benchmarks = lazy(() =>
  import("@/components/benchmarks").then((m) => ({ default: m.Benchmarks }))
)

const docsHome = "/docs/setup"

const links = [
  { label: "Home", href: "/home" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Docs", href: docsHome },
]

const discordUrl = "https://discord.gg/tCRgP7jRbD"

const firstPart = (path: string) => path.split("/")[1]

/** The address without a slash at the end. "/" and "/docs" lead to their first page, old docs pages to the new ones. */
function currentPath() {
  const path = location.pathname.replace(/\/+$/, "") || "/home"
  return firstPart(path) === "docs" ? findTopic(path).path : path
}

export function App() {
  const [path, setPath] = useState(currentPath)
  const active = links.find(({ href }) => firstPart(href) === firstPart(path))

  useEffect(() => {
    if (location.pathname !== path)
      history.replaceState(null, "", path + location.search + location.hash)
    document.title =
      firstPart(path) === "docs"
        ? `${findTopic(path).title} - FXServer-Rust`
        : path === "/benchmarks"
          ? "Benchmarks - FXServer-Rust"
          : "FXServer-Rust"
  }, [path])

  useEffect(() => {
    // The browser looked for the #section before React rendered it.
    document.getElementById(location.hash.slice(1))?.scrollIntoView()

    const onPopState = () => setPath(currentPath())
    addEventListener("popstate", onPopState)
    return () => removeEventListener("popstate", onPopState)
  }, [])

  /** Changes the page without a reload, or scrolls if the link is on this page. */
  function go(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    const { href, hash, pathname } = event.currentTarget
    if (pathname === path) return scrollToSection(event)

    event.preventDefault()
    history.pushState(null, "", href)
    flushSync(() => setPath(pathname))
    scrollTo(0, 0)
    document.getElementById(hash.slice(1))?.scrollIntoView()
  }

  const navLinks = links.map(({ label, href }) => (
    <a
      key={label}
      href={href}
      onClick={go}
      aria-current={active?.href === href ? "page" : undefined}
      className="rounded-md px-3 py-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white aria-[current]:text-white"
    >
      {label}
    </a>
  ))

  const download = (className: string) => (
    <a
      href={`${repoUrl}/releases`}
      target="_blank"
      rel="noreferrer"
      className={cn(
        buttonVariants(),
        "cursor-pointer bg-white text-sm text-black hover:bg-neutral-200",
        className
      )}
    >
      Download
    </a>
  )

  return (
    // The site is always dark, so the shadcn components inside must be too.
    <div className="dark flex min-h-svh flex-col bg-neutral-950 text-foreground">
      <header className="sticky top-0 z-10 border-b bg-neutral-950/85 px-4 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-2">
          <a href="/home" onClick={go} aria-label="FXServer-Rust">
            <img src={logo} alt="" className="h-5 w-auto" />
          </a>
          <nav aria-label="Main" className="ml-6 hidden gap-1 md:flex">
            {navLinks}
          </nav>
          {/* The first screen of the home page has its own button. */}
          {path !== "/home" && download("ml-auto h-9 px-4")}
          <Button
            variant="ghost"
            aria-label="Menu"
            popoverTarget="mobile-menu"
            className={cn(
              "size-9 cursor-pointer text-white md:hidden",
              path === "/home" && "ml-auto"
            )}
          >
            <Menu className="size-5" />
          </Button>
          <nav
            id="mobile-menu"
            popover="auto"
            aria-label="Mobile"
            onClick={(e) => e.currentTarget.hidePopover()}
            className="inset-x-4 top-18 bottom-auto m-0 w-auto flex-col rounded-xl border bg-neutral-900 p-2 open:flex md:open:hidden"
          >
            {navLinks}
          </nav>
        </div>
      </header>
      <main className="flex-1 px-4">
        {path === "/benchmarks" ? (
          <Suspense>
            <Benchmarks />
          </Suspense>
        ) : firstPart(path) === "docs" ? (
          <Docs path={path} go={go} />
        ) : (
          <>
            <section className="relative isolate mx-auto flex max-w-5xl flex-col items-center py-28 text-center sm:py-40">
              <div className="absolute inset-0 -z-10 bg-radial from-amber-700/25 to-transparent to-60%" />
              <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
                FXServer-Rust
              </h1>
              <p className="mt-4 text-base text-balance text-neutral-400 sm:text-lg">
                A FiveM server written in Rust. One file, with txAdmin included.
              </p>
              <div className="mt-8 flex gap-3">
                {download("h-10 px-5")}
                <a
                  href={docsHome}
                  onClick={go}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 cursor-pointer px-5 text-sm text-white"
                  )}
                >
                  Get started
                </a>
              </div>
            </section>
            <Contributors />
            <Partners />
          </>
        )}
      </main>
      <footer className="mt-16 border-t px-4">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 py-6 text-sm text-neutral-500">
          <p className="mr-auto">© {new Date().getFullYear()} FXServer-Rust</p>
          {[
            ["Apache-2.0 license", `${repoUrl}/blob/main/LICENSE`],
            ["GitHub", repoUrl],
            ["Discord", discordUrl],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-white"
            >
              {label}
            </a>
          ))}
        </div>
      </footer>
    </div>
  )
}

export default App
