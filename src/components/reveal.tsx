import { useEffect, useRef, useState, type ReactNode } from "react"

/** Plays the hero's entrance animation once, when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setShown(true)
        observer.disconnect()
      },
      { rootMargin: "0px 0px -10% 0px" }
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ animationDelay: `${delay}ms` }}
      className={
        shown
          ? "h-full animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6 motion-reduce:animate-none"
          : "h-full opacity-0"
      }
    >
      {children}
    </div>
  )
}
