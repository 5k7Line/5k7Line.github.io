import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import { Servers } from "@/components/servers"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// The Client ID of the Discord application, it is not a secret.
const clientId = "1588664074303049809"

const adminIds = ["1430646636539019424", "1290979703699542112"]

const tokenKey = "admin-token"
const stateKey = "admin-state"

type User = { id: string; username: string; global_name: string | null }

function logIn() {
  // Discord sends it back, which proves that the login was started here.
  const state = crypto.randomUUID()
  sessionStorage.setItem(stateKey, state)
  location.href = `https://discord.com/oauth2/authorize?${new URLSearchParams({
    client_id: clientId,
    response_type: "token",
    redirect_uri: `${location.origin}/admin`,
    scope: "identify",
    state,
  })}`
}

/** Moves the token that Discord put behind the # out of the address. */
function takeToken() {
  const answer = new URLSearchParams(location.hash.slice(1))
  if (!answer.has("state")) return
  history.replaceState(null, "", location.pathname)
  const token = answer.get("access_token")
  if (token && answer.get("state") === sessionStorage.getItem(stateKey))
    sessionStorage.setItem(tokenKey, token)
  sessionStorage.removeItem(stateKey)
}

/** The logged in Discord user, or null without a valid login. */
async function loadUser(): Promise<User | null> {
  takeToken()
  const token = sessionStorage.getItem(tokenKey)
  if (!token) return null
  const response = await fetch("https://discord.com/api/v10/users/@me", {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (response.status === 401) {
    sessionStorage.removeItem(tokenKey)
    return null
  }
  if (!response.ok) throw new Error(`Discord answered ${response.status}`)
  return response.json()
}

export function Admin() {
  const [user, setUser] = useState<User | null>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    loadUser()
      .then(setUser)
      .catch(() => setFailed(true))
  }, [])

  function logOut() {
    sessionStorage.removeItem(tokenKey)
    setUser(null)
  }

  const name = user?.global_name ?? user?.username
  const allowed = user && adminIds.includes(user.id)
  const token = sessionStorage.getItem(tokenKey)

  const navbar = document.getElementById("navbar-actions")

  let message = ""
  if (failed) message = "Discord could not be reached. Reload the page."
  else if (user === undefined) message = "Loading..."
  else if (user && !allowed) message = `${name} has no access to this page.`

  return (
    <section
      className={cn(
        "flex flex-col items-center gap-5 pt-8 pb-16",
        !allowed && "min-h-[calc(100svh-6rem)] justify-center text-center"
      )}
    >
      <h1 className="sr-only">Admin</h1>
      {message && (
        <p role="status" className="text-sm text-neutral-300 sm:text-base">
          {message}
        </p>
      )}
      {allowed && token && <Servers token={token} />}
      {user === null && (
        <Button
          onClick={logIn}
          className="h-10 cursor-pointer bg-white px-5 text-sm text-black hover:bg-neutral-200"
        >
          Log in with Discord
        </Button>
      )}
      {user &&
        navbar &&
        createPortal(
          <Button
            onClick={logOut}
            className="h-9 cursor-pointer bg-white/10 px-4 text-sm text-white hover:bg-white/20"
          >
            Log out
          </Button>,
          navbar
        )}
    </section>
  )
}
