import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"

import {
  Code,
  Entry,
  GoContext,
  List,
  Note,
  P,
  Rows,
  slug,
  Steps,
  Text,
  type Go,
} from "@/components/docs-ui"
import { repoUrl } from "@/lib/repo"

type Topic = {
  path: string
  title: string
  description: string
  content?: ReactNode
  sections?: { title: string; content: ReactNode }[]
}

// Every setting, command, native and event is described in one place only. Other pages link there.
const groups: { title: string; topics: Topic[] }[] = [
  {
    title: "Start",
    topics: [
      {
        path: "/docs/setup",
        title: "Setup",
        description: "From the download to the first player.",
        sections: [
          {
            title: "Windows",
            content: (
              <>
                <Steps
                  items={[
                    `Put [FXServer.exe](${repoUrl}/releases) in an empty, writable folder and start it. The first start needs internet.`,
                    "Enter `n` for a server on this computer only, or `y` for a server that others can join.",
                    "Finish the txAdmin setup at `http://127.0.0.1:40120` and start the server there.",
                    "In FiveM press F8 and enter `connect 127.0.0.1:30120`.",
                  ]}
                />
                <P>
                  Without txAdmin, see [Start options](/docs/start_options).
                </P>
              </>
            ),
          },
          {
            title: "Linux",
            content: (
              <>
                <P>
                  Needs x64 Linux with glibc 2.35 or newer, `curl` and
                  `xz-utils`. txAdmin is not included.
                </P>
                <Code label="Shell">{`tar -xzf FXServer-linux-x64.tar.gz
cd FXServer
./start.sh`}</Code>
                <Note>
                  No player has joined a Linux server yet. Use it for
                  development.
                </Note>
              </>
            ),
          },
          {
            title: "Public server",
            content: (
              <>
                <Steps
                  items={[
                    "Put `sv_licenseKey` with your key from the [Cfx Portal](https://portal.cfx.re) in `server.cfg`.",
                    "Open TCP and UDP port 30120 to this computer.",
                    "Choose Online mode, see [Start options](/docs/start_options).",
                  ]}
                />
                <P>
                  The console shows `Listed publicly` when the server is in the
                  list. Name, logo and description come from the Cfx Portal.
                </P>
              </>
            ),
          },
          {
            title: "Update",
            content: (
              <P>
                Stop the server, back up your data and replace only
                `FXServer.exe`. On Linux replace `fxserver-rust`, `csharp-host`,
                `escrow-host` and `start.sh`.
              </P>
            ),
          },
        ],
      },
    ],
  },
  {
    title: "Guides",
    topics: [
      {
        path: "/docs/fog_of_war",
        title: "Fog of War",
        description:
          "Players behind walls and props are not sent, so a cheat cannot show them.",
        sections: [
          {
            title: "Turn it on",
            content: (
              <>
                <Code label="server.cfg">{`set onesync on
set sv_enableFogOfWar true`}</Code>
                <P>
                  The first start downloads two map files. Restart the server
                  once after that. It works with GTA V Legacy.
                </P>
              </>
            ),
          },
          {
            title: "What hides a player",
            content: (
              <List
                items={[
                  "Walls, props and the custom maps of started resources hide a player together with their vehicle.",
                  "Fences, chain link, leaves and glass hide nobody.",
                  "A player is sent again shortly before they come into view. If they appear too late at corners, raise [`sv_fogOfWarPadding`](/docs/settings#sv-fogofwarpadding).",
                ]}
              />
            ),
          },
          {
            title: "Admins and spectators",
            content: (
              <>
                <P>A group with this right sees players through cover:</P>
                <Code label="server.cfg">{`add_ace group.admin bypassFOW allow`}</Code>
                <P>
                  For a single player, for example while they use a free camera,
                  use [`SetCanSeePlayer`](/docs/natives#setcanseeplayer).
                </P>
                <Note>
                  In Local mode players have only an `ip:` identifier. An admin
                  set by `license:` or `fivem:` is not recognized there.
                </Note>
              </>
            ),
          },
          {
            title: "Limits",
            content: (
              <P>
                It is not a complete anti-cheat. Voice, blips and messages of
                your scripts can still reveal where somebody is.
              </P>
            ),
          },
        ],
      },
      {
        path: "/docs/cheater_checks",
        title: "Cheater checks",
        description:
          "Two checks that report suspicious players. They never kick, ban or change damage.",
        content: (
          <Note warning>
            A report is a hint, not proof. Never ban automatically because of
            it.
          </Note>
        ),
        sections: [
          {
            title: "Shot check",
            content: (
              <>
                <P>
                  Reports a hit that went through a solid wall. It needs OneSync
                  and the map files of [Fog of War](/docs/fog_of_war), which can
                  stay off.
                </P>
                <Code label="server.cfg">{`set sv_shotCheck true`}</Code>
                <P>
                  Scripts get the event
                  [`playerShotThroughWall`](/docs/events#playershotthroughwall).
                </P>
              </>
            ),
          },
          {
            title: "Decoy player",
            content: (
              <>
                <P>
                  A made-up player that only the tested player receives, and
                  only while a wall hides it. An honest player should never see
                  it. The server counts how often the tested player aims or
                  shoots at it and compares that with rounds without a decoy. It
                  needs OneSync `on` and [Fog of War](/docs/fog_of_war).
                </P>
                <P>Test random players all the time:</P>
                <Code label="server.cfg">{`set sv_randomWhTest true`}</Code>
                <P>
                  Test one player with
                  [`SetPlayerDecoy`](/docs/natives#setplayerdecoy). Scripts get
                  the events [`playerShotDecoy`](/docs/events#playershotdecoy)
                  and [`playerDecoyResult`](/docs/events#playerdecoyresult).
                </P>
                <Note>
                  Name tags, blips and player lists of your scripts can show the
                  decoy to an honest player. Turn them off for players who are
                  not in sight.
                </Note>
              </>
            ),
          },
        ],
      },
      {
        path: "/docs/csharp_resources",
        title: "C# resources",
        description: "C# server scripts run only when you allow the resource.",
        content: (
          <>
            <P>Add the permission before the `ensure` line:</P>
            <Code label="server.cfg">{`add_unsafe_csharp_permission vMenu.Enhanced
ensure vMenu.Enhanced`}</Code>
            <Note warning>
              C# code has full access to the computer. Allow only resources you
              trust.
            </Note>
            <List
              items={[
                "The permission cannot be added from the console of a running server.",
                "The scripts run in the original Cfx runtime, in a separate process. If it crashes, the server keeps running.",
                "On Linux, run `./start.sh --cfx` once. It downloads the runtime. Windows does that by itself.",
                "References to a `.net.dll` file of another resource are not supported.",
              ]}
            />
          </>
        ),
      },
    ],
  },
  {
    title: "Reference",
    topics: [
      {
        path: "/docs/natives",
        title: "Natives",
        description:
          "Server natives that the original FXServer does not have, for Lua and JavaScript.",
        sections: [
          {
            title: "SetCanSeePlayer",
            content: (
              <Entry
                text="Hides a player from everyone, or lets one player see through cover."
                syntax="SetCanSeePlayer(serverId, visible, bypassFOW)"
                arguments={[
                  ["serverId", "The player.", "number"],
                  [
                    "visible",
                    "`false` hides the player from everyone, also from admins and without Fog of War. `true` is normal.",
                    "boolean",
                  ],
                  [
                    "bypassFOW",
                    "`true` lets this player see others through cover. Hidden players stay hidden.",
                    "boolean, optional, default false",
                  ],
                ]}
                returns="Nothing."
                hash="0x933EEA4F"
                notes={[
                  "Each call sets both values. They end when the player leaves.",
                  "A hidden player can still be heard, and their shots, explosions and fire still reach others.",
                  "Their vehicle disappears too, unless a visible player sits in it or its network owner is someone else.",
                ]}
                example={`local hidden = {}

RegisterCommand("vanish", function(source)
  if source == 0 then return end
  hidden[source] = not hidden[source]
  SetCanSeePlayer(source, not hidden[source])
end, true)

AddEventHandler("playerDropped", function()
  hidden[source] = nil
end)`}
                more={{
                  title: "server.cfg",
                  code: `add_ace group.admin command.vanish allow`,
                }}
              />
            ),
          },
          {
            title: "SetPlayerDecoy",
            content: (
              <Entry
                text="Starts or stops a test of one player with a [decoy player](/docs/cheater_checks#decoy-player)."
                syntax="SetPlayerDecoy(serverId, duration, x, y, z)"
                arguments={[
                  ["serverId", "The player to test.", "number"],
                  [
                    "duration",
                    "Milliseconds, up to `3600000`. `0` stops the test. Use at least `600000` without a place.",
                    "number",
                  ],
                  [
                    "x, y, z",
                    "Where the decoy starts, about 1 m above the ground. It appears only while a wall hides this place from the player. Without it the server picks the places.",
                    "numbers, optional",
                  ],
                ]}
                returns="`true` if the test was started or stopped. Otherwise `false`, and the console says why."
                hash="0xD1A8989D"
                notes={[
                  "Up to 8 tests run at once, one for each player.",
                  "Only a test without a place compares with rounds without a decoy.",
                ]}
                example={`RegisterCommand("wallhacktest", function(source, args)
  SetPlayerDecoy(args[1], 600000)
end, true)`}
              />
            ),
          },
        ],
      },
      {
        path: "/docs/events",
        title: "Events",
        description:
          "Server events that the original FXServer does not have. Clients cannot trigger them.",
        sections: [
          {
            title: "playerShotThroughWall",
            content: (
              <Entry
                text="Runs when the [shot check](/docs/cheater_checks#shot-check) reports a hit, just before the `weaponDamageEvent` of the same hit."
                arguments={[
                  ["attacker", "Server ID of the player who shot.", "string"],
                  ["victim", "Server ID of the player who was hit.", "string"],
                  ["hit", "Details, see below.", "table"],
                ]}
                fields={{
                  of: "hit",
                  rows: [
                    ["weapon", "Hash of the weapon.", "number"],
                    ["distance", "Meters between both players.", "number"],
                    [
                      "count",
                      "Reported hits of this attacker since they joined.",
                      "number",
                    ],
                  ],
                }}
                example={`AddEventHandler("playerShotThroughWall", function(attacker, victim, hit)
  print(GetPlayerName(attacker), GetPlayerName(victim), hit.distance, hit.count)
end)`}
              />
            ),
          },
          {
            title: "playerShotDecoy",
            content: (
              <Entry
                text="Runs at once when a player shoots at a hidden decoy, at most every 200 ms."
                arguments={[
                  ["player", "Server ID of the tested player.", "string"],
                  ["shot", "Details, see below.", "table"],
                ]}
                fields={{
                  of: "shot",
                  rows: [
                    [
                      "hit",
                      "`true` when a bullet hit the decoy through the wall. `false` for a shot towards it, which can be chance.",
                      "boolean",
                    ],
                    ["distance", "Meters to the decoy.", "number"],
                    [
                      "random",
                      "`true` in a test that the server started by itself.",
                      "boolean",
                    ],
                  ],
                }}
                example={`AddEventHandler("playerShotDecoy", function(player, shot)
  if shot.hit then
    print(GetPlayerName(player) .. " hit a decoy through a wall")
  end
end)`}
              />
            ),
          },
          {
            title: "playerDecoyResult",
            content: (
              <Entry
                text="Runs when a test with a decoy ends."
                arguments={[
                  ["player", "Server ID of the tested player.", "string"],
                  ["result", "Details, see below.", "table"],
                ]}
                fields={{
                  of: "result",
                  rows: [
                    [
                      "suspicious",
                      "`true` if the difference between rounds with and without the decoy is hardly chance.",
                      "boolean",
                    ],
                    [
                      "rounds, looked, prefired",
                      "Rounds with the decoy, and in how many the player aimed or shot at it.",
                      "numbers",
                    ],
                    [
                      "controlRounds, controlLooked, controlPrefired",
                      "The same for rounds without a decoy.",
                      "numbers",
                    ],
                    ["shots", "Bullets that hit the decoy.", "number"],
                    [
                      "random",
                      "`true` in a test that the server started by itself.",
                      "boolean",
                    ],
                    [
                      "finished",
                      "`false` when the test was stopped or the player left.",
                      "boolean",
                    ],
                  ],
                }}
                example={`AddEventHandler("playerDecoyResult", function(player, result)
  if result.suspicious then
    print(("%s aimed at the decoy in %d of %d rounds"):format(
      GetPlayerName(player) or player, result.looked, result.rounds))
  end
end)`}
              />
            ),
          },
        ],
      },
      {
        path: "/docs/settings",
        title: "Settings",
        description:
          "Settings for server.cfg that the original FXServer does not have.",
        content: (
          <>
            <Code label="server.cfg">{`set sv_syncThreads 4`}</Code>
            <P>
              Live settings can also be changed in the console while the server
              runs.
            </P>
            <Rows
              linked
              rows={[
                [
                  "sv_enableFogOfWar",
                  "Turns on [Fog of War](/docs/fog_of_war). Live only if the server was started with it.",
                  "Default false · live",
                ],
                [
                  "sv_fogOfWarPadding",
                  "How far behind a corner, in meters, a player is already sent. A higher value shows players earlier, but also shows more to a cheater. From 0 to 5.",
                  "Default 1.2 · live",
                ],
                [
                  "sv_shotCheck",
                  "Turns on the [shot check](/docs/cheater_checks#shot-check). Live only if the map files were loaded at the start.",
                  "Default false · live",
                ],
                [
                  "sv_randomWhTest",
                  "Tests random players with a [decoy](/docs/cheater_checks#decoy-player), up to 3 at once. It starts after 20 minutes of learned movement. The console shows only suspicious results and hits.",
                  "Default false · live",
                ],
                [
                  "sv_decoyLearning",
                  "Learns all the time how your players move, so the decoy moves like them. `sv_randomWhTest` turns it on too. No names are saved.",
                  "Default false · live",
                ],
                [
                  "sv_syncThreads",
                  "The most processor cores that prepare player updates. More than one is used only when the work needs it, and never with Fog of War.",
                  "Default 4 · live",
                ],
                [
                  "sv_performancePage",
                  "Turns on the [performance page](/docs/console#rustperf-page) at every start.",
                  "Default false",
                ],
                [
                  "sv_updateNotice",
                  "Shows at the start when a newer version is out. The server never updates itself.",
                  "Default true",
                ],
                [
                  "sv_monitorEditWarning",
                  "Warns when the included txAdmin files were edited.",
                  "Default true",
                ],
              ]}
            />
          </>
        ),
      },
      {
        path: "/docs/console",
        title: "Console commands",
        description:
          "Commands that show what makes the server slow. Enter them in the server console.",
        content: (
          <>
            <Rows
              linked
              rows={[
                [
                  "rustperf",
                  "Lists the players, their ping and the Lua memory of every resource.",
                ],
                [
                  "rustperf on",
                  "Also shows every 5 seconds how much CPU time each Lua resource used. `rustperf off` stops it.",
                ],
                [
                  "rustperf page",
                  "Prints a secret link to a page that shows live what each resource and event costs. `rustperf page off` turns it off.",
                ],
              ]}
            />
            <Note>
              Everyone with the link of the performance page sees its data. The
              link is new each time the page is turned on.
            </Note>
          </>
        ),
      },
      {
        path: "/docs/server_toml",
        title: "server.toml",
        description:
          "An optional second settings file in the server data folder. Most servers never need it. Restart the server after a change.",
        sections: [
          {
            title: "Protected resources",
            content: (
              <>
                <P>
                  An Asset Escrow resource with Lua server scripts runs only
                  when its exact name is in this list, at the top of the file:
                </P>
                <Code label="server.toml">{`escrow_lua_resources = ["my-resource"]`}</Code>
                <Note warning>
                  Its scripts run under your user account. Allow only resources
                  you trust.
                </Note>
              </>
            ),
          },
          {
            title: "Watchdog",
            content: (
              <>
                <P>
                  Names the resource that freezes the server, and stops the
                  server if it does not recover. These are the defaults:
                </P>
                <Code label="server.toml">{`[watchdog]
warn_after_ms = 45000
shutdown_after_ms = 300000`}</Code>
                <P>
                  `shutdown_after_ms = 0` never stops the server. Any other
                  value must be longer than `warn_after_ms`.
                </P>
              </>
            ),
          },
          {
            title: "Node.js versions",
            content: (
              <>
                <P>
                  Picks the Node.js for resources with a `node_version` in their
                  manifest. The key is the major version, 22 or later. Paths
                  must be absolute:
                </P>
                <Code label="server.toml">{`node_executable = "C:/Node/22/node.exe"

[node_versions]
24 = "C:/Node/24/node.exe"`}</Code>
              </>
            ),
          },
        ],
      },
      {
        path: "/docs/start_options",
        title: "Start options",
        description: "What you can add when you start the server.",
        sections: [
          {
            title: "FXServer.exe",
            content: (
              <Rows
                rows={[
                  ["+exec server.cfg", "Starts without txAdmin."],
                  [
                    "--escrow",
                    "Starts without txAdmin, with your license key and protected resources.",
                  ],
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
            title: "start.sh on Linux",
            content: (
              <Rows
                rows={[
                  ["./start.sh", "Starts with `server.cfg`."],
                  [
                    "./start.sh --escrow",
                    "Starts with your license key, for protected resources and the public list.",
                  ],
                  [
                    "./start.sh --online",
                    "Lets other computers connect from the next start. `--local` turns it off again.",
                  ],
                  [
                    "./start.sh --cfx",
                    "Downloads the original Cfx runtime for C# and protected resources.",
                  ],
                ]}
              />
            ),
          },
          {
            title: "Environment variables",
            content: (
              <Rows
                rows={[
                  [
                    "FXSERVER_STARTUP_PROFILE",
                    "`1` shows how long each step of the start takes.",
                  ],
                  [
                    "FXSERVER_OXMYSQL_URL",
                    "The database connection. It is used before `mysql_connection_string`.",
                  ],
                ]}
              />
            ),
          },
        ],
      },
      {
        path: "/docs/troubleshooting",
        title: "Troubleshooting",
        description: "Messages in the console and what to do.",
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
                "Update to the newest version.",
              ],
              [
                "ERR_ACCESS_DENIED",
                "A JavaScript resource needs a permission, or it used a file outside its folder.",
              ],
            ]}
          />
        ),
      },
    ],
  },
]

const topics = groups.flatMap(({ topics }) => topics)

// Pages of the old docs. The deployment also gives each of these a file.
const moved = [
  { path: "/docs/extra_settings", to: "/docs/settings" },
  { path: "/docs/extra_natives", to: "/docs/natives" },
]

/** The docs page for an address. Unknown ones lead to the first page. */
export function findTopic(path: string) {
  const to = moved.find((page) => page.path === path)?.to ?? path
  return topics.find((topic) => topic.path === to) ?? topics[0]
}

const navLink =
  "block rounded-md px-3 py-1.5 text-neutral-400 transition-colors hover:text-white aria-[current]:bg-white/8 aria-[current]:font-medium aria-[current]:text-white"

export function Docs({ path, go }: { path: string; go: Go }) {
  const topic = findTopic(path)

  return (
    <GoContext value={go}>
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-x-12 gap-y-8 py-10 text-sm lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav
          aria-label="Docs"
          className="self-start lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:[scrollbar-width:none] lg:overflow-y-auto"
        >
          {/* A list of links would fill the whole screen of a phone. */}
          <select
            aria-label="Docs page"
            value={topic.path}
            onChange={(event) => {
              const link = document.querySelector<HTMLAnchorElement>(
                `nav a[href="${event.target.value}"]`
              )
              link?.click()
            }}
            className="w-full rounded-lg border bg-neutral-900 px-3 py-2.5 text-base text-white lg:hidden"
          >
            {groups.map(({ title, topics }) => (
              <optgroup key={title} label={title}>
                {topics.map(({ path, title }) => (
                  <option key={path} value={path}>
                    {title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="hidden space-y-6 lg:block">
            {groups.map(({ title, topics }) => (
              <div key={title}>
                <h2 className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                  {title}
                </h2>
                <ul className="space-y-0.5">
                  {topics.map(({ path, title, sections }) => (
                    <li key={path}>
                      <a
                        href={path}
                        onClick={go}
                        aria-current={path === topic.path ? "page" : undefined}
                        className={navLink}
                      >
                        {title}
                      </a>
                      {path === topic.path && sections && (
                        // The browser marks the link of the section in view.
                        <ul className="my-1.5 ml-3 border-l [scroll-target-group:auto]">
                          {sections.map(({ title }) => (
                            <li key={title}>
                              <a
                                href={`${path}#${slug(title)}`}
                                onClick={go}
                                className="-ml-px block border-l border-transparent py-1 pl-3 text-[0.8125rem]/5 wrap-anywhere text-neutral-500 transition-colors hover:text-white [&:target-current]:border-amber-500 [&:target-current]:text-amber-400"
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
              </div>
            ))}
            <a
              href={`${repoUrl}/tree/main/docs`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-3 text-neutral-500 transition-colors hover:text-white"
            >
              More on GitHub
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </nav>

        <article
          key={topic.path}
          className="min-w-0 pb-8 text-[0.9375rem]/7 text-neutral-300"
        >
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {topic.title}
          </h1>
          <p className="mt-2 text-base text-neutral-400">
            <Text>{topic.description}</Text>
          </p>
          {topic.content && (
            <div className="mt-8 space-y-4">{topic.content}</div>
          )}
          {topic.sections?.map(({ title, content }) => (
            <section
              key={title}
              id={slug(title)}
              className="mt-12 scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl font-semibold tracking-tight wrap-anywhere text-white">
                {title}
              </h2>
              {content}
            </section>
          ))}
        </article>
      </div>
    </GoContext>
  )
}
