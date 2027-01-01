import { useEffect, useState } from "react"
import { ArrowDown } from "lucide-react"

/** A small bouncing arrow, shown at the top of a page that continues further down. */
export function ScrollHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => {
      const below = document.documentElement.scrollHeight - innerHeight
      setVisible(scrollY < 10 && below > 40)
    }
    // Also runs at the start, and when another page or loaded data changes the height.
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      observer.disconnect()
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [])

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-10 mx-auto w-fit text-white transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      {/* Bounces by a quarter of its own height, so 5px. */}
      <ArrowDown className="size-5 animate-bounce" />
    </div>
  )
}
