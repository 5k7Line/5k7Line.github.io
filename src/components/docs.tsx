import { useState, type MouseEvent, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"

import { SectionCard } from "@/components/section-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative my-3">
      <pre className="overflow-x-auto rounded-md bg-black/40 p-3 pr-12 font-mono text-xs/relaxed text-neutral-200">
        {highlight(children)}
      </pre>
      <Button
        variant="ghost"
        size="icon"
        aria-label={copied ? "Copied" : "Copy"}
        onClick={copy}
        className="absolute top-1.5 right-1.5 cursor-pointer bg-neutral-900 text-neutral-300"
      >
        {copied ? <Check className="text-amber-500" /> : <Copy />}
      </Button>
    </div>
  )
}

/** Commands or settings with their meaning. */
function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y">
      {rows.map(([name, meaning]) => (
        <div
          key={name}
          className="grid gap-x-6 gap-y-1 py-2 md:grid-cols-[2fr_3fr]"
        >
          <dt className="wrap-anywhere">
            <code>{name}</code>
          </dt>
          <dd className="text-muted-foreground">{meaning}</dd>
        </div>
      ))}
    </dl>
  )
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-white underline underline-offset-4 hover:text-amber-500"
    >
      {children}
    </a>
  )
}

const topics: {
  path: string
  title: string
  description: string
  content?: ReactNode
  notes?: ReactNode[]
}[] = [
  {
    path: "/docs/extra_settings",
    title: "Extra settings",
    description:
      "Fog of War and other settings and commands that the original FXServer does not have.",
    content: (
      <>
        <h3>Fog of War</h3>
        <p>
          Does not send players behind walls and props, so cheaters cannot see
          them. It is for GTA V Legacy and needs OneSync. Add this to{" "}
          <code>server.cfg</code>:
        </p>
        <Code>{`set onesync on
set sv_enableFogOfWar true`}</Code>
        <p>
          The first start downloads the two map files into the server data
          folder. Restart the server once after that. A working Fog of War
          prints nothing, the console shows only problems and downloads.
        </p>

        <h3>Turn Fog of War off while the server runs</h3>
        <p>
          Enter this in the console. <code>true</code> turns it back on, if the
          server was started with it.
        </p>
        <Code>{`set sv_enableFogOfWar false`}</Code>

        <h3>Let admins see through cover</h3>
        <p>
          Add the first line to <code>server.cfg</code>. The second one takes
          the right away at once, from the console.
        </p>
        <Code>{`add_ace group.admin bypassFOW allow
remove_ace group.admin bypassFOW allow`}</Code>

        <h3>How Fog of War works</h3>
        <p>
          For every player, the server checks if walls, props or custom maps are
          between them and the others. A player who is fully covered is not sent
          at all, together with their vehicle. Shortly before they would come
          into view, the server sends them again, so they do not pop up late at
          a corner.
        </p>
        <p>
          <code>sv_fogOfWarPadding</code> sets how far behind a corner, in
          meters, a player is already sent. A higher value shows players earlier
          when they step out, but also shows more to a cheater. It goes from 0
          to 5 and can be changed while the server runs.
        </p>
        <Code>{`set sv_fogOfWarPadding 1.2`}</Code>

        <h3>Report hits through walls</h3>
        <p>
          The shot check tells you in the console when a player hits another
          player through a solid wall. It never changes the damage. It needs
          OneSync and the same map files, but Fog of War can stay off.
        </p>
        <Code>{`set sv_shotCheck true`}</Code>

        <h3>Find wallhacks with a decoy player</h3>
        <p>
          A decoy is a made-up player that only the tested player receives. It
          exists only while a wall hides it, so an honest player should not see
          it. A cheat that shows players through walls does. The server counts
          how often the tested player aims at it or shoots at it through the
          wall, and compares that with rounds without a decoy. It never kicks or
          bans. It needs OneSync <code>on</code> and Fog of War.
        </p>
        <Code>{`set sv_randomWhTest true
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
          To test one player yourself, use <code>SetPlayerDecoy</code> from the{" "}
          Extra natives page.
        </p>

        <h3>Other settings in server.cfg</h3>
        <Code>{`set sv_syncThreads 4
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

        <h3>Find what makes the server slow</h3>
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

        <h3>Environment variables</h3>
        <p>Set them in PowerShell before you start the server:</p>
        <Code>{`$env:FXSERVER_STARTUP_PROFILE = 1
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
    content: (
      <>
        <h3>SetCanSeePlayer</h3>
        <p>
          Hides a player from everyone, or lets one player see through cover.
        </p>
        <Code>{`SetCanSeePlayer(serverId, visible, bypassFOW)`}</Code>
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

        <h3>Example: a vanish command</h3>
        <Code>{`local hidden = {}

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
        <Code>{`add_ace group.admin command.vanish allow`}</Code>

        <h3>Example: a spectator camera</h3>
        <p>
          With Fog of War, a free camera does not see players behind cover. Turn
          the filter off for that player while they spectate:
        </p>
        <Code>{`SetCanSeePlayer(serverId, true, true)

-- When they stop
SetCanSeePlayer(serverId, true)`}</Code>

        <h3>SetPlayerDecoy</h3>
        <p>
          Tests one player with a decoy player. The tested player never gets to
          see it without a cheat.
        </p>
        <Code>{`SetPlayerDecoy(serverId, duration, x, y, z)`}</Code>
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

        <h3>Example: a test command</h3>
        <Code>{`RegisterCommand("wallhacktest", function(source, args)
  SetPlayerDecoy(args[1], 600000)
end, true)`}</Code>
        <p>
          Allow the command for your admins in <code>server.cfg</code>:
        </p>
        <Code>{`add_ace group.admin command.wallhacktest allow`}</Code>

        <h3>Event: playerShotThroughWall</h3>
        <p>
          Runs when the shot check (<code>sv_shotCheck</code>) reports a hit
          through a solid wall.
        </p>
        <Code>{`AddEventHandler("playerShotThroughWall", function(attacker, victim, hit)
  print(attacker, victim, hit.weapon, hit.distance, hit.count)
end)`}</Code>

        <h3>Event: playerShotDecoy</h3>
        <p>
          Runs at once when a player shoots at a hidden decoy. <code>hit</code>{" "}
          is true when a bullet hit it through the wall. It is false for a shot
          towards it, which can also be chance.
        </p>
        <Code>{`AddEventHandler("playerShotDecoy", function(player, shot)
  print(GetPlayerName(player), shot.hit, shot.distance, shot.random)
end)`}</Code>

        <h3>Event: playerDecoyResult</h3>
        <p>Runs when a test with a decoy player ends.</p>
        <Code>{`AddEventHandler("playerDecoyResult", function(player, result)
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
        <Code>{`add_unsafe_csharp_permission vMenu.Enhanced
ensure vMenu.Enhanced`}</Code>

        <h3>How it works</h3>
        <p>
          The scripts run in the original Cfx Mono runtime, in a separate
          process. If it crashes, the C# resources stop and the server keeps
          running. On Windows, <code>FXServer.exe</code> downloads the runtime
          on its first start.
        </p>
      </>
    ),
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
    content: (
      <>
        <h3>Protected resources with server scripts</h3>
        <p>
          An Asset Escrow resource with Lua server scripts runs only when its
          exact name is in this list. Put the line at the top of the file:
        </p>
        <Code>{`escrow_lua_resources = ["my-resource"]`}</Code>

        <h3>Watchdog</h3>
        <p>
          It notices when the server is frozen, names the resource and stops the
          server if it does not recover. These are the default times in
          milliseconds:
        </p>
        <Code>{`[watchdog]
warn_after_ms = 45000
shutdown_after_ms = 300000`}</Code>
        <p>
          Set <code>shutdown_after_ms</code> to <code>0</code> to never stop the
          server. Otherwise it must be longer than <code>warn_after_ms</code>.
        </p>

        <h3>Node.js versions</h3>
        <p>
          Picks the Node.js for resources that ask for a{" "}
          <code>node_version</code> in their manifest. The key is the major
          version, 22 or later. Both paths must be absolute:
        </p>
        <Code>{`node_executable = "C:/Node/22/node.exe"

[node_versions]
24 = "C:/Node/24/node.exe"`}</Code>
      </>
    ),
    notes: [
      "The scripts of an allowed protected resource run under your Windows account. Allow only resources you trust.",
      "Restart the server after a change.",
    ],
  },
  {
    path: "/docs/start_options",
    title: "Start options",
    description: "What you can add when you start FXServer.exe.",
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
    <section className="dark flex flex-col gap-4 pt-8 pb-16 text-foreground lg:px-8 [&_code]:rounded-sm [&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-neutral-200 [&_h3]:mt-6 [&_h3]:mb-1 [&_h3]:font-semibold [&_h3]:text-white [&_h3:first-child]:mt-0">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Docs
        </h1>
        <p className="mt-2 text-sm text-neutral-300 sm:text-base">
          What FXServer-Rust adds to FXServer, and how to use it. The full
          documentation is{" "}
          <External href={`${repoUrl}/tree/main/docs`}>on GitHub</External>.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Docs" className="self-start lg:sticky lg:top-24">
          <Card className="bg-neutral-900/90 py-2">
            <CardContent className="flex flex-wrap gap-1.5 px-2 lg:flex-col">
              {topics.map(({ path, title }) => (
                <a
                  key={path}
                  href={path}
                  onClick={go}
                  aria-current={path === topic.path ? "page" : undefined}
                  className="rounded-md px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-white/10 hover:text-white aria-[current]:bg-white/10 aria-[current]:text-white"
                >
                  {title}
                </a>
              ))}
            </CardContent>
          </Card>
        </nav>
        <SectionCard
          key={topic.path}
          title={topic.title}
          description={topic.description}
          notes={topic.notes}
        >
          {topic.content}
        </SectionCard>
      </div>
    </section>
  )
}
