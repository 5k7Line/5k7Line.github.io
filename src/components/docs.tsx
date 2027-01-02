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
                  `xz-utils`.
                </P>
                <Code label="Shell">{`tar -xzf FXServer-linux-x64.tar.gz
cd FXServer
./start.sh --txadmin`}</Code>
                <P>
                  Open `http://127.0.0.1:40120` and enter the PIN from the
                  console. For other ways to start, see [Start
                  options](/docs/start_options#start-sh-on-linux).
                </P>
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
                <Note>
                  A public server sends its join code to this website once a
                  minute. See [what is sent and how to turn it
                  off](/docs/settings#website-ping).
                </Note>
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
                "`@other-resource/file.net.dll` in the manifest loads an assembly of another resource. Only the resource that loads it needs the permission.",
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
                text="Starts or stops a test of one player with a [decoy player](/docs/settings#decoy-player)."
                syntax="SetPlayerDecoy(serverId, duration, x, y, z, hideWhenSeen, ai, control)"
                arguments={[
                  ["serverId", "The player to test.", "number"],
                  [
                    "duration",
                    "Milliseconds, up to `3600000`. `0` stops the test. Use at least `600000` without a place.",
                    "number",
                  ],
                  [
                    "x, y, z",
                    "Where the decoy starts, about 1 m above the ground. Without it the server picks the places.",
                    "numbers, optional",
                  ],
                  [
                    "hideWhenSeen",
                    "`true`: it goes away before the player could see it. `false`: it stays in plain sight. That needs a place.",
                    "boolean, optional, default true",
                  ],
                  [
                    "ai",
                    "`true`: it moves by itself. `false`: it stands still and only does what `control` tells it.",
                    "boolean, optional, default true",
                  ],
                  [
                    "control",
                    "Gets the decoy and [controls it](/docs/natives#control-a-decoy).",
                    "function, optional",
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
          {
            title: "Control a decoy",
            content: (
              <>
                <P>
                  The last argument of
                  [`SetPlayerDecoy`](/docs/natives#setplayerdecoy) is a function
                  that gets the decoy. A place is `x, y, z` or a `vector3`,
                  durations are in milliseconds.
                </P>
                <Code label="Lua">{`SetPlayerDecoy(12, 60000, 215.0, -810.0, 30.7, false, false, function(self)
  self:setWeapon("WEAPON_PISTOL")
  self:walkTo(218.0, -812.0, 30.7)
  self:aimAt(vector3(220.0, -800.0, 31.0), 2000)
  self:playAnim("missminuteman_1ig_2", "handsup_base", 3000)
end)`}</Code>
                <P>Move:</P>
                <Rows
                  rows={[
                    [
                      "walkTo(place), runTo(place)",
                      "Goes there and around small obstacles. It does not know paths.",
                    ],
                    [
                      "walk(), run(), walkLeft(), walkRight()",
                      "Goes straight on or in a curve for a second.",
                    ],
                    [
                      "turnLeft(), turnRight(), faceTo(place), setHeading(degrees)",
                      "Turns on the spot.",
                    ],
                    [
                      "roll(), rollLeft(), rollRight(), jump()",
                      "Does a combat roll or jumps.",
                    ],
                    [
                      "stand(), setCoords(place)",
                      "Stands for a second, or is at the place at once.",
                    ],
                  ]}
                />
                <P>Act:</P>
                <Rows
                  rows={[
                    [
                      "playAnim(dict, name, duration, flags, blendIn, blendOut, start)",
                      "Plays an animation. Only `dict` and `name` are needed.",
                    ],
                    [
                      "playScenario(name, duration)",
                      "Plays a `WORLD_HUMAN_` scenario with its props.",
                    ],
                    [
                      "handsUp(duration), cower(duration)",
                      "Surrenders or cowers.",
                    ],
                    [
                      "aimAt(place, duration), shootAt(place, duration), reload()",
                      "Uses the gun in its hand. The shots hurt nobody.",
                    ],
                    [
                      "stop()",
                      "Ends an animation or pose that has no duration.",
                    ],
                  ]}
                />
                <P>Look:</P>
                <Rows
                  rows={[
                    [
                      "setWeapon(weapon), setStealth(on)",
                      "The weapon in its hand, and sneaking.",
                    ],
                    [
                      "copyLook(player), setModel(model)",
                      "Looks like a player or another ped.",
                    ],
                    [
                      "setClothes(component, drawable, texture, collection)",
                      "Changes one piece of clothing.",
                    ],
                    [
                      "setProp(prop, drawable, texture, collection)",
                      "Hats and glasses. `-1` takes them off.",
                    ],
                  ]}
                />
                <List
                  items={[
                    "`self:getCoords()` returns the place, or `nil` while the decoy is not shown. `self.id` and `self.player` are server IDs.",
                    "A call waits until the action is almost done and returns `true`, or `false` when it was not possible.",
                    "Without a duration an animation or pose goes on until the next call. With flag `49` it runs while the decoy walks.",
                    "Walking, running and rolling are learned from real players. `sv_decoyLearning` keeps what was learned.",
                    "In JavaScript the calls are promises: `await decoy.walkTo(1, 2, 3)`.",
                    "There is no ped on the server. A client script of the tested player gets it with `GetPlayerPed(GetPlayerFromServerId(id))`.",
                    "It cannot use vehicles, fight by hand, climb or die.",
                  ]}
                />
              </>
            ),
          },
          {
            title: "GetPlayersInRadius",
            content: (
              <Entry
                text="Lists the players near a place."
                syntax="GetPlayersInRadius(x, y, z, radius)"
                arguments={[
                  [
                    "x, y, z",
                    "The place. In Lua a `vector3` works too, in JavaScript write `...coords`.",
                    "numbers",
                  ],
                  ["radius", "Meters around the place.", "number"],
                ]}
                returns="A list of server IDs, the nearest first."
                hash="0x9AF09E1F"
                notes={[
                  "A player in a vehicle counts at the place of the vehicle.",
                  "Players without a ped are left out. Without OneSync the list is empty.",
                  "Players in other routing buckets are in the list too.",
                ]}
                example={`RegisterCommand("nearby", function(source)
  if source == 0 then return end
  local coords = GetEntityCoords(GetPlayerPed(source))
  for _, player in ipairs(GetPlayersInRadius(coords, 20.0)) do
    print(GetPlayerName(player))
  end
end, true)`}
              />
            ),
          },
          {
            title: "GetPlayersInBucket",
            content: (
              <Entry
                text="Lists the players in a routing bucket."
                syntax="GetPlayersInBucket(bucket)"
                arguments={[
                  [
                    "bucket",
                    "The routing bucket. Players start in `0`.",
                    "number",
                  ],
                ]}
                returns="A list of server IDs."
                hash="0x95A96D6F"
                example={`for _, player in ipairs(GetPlayersInBucket(5)) do
  SetPlayerRoutingBucket(player, 0)
end`}
              />
            ),
          },
          {
            title: "TriggerClientEventInRadius",
            content: (
              <Entry
                text="Sends an event only to the players near a place."
                syntax="TriggerClientEventInRadius(event, x, y, z, radius, ...)"
                arguments={[
                  ["event", "Name of the client event.", "string"],
                  [
                    "x, y, z, radius",
                    "The same as in [`GetPlayersInRadius`](/docs/natives#getplayersinradius), which also picks the players.",
                    "numbers",
                  ],
                  ["...", "What the event gets.", "any, optional"],
                ]}
                returns="How many players got the event."
                example={`local bank = vector3(150.0, -1040.0, 29.4)
TriggerClientEventInRadius("alarm:start", bank, 50.0, "bank")`}
              />
            ),
          },
          {
            title: "HasLineOfSight",
            content: (
              <Entry
                text="Tells whether a wall is between two points. It needs [`sv_mapNatives`](/docs/settings#sv-mapnatives)."
                syntax="HasLineOfSight(x1, y1, z1, x2, y2, z2)"
                arguments={[
                  [
                    "x1, y1, z1",
                    "The first point. In Lua a `vector3` works too, in JavaScript write `...coords`.",
                    "numbers",
                  ],
                  ["x2, y2, z2", "The second point.", "numbers"],
                ]}
                returns="`false` if a wall is between them. Otherwise `1` in Lua, so use it as a condition and do not compare it with `true`."
                hash="0x853295B7"
                notes={[
                  "Walls, props and the custom maps of started resources block the view. Glass, fences, doors, vehicles and players do not.",
                  "A ped has its coordinates at the hip. Add about `0.6` to `z` for the eyes.",
                ]}
                example={`RegisterCommand("seesbank", function(source)
  if source == 0 then return end
  local eyes = GetEntityCoords(GetPlayerPed(source)) + vector3(0.0, 0.0, 0.6)
  if HasLineOfSight(eyes, vector3(150.0, -1040.0, 29.4)) then
    print(GetPlayerName(source) .. " can see the counter")
  end
end, true)`}
              />
            ),
          },
          {
            title: "GetGroundZ",
            content: (
              <Entry
                text="Gives the height of the first surface below a point. It needs [`sv_mapNatives`](/docs/settings#sv-mapnatives)."
                syntax="GetGroundZ(x, y, z)"
                arguments={[
                  [
                    "x, y, z",
                    "The point to look down from. With a high `z`, such as `1000.0`, you get the topmost surface, which can be a roof or a bridge.",
                    "numbers",
                  ],
                ]}
                returns="The height, or `nil` if there is no surface."
                hash="0x744F6F52"
                notes={[
                  "It finds no floor inside the buildings of the game, because the map files only have their walls. Floors of maps in started resources are found.",
                  "Water does not count.",
                ]}
                example={`local ground = GetGroundZ(195.0, -934.0, 1000.0)
if ground then
  print("The ground is at " .. ground)
end`}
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
                text="Runs when the [shot check](/docs/settings#shot-check) reports a hit, just before the `weaponDamageEvent` of the same hit."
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
                  "Turns on the [shot check](/docs/settings#shot-check). Live only if the map files were loaded at the start.",
                  "Default false · live",
                ],
                [
                  "sv_randomWhTest",
                  "Tests random players with a [decoy](/docs/settings#decoy-player), up to 3 at once. It starts after 20 minutes of learned movement. The console shows only suspicious results and hits.",
                  "Default false · live",
                ],
                [
                  "sv_decoyLearning",
                  "Learns all the time how your players move, so the decoy moves like them. `sv_randomWhTest` turns it on too. No names are saved.",
                  "Default false · live",
                ],
                [
                  "sv_mapNatives",
                  "Loads the map files of Fog of War for [`HasLineOfSight`](/docs/natives#haslineofsight) and [`GetGroundZ`](/docs/natives#getgroundz). Only needed when Fog of War and the shot check are off. Needs OneSync. Restart once after the first download.",
                  "Default false",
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
                  "sv_remoteRcon",
                  "Lets other computers use RCON with `rcon_password`. The password is sent unencrypted, so use a long one and a firewall rule.",
                  "Default false · live",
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
        sections: [
          {
            title: "Block things",
            content: (
              <>
                <P>
                  Stops what players send to others. Nothing is blocked by
                  default.
                </P>
                <Code label="server.cfg">{`set sv_allowExplosions false
set sv_allowParticles false
set sv_blockedWeapons "weapon_rpg, weapon_grenadelauncher"
set sv_blockedModels "rhino, hydra"`}</Code>
                <Rows
                  linked
                  rows={[
                    [
                      "sv_allowExplosions",
                      "`false` blocks all explosions of players, also when a car blows up.",
                      "Default true · live",
                    ],
                    [
                      "sv_allowParticles",
                      "`false` blocks particle effects. Some looped effects still arrive.",
                      "Default true · live",
                    ],
                    [
                      "sv_blockedWeapons",
                      "Blocks hits, projectiles and fire of these weapons, and giving them to others. Explosions are blocked while the player holds such a weapon and for 30 seconds after a blocked projectile.",
                      "Default empty · live",
                    ],
                    [
                      "sv_blockedModels",
                      "Removes vehicles, peds and objects with these models when a client creates them. Player models are not checked.",
                      "Default empty · live",
                    ],
                  ]}
                />
                <List
                  items={[
                    "Separate names with commas or spaces. Hashes such as `0xB1CA77B1` work too.",
                    "The player who did it still sees it. Nobody is kicked, and scripts get no event for it.",
                    "`sv_blockedModels` also stops garages that spawn the vehicle on the client. Vehicles of server scripts are allowed.",
                  ]}
                />
              </>
            ),
          },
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
                <Note warning>
                  A report is a hint, not proof. Never ban automatically because
                  of it.
                </Note>
              </>
            ),
          },
          {
            title: "Decoy player",
            content: (
              <>
                <P>
                  A made-up player that only the tested player receives, by
                  default only while a wall hides it, so an honest player should
                  never see it. It takes no player slot of the server. The
                  server counts how often the tested player aims or shoots at it
                  and compares that with rounds without a decoy. It needs
                  OneSync `on` and [Fog of War](/docs/fog_of_war).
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
          {
            title: "Website ping",
            content: (
              <>
                <P>
                  A server on the public FiveM list tells this website once a
                  minute that it is running, so we know which servers use
                  FXServer-Rust. To turn it off:
                </P>
                <Code label="server.cfg">{`set sv_websitePing false`}</Code>
                <Rows
                  linked
                  rows={[
                    [
                      "sv_websitePing",
                      "`false` stops the ping. The server works the same without it.",
                      "Default true · live",
                    ],
                  ]}
                />
                <List
                  items={[
                    "Only the join code is sent, such as `abc123` from `cfx.re/join/abc123`. No player data, settings, files or keys.",
                    "We store the join code, when it was first and last seen, and the number of pings. The IP address only limits the number of requests and is not stored.",
                    "With the join code, our admin page reads what the public FiveM list shows to everyone, such as the name, logo, description, Discord link and player count. Only the admins of this website see that page.",
                    "A server in Local mode or without a join code sends nothing. The console shows a message when the first ping is sent.",
                  ]}
                />
              </>
            ),
          },
        ],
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
                    "./start.sh --txadmin",
                    "Starts txAdmin. Add `+set txAdminPort 40121` for another port.",
                  ],
                  [
                    "./start.sh --escrow",
                    "Starts with your license key, for protected resources and the public list.",
                  ],
                  [
                    "./start.sh --online",
                    "Lets other computers connect from the next start. `--local` turns it off again.",
                  ],
                  [
                    "./start.sh --online-txadmin",
                    "The same, and also opens txAdmin to other computers.",
                  ],
                  [
                    "./start.sh --cfx",
                    "Downloads the original Cfx runtime for txAdmin, C# and protected resources.",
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
  { path: "/docs/cheater_checks", to: "/docs/settings" },
]

/** The docs page for an address. Unknown ones lead to the first page. */
export function findTopic(path: string) {
  const to = moved.find((page) => page.path === path)?.to ?? path
  return topics.find((topic) => topic.path === to) ?? topics[0]
}

export function Docs({ path, go }: { path: string; go: Go }) {
  const topic = findTopic(path)

  return (
    <GoContext value={go}>
      {/* The page is always dark, so the shadcn components inside must be too. */}
      <div className="dark mx-auto grid w-full max-w-[90rem] grid-cols-1 gap-4 pt-8 pb-16 text-sm text-foreground lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <nav
          aria-label="Docs"
          className="self-start rounded-2xl border bg-neutral-900/90 p-2 lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:[scrollbar-width:thin] lg:[scrollbar-color:var(--color-neutral-700)_transparent] lg:overflow-y-auto"
        >
          {groups.map(({ title, topics }) => (
            <div key={title} className="mb-2">
              <h2 className="px-3 pt-2 pb-1 text-xs font-semibold text-neutral-500">
                {title}
              </h2>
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
                              className="-ml-px block border-l border-transparent py-1.5 pr-2 pl-3 text-[0.8125rem]/5 wrap-anywhere text-neutral-400 transition-colors hover:text-white [&:target-current]:border-amber-500 [&:target-current]:text-amber-400"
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
            className="mt-2 flex items-center justify-between border-t px-3 pt-3 pb-1.5 text-neutral-400 transition-colors hover:text-white"
          >
            Full docs on GitHub
            <ArrowUpRight className="size-4 shrink-0" />
          </a>
        </nav>

        <article
          key={topic.path}
          className="min-w-0 self-start rounded-2xl border bg-neutral-900/90 p-5 leading-6 text-neutral-300 select-text sm:p-8 xl:p-10 xl:text-base/7"
        >
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            {topic.title}
          </h1>
          <p className="mt-2 text-base text-neutral-400">
            <Text>{topic.description}</Text>
          </p>
          {topic.content && (
            <div className="mt-6 space-y-4">{topic.content}</div>
          )}
          {topic.sections?.map(({ title, content }) => (
            <section
              key={title}
              id={slug(title)}
              className="mt-8 scroll-mt-24 space-y-4 border-t pt-8"
            >
              <h2 className="text-lg font-semibold tracking-tight wrap-anywhere text-white">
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
