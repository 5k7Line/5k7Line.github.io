import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import { FileText, Menu } from "lucide-react"

import logo from "@/assets/logo.png"
import { Contributors, Partners } from "@/components/community"
import { Docs, findTopic } from "@/components/docs"
import { ScrollHint } from "@/components/scroll-hint"
import { Why } from "@/components/why"
import { Button, buttonVariants } from "@/components/ui/button"
import { repoUrl } from "@/lib/repo"
import { scrollToSection } from "@/lib/scroll-to-section"
import { cn } from "@/lib/utils"

// Loaded on its own, so the other pages do not download the chart library.
const Benchmarks = lazy(() =>
  import("@/components/benchmarks").then((m) => ({ default: m.Benchmarks }))
)

const Admin = lazy(() =>
  import("@/components/admin").then((m) => ({ default: m.Admin }))
)

const docsHome = "/docs/setup"

const links = [
  { label: "Home", href: "/home" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Docs", href: docsHome },
]

// While it is empty, the Discord button in the footer is disabled.
const discordUrl = "https://discord.gg/tCRgP7jRbD"

const footerButton =
  "h-9 bg-white/10 px-4 text-sm text-white hover:bg-white/20 hover:text-white"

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
      active && path !== "/home"
        ? `${active.label} - FXServer-Rust`
        : "FXServer-Rust"
  }, [path, active])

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
      className="rounded-md px-3 py-2 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white aria-[current]:bg-white/10 aria-[current]:text-white"
    >
      {label}
    </a>
  ))

  return (
    <div className="flex min-h-svh flex-col p-4 select-none">
      {/* Fixed, so the gradient keeps its shape however long the page gets. */}
      <div className="fixed inset-0 -z-10 bg-neutral-900 bg-linear-to-br from-neutral-900 from-20% to-amber-700/75">
        {/* The logo, repeated over the whole screen as a faint texture. */}
        <svg aria-hidden className="size-full opacity-5">
          <pattern
            id="fx-texture"
            width="120"
            height="84"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-12)"
          >
            <image href={logo} width="40" x="10" y="12" />
            <image href={logo} width="40" x="70" y="54" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#fx-texture)" />
        </svg>
      </div>
      <header className="sticky top-4 z-10 mx-auto flex h-16 w-full max-w-[90rem] items-center gap-2 rounded-2xl border border-white/10 bg-neutral-900/80 px-4 backdrop-blur-md">
        <img
          src={logo}
          alt="FXServer-Rust"
          draggable={false}
          className="pointer-events-none h-5 w-auto"
        />
        <nav aria-label="Main" className="ml-4 hidden gap-1 md:flex">
          {navLinks}
        </nav>
        {/* The admin page puts its Log out button here. */}
        <div id="navbar-actions" className="ml-auto flex" />
        <a
          href={`${repoUrl}/releases`}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants(),
            "h-9 cursor-pointer bg-white px-4 text-sm text-black hover:bg-neutral-200"
          )}
        >
          Download
        </a>
        <Button
          variant="ghost"
          aria-label="Menu"
          popoverTarget="mobile-menu"
          className="size-9 cursor-pointer text-white hover:bg-white/10 hover:text-white md:hidden dark:hover:bg-white/10"
        >
          <Menu className="size-5" />
        </Button>
        <nav
          id="mobile-menu"
          popover="auto"
          aria-label="Mobile"
          onClick={(e) => e.currentTarget.hidePopover()}
          className="inset-x-4 top-22 bottom-auto m-0 w-auto flex-col rounded-2xl border border-white/10 bg-neutral-900 p-2 open:flex md:open:hidden"
        >
          {navLinks}
        </nav>
      </header>
      <main className="flex-1">
        {path === "/benchmarks" ? (
          <Suspense>
            <Benchmarks />
          </Suspense>
        ) : path === "/admin" ? (
          <Suspense>
            <Admin />
          </Suspense>
        ) : firstPart(path) === "docs" ? (
          <Docs path={path} go={go} />
        ) : (
          <>
            {/* 6rem is the header and page padding; pb-16 offsets the header, so the title sits at the true center. */}
            <section className="flex min-h-[calc(100svh-6rem)] flex-col items-center justify-center gap-2 pb-16 text-center">
              {/* paint-order draws the fill over the stroke, so only its outer 1px shows. */}
              <h1 className="animate-in text-[clamp(1.75rem,6.5vw,5rem)] leading-tight font-extrabold tracking-tight whitespace-nowrap text-white duration-700 fill-mode-both [-webkit-text-stroke:2px_var(--color-neutral-900)] [paint-order:stroke_fill] [text-shadow:0_6px_20px_rgb(0_0_0/0.5)] fade-in slide-in-from-bottom-6">
                FXServer-Rust
              </h1>
              <p className="animate-in text-sm text-balance text-neutral-300 delay-150 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 sm:text-base">
                An implementation of FXServer, the server behind FiveM, written
                in Rust.
              </p>
              <div className="mt-4 flex animate-in gap-3 delay-300 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
                <a
                  href={`${repoUrl}/releases`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants(),
                    "embrace h-10 cursor-pointer bg-white px-5 text-sm text-black hover:bg-white"
                  )}
                >
                  Download
                </a>
                <a
                  href={docsHome}
                  onClick={go}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 cursor-pointer gap-2 border-white/20 px-5 text-sm text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15"
                  )}
                >
                  <FileText className="size-4" />
                  Docs
                </a>
              </div>
            </section>
            <Why go={go} />
            <Contributors />
            <Partners />
          </>
        )}
      </main>
      <footer className="mx-auto mt-8 flex w-full max-w-[90rem] flex-col items-center gap-4 rounded-2xl border border-white/10 bg-neutral-900/80 px-4 py-4 text-sm text-neutral-400 md:flex-row">
        <img
          src={logo}
          alt=""
          draggable={false}
          className="pointer-events-none h-5 w-auto"
        />
        <p className="text-center">
          © {new Date().getFullYear()} FXServer-Rust. Released under the{" "}
          <a
            href={`${repoUrl}/blob/main/LICENSE`}
            target="_blank"
            rel="noreferrer"
            className="text-white underline underline-offset-4 hover:text-amber-500"
          >
            Apache-2.0 license
          </a>
          .
        </p>
        <div className="flex gap-2 md:ml-auto">
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants(), footerButton)}
          >
            Github
          </a>
          {discordUrl ? (
            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants(), footerButton)}
            >
              Discord
            </a>
          ) : (
            <Button disabled className={footerButton}>
              Discord
            </Button>
          )}
        </div>
      </footer>
      {/* On the docs the arrow would cover the text, the admin page has nothing below. */}
      {!["docs", "admin"].includes(firstPart(path)) && <ScrollHint />}
    </div>
  )
}

export default App
