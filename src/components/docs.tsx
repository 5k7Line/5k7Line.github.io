import { useState, type MouseEvent, type ReactNode } from "react"
import { ArrowUpRight, Check, Copy, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { repoUrl } from "@/lib/repo"

// Comments, texts, values, and the command at the start of a line.
const tokens =
  /((?:#|-- ).*)|("[^"]*")|\b(true|false|on|off|allow|deny|\d+)\b|^([ \t]*\w+)/gm
const tokenColors = [
  undefined,
  "text-neutral-400",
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
function Code({ label, children }: { label: string; children: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <figure className="overflow-hidden rounded-lg border bg-black/40">
      <figcaption className="flex items-center justify-between border-b bg-white/5 py-1 pr-1 pl-4 text-xs text-neutral-400">
        {label}
        <Button
          variant="ghost"
          size="icon"
          aria-label={copied ? "Copied" : "Copy"}
          onClick={copy}
          className="cursor-pointer text-neutral-400 hover:text-white"
        >
          {copied ? <Check className="text-amber-500" /> : <Copy />}
        </Button>
      </figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-[0.8125rem]/relaxed text-neutral-200"
      >
        {highlight(children)}
      </pre>
    </figure>
  )
}

/** Commands or settings with their meaning. */
function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y rounded-lg border">
      {rows.map(([name, meaning]) => (
        <div
          key={name}
          className="grid gap-x-6 gap-y-1.5 px-4 py-3 md:grid-cols-[1fr_2fr]"
        >
          <dt className="font-mono text-[0.8125rem]/6 wrap-anywhere text-amber-400">
            {name}
          </dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const topics: {
  path: string
  title: string
  description: string
  content?: ReactNode
  sections?: { title: string; content: ReactNode }[]
  notes?: ReactNode[]
}[] = [
  {
    path: "/docs/extra_settings",
    title: "Extra settings",
    description:
      "Fog of War and other settings and commands that the original FXServer does not have.",
    sections: [
      {
        title: "Fog of War",
        content: (
          <>
            <p>
              Does not send players behind walls and props, so cheaters cannot
              see them. It is for GTA V Legacy and needs OneSync. Add this to{" "}
              <code>server.cfg</code>:
            </p>
            <Code label="server.cfg">{`set onesync on
set sv_enableFogOfWar true`}</Code>
            <p>
              The first start downloads the two map files into the server data
              folder. Restart the server once after that. A working Fog of War
              prints nothing, the console shows only problems and downloads.
            </p>
          </>
        ),
      },
      {
        title: "Turn Fog of War off while the server runs",
        content: (
          <>
            <p>
              Enter this in the console. <code>true</code> turns it back on, if
              the server was started with it.
            </p>
            <Code label="Server console">{`set sv_enableFogOfWar false`}</Code>
          </>
        ),
      },
      {
        title: "Let admins see through cover",
        content: (
          <>
            <p>
              Add the first line to <code>server.cfg</code>. The second one
              takes the right away at once, from the console.
            </p>
            <Code label="server.cfg and console">{`add_ace group.admin bypassFOW allow
remove_ace group.admin bypassFOW allow`}</Code>
          </>
        ),
      },
      {
        title: "How Fog of War works",
        content: (
          <>
            <p>
              For every player, the server checks if walls, props or custom maps
              are between them and the others. A player who is fully covered is
              not sent at all, together with their vehicle. Shortly before they
              would come into view, the server sends them again, so they do not
              pop up late at a corner.
            </p>
            <p>
              <code>sv_fogOfWarPadding</code> sets how far behind a corner, in
              meters, a player is already sent. A higher value shows players
              earlier when they step out, but also shows more to a cheater. It
              goes from 0 to 5 and can be changed while the server runs.
            </p>
            <Code label="server.cfg">{`set sv_fogOfWarPadding 1.2`}</Code>
          </>
        ),
      },
      {
        title: "Report hits through walls",
        content: (
          <>
            <p>
              The shot check tells you in the console when a player hits another
              player through a solid wall. It never changes the damage. It needs
              OneSync and the same map files, but Fog of War can stay off.
            </p>
            <Code label="server.cfg">{`set sv_shotCheck true`}</Code>
          </>
        ),
      },
      {
        title: "Find wallhacks with a decoy player",
        content: (
          <>
            <p>
              A decoy is a made-up player that only the tested player receives.
              It exists only while a wall hides it, so an honest player should
              not see it. A cheat that shows players through walls does. The
              server counts how often the tested player aims at it or shoots at
              it through the wall, and compares that with rounds without a
              decoy. It never kicks or bans. It needs OneSync <code>on</code>{" "}
              and Fog of War.
            </p>
            <Code label="server.cfg">{`set sv_randomWhTest true
set sv_decoyLearning true`}</Code>
            <Rows
              rows={[
                [
                  "sv_randomWhTest",
                  "true tests random players by itself, up to 3 at once. The console shows only suspicious results and hits. It starts when the server has learned 20 minutes of movement from your players.",
                ],
                [
                  "sv_decoyLearning",
                  "true learns how your players walk, turn and look around, so the decoy moves like them. It walks up to corners, stops as if to peek and goes back. sv_randomWhTest turns it on too. No names are saved.",
                ],
              ]}
            />
            <p>
              To test one player yourself, use <code>SetPlayerDecoy</code> from
              the Extra natives page.
            </p>
          </>
        ),
      },
      {
        title: "Other settings in server.cfg",
        content: (
          <>
            <Code label="server.cfg">{`set sv_syncThreads 4
set sv_monitorEditWarning false
set sv_updateNotice false
set sv_performancePage true`}</Code>
            <Rows
              rows={[
                [
                  "sv_syncThreads",
                  "The most processor cores that prepare player updates. A small server uses one, more join only when the work needs them. With Fog of War it is always one. The default is 4. Can be changed while the server runs.",
                ],
                [
                  "sv_monitorEditWarning",
                  "false hides the warning that the included txAdmin files were edited. The default is true.",
                ],
                [
                  "sv_updateNotice",
                  "false hides the message at every start that a newer FXServer-Rust is out. The server never updates itself. The default is true.",
                ],
                [
                  "sv_performancePage",
                  "true turns on the performance page at every start. The default is false.",
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: "Find what makes the server slow",
        content: (
          <>
            <p>Enter these in the server console:</p>
            <Rows
              rows={[
                [
                  "rustperf page",
                  "Prints a secret link to a page that shows live what each resource and event costs. rustperf page off turns it off.",
                ],
                [
                  "rustperf",
                  "Lists the players, their ping and the Lua memory of every resource.",
                ],
                [
                  "rustperf on",
                  "Also shows every 5 seconds how much CPU time each Lua resource used. rustperf off stops it.",
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: "Environment variables",
        content: (
          <>
            <p>Set them in PowerShell before you start the server:</p>
            <Code label="PowerShell">{`$env:FXSERVER_STARTUP_PROFILE = 1
.\\FXServer.exe +exec server.cfg`}</Code>
            <Rows
              rows={[
                [
                  "FXSERVER_STARTUP_PROFILE",
                  "1 shows how long each step of the startup takes. Use it to find a slow resource.",
                ],
                [
                  "FXSERVER_OXMYSQL_URL",
                  "The database connection. It is used before mysql_connection_string.",
                ],
              ]}
            />
          </>
        ),
      },
    ],
    notes: [
      "A shot check report and a decoy result are hints, not proof. Never ban automatically because of them.",
      "Name tags, blips and player lists of your scripts can show the decoy to an honest player. Turn them off for players who are not in sight.",
      "Fences, chain link, leaves and glass do not hide anyone.",
      "Custom maps in started resources block sight too.",
      "Fog of War is not a complete anti-cheat. Voice, blips and script messages can still reveal positions.",
      "In Local mode players have only an ip: identifier, so an admin set by license: or fivem: is not recognized there.",
      "Everyone with the link of the performance page sees its data. The link is new each time the page is turned on.",
    ],
  },
  {
    path: "/docs/extra_natives",
    title: "Extra natives",
    description:
      "Server natives and events that the original FXServer does not have.",
    sections: [
      {
        title: "SetCanSeePlayer",
        content: (
          <>
            <p>
              Hides a player from everyone, or lets one player see through
              cover.
            </p>
            <Code label="Lua">{`SetCanSeePlayer(serverId, visible, bypassFOW)`}</Code>
            <Rows
              rows={[
                ["serverId", "The player."],
                [
                  "visible",
                  "false hides the player from everyone, even from admins with bypassFOW. This also works without Fog of War. true is normal.",
                ],
                [
                  "bypassFOW",
                  "true lets this player see through cover. Players hidden with visible stay hidden. You can leave it out.",
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: "Example: a vanish command",
        content: (
          <>
            <Code label="Lua">{`local hidden = {}

RegisterCommand("vanish", function(source)
  if source == 0 then return end
  hidden[source] = not hidden[source]
  SetCanSeePlayer(source, not hidden[source])
end, true)

AddEventHandler("playerDropped", function()
  hidden[source] = nil
end)`}</Code>
            <p>
              Allow the command for your admins in <code>server.cfg</code>:
            </p>
            <Code label="server.cfg">{`add_ace group.admin command.vanish allow`}</Code>
          </>
        ),
      },
      {
        title: "Example: a spectator camera",
        content: (
          <>
            <p>
              With Fog of War, a free camera does not see players behind cover.
              Turn the filter off for that player while they spectate:
            </p>
            <Code label="Lua">{`SetCanSeePlayer(serverId, true, true)

-- When they stop
SetCanSeePlayer(serverId, true)`}</Code>
          </>
        ),
      },
      {
        title: "SetPlayerDecoy",
        content: (
          <>
            <p>
              Tests one player with a decoy player. The tested player never gets
              to see it without a cheat.
            </p>
            <Code label="Lua">{`SetPlayerDecoy(serverId, duration, x, y, z)`}</Code>
            <Rows
              rows={[
                ["serverId", "The player to test."],
                [
                  "duration",
                  "Milliseconds, up to 3600000. Use at least 600000 without a place. 0 stops the test.",
                ],
                [
                  "x, y, z",
                  "Where the decoy starts. It appears only while a wall hides this place from the player. Leave it out and the server picks the places itself.",
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: "Example: a test command",
        content: (
          <>
            <Code label="Lua">{`RegisterCommand("wallhacktest", function(source, args)
  SetPlayerDecoy(args[1], 600000)
end, true)`}</Code>
            <p>
              Allow the command for your admins in <code>server.cfg</code>:
            </p>
            <Code label="server.cfg">{`add_ace group.admin command.wallhacktest allow`}</Code>
          </>
        ),
      },
      {
        title: "Event: playerShotThroughWall",
        content: (
          <>
            <p>
              Runs when the shot check (<code>sv_shotCheck</code>) reports a hit
              through a solid wall.
            </p>
            <Code label="Lua">{`AddEventHandler("playerShotThroughWall", function(attacker, victim, hit)
  print(attacker, victim, hit.weapon, hit.distance, hit.count)
end)`}</Code>
          </>
        ),
      },
      {
        title: "Event: playerShotDecoy",
        content: (
          <>
            <p>
              Runs at once when a player shoots at a hidden decoy.{" "}
              <code>hit</code> is true when a bullet hit it through the wall. It
              is false for a shot towards it, which can also be chance.
            </p>
            <Code label="Lua">{`AddEventHandler("playerShotDecoy", function(player, shot)
  print(GetPlayerName(player), shot.hit, shot.distance, shot.random)
end)`}</Code>
          </>
        ),
      },
      {
        title: "Event: playerDecoyResult",
        content: (
          <>
            <p>Runs when a test with a decoy player ends.</p>
            <Code label="Lua">{`AddEventHandler("playerDecoyResult", function(player, result)
  print(player, result.suspicious, result.random)
  print(result.looked, result.prefired, result.rounds)
  print(result.controlLooked, result.controlPrefired, result.controlRounds)
end)`}</Code>
            <Rows
              rows={[
                ["rounds", "Rounds with the decoy."],
                ["looked", "Rounds in which the player aimed at it."],
                ["prefired", "Rounds in which the player shot at it."],
                ["control...", "The same for rounds without a decoy."],
                ["suspicious", "true if the difference is hardly chance."],
                ["random", "true for a test started by sv_randomWhTest."],
              ]}
            />
          </>
        ),
      },
    ],
    notes: [
      "Each call of SetCanSeePlayer sets both values. They end when the player leaves.",
      "Server scripts only, in Lua and JavaScript. Clients cannot trigger the events.",
      "A hidden player can still be heard, and their shots, explosions and fire still reach others.",
      "Their vehicle disappears too, unless a visible player sits in it or its network owner is someone else.",
    ],
  },
  {
    path: "/docs/csharp_resources",
    title: "C# resources",
    description: "C# server scripts run only when you allow the resource.",
    content: (
      <>
        <p>
          Add the permission to <code>server.cfg</code>, before the{" "}
          <code>ensure</code> line. It cannot be added from the console of a
          running server.
        </p>
        <Code label="server.cfg">{`add_unsafe_csharp_permission vMenu.Enhanced
ensure vMenu.Enhanced`}</Code>
      </>
    ),
    sections: [
      {
        title: "How it works",
        content: (
          <>
            <p>
              The scripts run in the original Cfx Mono runtime, in a separate
              process. If it crashes, the C# resources stop and the server keeps
              running. On Windows, <code>FXServer.exe</code> downloads the
              runtime on its first start.
            </p>
          </>
        ),
      },
    ],
    notes: [
      "C# code has full access to the computer. Allow only resources you trust.",
      "References to a .net.dll file of another resource are not supported.",
    ],
  },
  {
    path: "/docs/server_toml",
    title: "server.toml",
    description:
      "An optional second settings file in the server data folder. Most servers never need it.",
    sections: [
      {
        title: "Protected resources with server scripts",
        content: (
          <>
            <p>
              An Asset Escrow resource with Lua server scripts runs only when
              its exact name is in this list. Put the line at the top of the
              file:
            </p>
            <Code label="server.toml">{`escrow_lua_resources = ["my-resource"]`}</Code>
          </>
        ),
      },
      {
        title: "Watchdog",
        content: (
          <>
            <p>
              It notices when the server is frozen, names the resource and stops
              the server if it does not recover. These are the default times in
              milliseconds:
            </p>
            <Code label="server.toml">{`[watchdog]
warn_after_ms = 45000
shutdown_after_ms = 300000`}</Code>
            <p>
              Set <code>shutdown_after_ms</code> to <code>0</code> to never stop
              the server. Otherwise it must be longer than{" "}
              <code>warn_after_ms</code>.
            </p>
          </>
        ),
      },
      {
        title: "Node.js versions",
        content: (
          <>
            <p>
              Picks the Node.js for resources that ask for a{" "}
              <code>node_version</code> in their manifest. The key is the major
              version, 22 or later. Both paths must be absolute:
            </p>
            <Code label="server.toml">{`node_executable = "C:/Node/22/node.exe"

[node_versions]
24 = "C:/Node/24/node.exe"`}</Code>
          </>
        ),
      },
    ],
    notes: [
      "The scripts of an allowed protected resource run under your user account. Allow only resources you trust.",
      "Restart the server after a change.",
    ],
  },
  {
    path: "/docs/start_options",
    title: "Start options",
    description:
      "What you can add when you start FXServer.exe, or start.sh on Linux.",
    content: (
      <Rows
        rows={[
          ["+exec server.cfg", "Starts without txAdmin."],
          ["--escrow", "Starts without txAdmin, with protected resources."],
          [
            "--network-setup",
            "Asks again for Local or Online mode, then exits.",
          ],
          ["--setup", "Only creates the starter files."],
          ["+set txAdminPort 40121", "Changes the port of txAdmin."],
          ["--txadmin-cfx", "Runs txAdmin in the original Cfx host."],
          [
            "--install-wmic",
            "Installs the Windows tool that txAdmin uses for process statistics.",
          ],
          [
            "--pack-fog-of-war INPUT OUTPUT",
            "Packs a Fog of War map that you built yourself.",
          ],
          [
            "./start.sh --escrow",
            "Linux: starts with your license key, for protected resources and the public list.",
          ],
          [
            "./start.sh --online",
            "Linux: lets other computers connect. --local turns it off again.",
          ],
        ]}
      />
    ),
  },
  {
    path: "/docs/troubleshooting",
    title: "Troubleshooting",
    description: "Common messages and what to do.",
    content: (
      <Rows
        rows={[
          [
            "HTTP 429",
            "Cfx refuses license checks after many restarts. The server waits and tries again by itself.",
          ],
          [
            "server thread hitch warning",
            "The server stood still for more than 150 ms. If the message names a resource, the fix belongs there.",
          ],
          [
            "Cfx could not check this server",
            "Cfx could not reach it. Check the port forwarding and the firewall.",
          ],
          [
            "Cfx refused this server in the public list",
            <>
              Update <code>FXServer.exe</code>. Versions before Beta 37 were
              refused.
            </>,
          ],
          [
            "ERR_ACCESS_DENIED",
            "A JavaScript resource needs a permission, or it used a file outside its folder.",
          ],
        ]}
      />
    ),
  },
]

export function Docs({
  path,
  go,
}: {
  path: string
  go: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  const topic = topics.find((topic) => topic.path === path) ?? topics[0]

  return (
    // The page is always dark, so the shadcn components inside must be too.
    <div className="dark mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 pt-8 pb-16 text-sm text-foreground lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav
        aria-label="Docs"
        className="self-start rounded-2xl border bg-neutral-900/90 p-2 lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:[scrollbar-width:thin] lg:[scrollbar-color:var(--color-neutral-700)_transparent] lg:overflow-y-auto"
      >
        <ul className="grid grid-cols-2 gap-1 lg:grid-cols-1">
          {topics.map(({ path, title, sections }) => (
            <li key={path}>
              <a
                href={path}
                onClick={go}
                aria-current={path === topic.path ? "page" : undefined}
                className="block rounded-lg px-3 py-2 font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white aria-[current]:bg-white/10 aria-[current]:text-white"
              >
                {title}
              </a>
              {path === topic.path && sections && (
                // The browser marks the link of the section in view.
                <ul className="my-1 ml-3 hidden border-l [scroll-target-group:auto] lg:block">
                  {sections.map(({ title }) => (
                    <li key={title}>
                      <a
                        href={`${path}#${slug(title)}`}
                        onClick={go}
                        className="-ml-px block border-l border-transparent py-1.5 pr-2 pl-3 text-[0.8125rem]/5 text-neutral-400 transition-colors hover:text-white [&:target-current]:border-amber-500 [&:target-current]:text-amber-400"
                      >
                        {title}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <a
          href={`${repoUrl}/tree/main/docs`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 flex items-center justify-between border-t px-3 pt-3 pb-1.5 text-neutral-400 transition-colors hover:text-white"
        >
          Full docs on GitHub
          <ArrowUpRight className="size-4 shrink-0" />
        </a>
      </nav>

      <article
        key={topic.path}
        className="self-start rounded-2xl border bg-neutral-900/90 p-5 leading-6 text-neutral-300 select-text sm:p-8 [&_:is(p,dd,li)_code]:rounded-sm [&_:is(p,dd,li)_code]:bg-white/10 [&_:is(p,dd,li)_code]:px-1.5 [&_:is(p,dd,li)_code]:py-0.5 [&_:is(p,dd,li)_code]:font-mono [&_:is(p,dd,li)_code]:text-[0.8125rem] [&_:is(p,dd,li)_code]:text-neutral-100"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          {topic.title}
        </h1>
        <p className="mt-2 text-base text-neutral-400">{topic.description}</p>

        {topic.content && <div className="mt-6 space-y-4">{topic.content}</div>}

        {topic.sections?.map(({ title, content }) => (
          <section
            key={title}
            id={slug(title)}
            className="mt-8 scroll-mt-24 space-y-4 border-t pt-8"
          >
            <h2 className="text-lg font-semibold tracking-tight text-white">
              {title}
            </h2>
            {content}
          </section>
        ))}

        {topic.notes && (
          <aside className="mt-10 rounded-lg border border-amber-500/25 bg-amber-500/10 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-amber-400">
              <Info className="size-4" />
              Good to know
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-amber-500/60">
              {topic.notes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </aside>
        )}
      </article>
    </div>
  )
}
