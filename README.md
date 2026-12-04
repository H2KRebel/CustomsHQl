# CustomsHQ

A web app for running **Marvel Rivals and Valorant custom games on stream**. Add your players, ban heroes or agents, pick team comps, and roll random teams and picks. Everything is big and readable on a stream layout and on a phone.

It runs entirely in the browser: no accounts, no server, no database. Your players and settings are saved in the browser you use it in.

**Live site: [customs-h-ql.vercel.app](https://customs-h-ql.vercel.app/)**. It works on any device with nothing to install. On a phone, "Add to Home Screen" gives it its own app icon.

## Features

- **Two games**: switch between **Marvel Rivals** (6v6) and **Valorant** (5v5) at the top of the page. Each game has its own bans and rolls.
- **Players**: add players (several at once, separated by commas). Their names are saved for next time.
- **Team locks**: put a player on Team 1 or Team 2, or leave them on Random.
- **Bans for everyone**: a bar under the top bar shows banned heroes. Open it to ban or unban heroes.
- **Bans for one player**: use ⊘ on a player to ban heroes only they can't roll, for example a hero they refuse to play.
- **Team names**: click a team's name to rename it.
- **Team comps for each team** (Marvel Rivals): choose Any, Random, a preset such as 2-2-2 or 3-1-2, or a Custom comp.
- **Roll teams** and **Roll heroes** are separate, so you can reshuffle heroes without changing the teams.
- **Re-roll one player** with 🎲. Their teammates keep their heroes and the comp still holds.
- **Errors** if a team would end up with too many players (more than 6 in Marvel Rivals, 5 in Valorant).

## Running it locally

To use CustomsHQ, just open the [live site](https://customs-h-ql.vercel.app/). You only need the steps below to work on the code or run your own copy.

You need [Node.js](https://nodejs.org/) 20.9 or newer.

From the project folder:

```bash
npm install
npm run dev
```

Then open <http://localhost:3000/>.

To open it on your phone too (same Wi-Fi), use the **Network** address the terminal prints, such as `http://192.168.1.6:3000/`.

## How to use it

The steps are the same in both games. Valorant says "agents" where Marvel Rivals says "heroes", so **Roll heroes** becomes **Roll agents**.

0. **Pick the game** with the switch at the top: **Marvel Rivals** or **Valorant**.
1. **Add players** in the Players panel. Type a name and press Enter. To add several at once, separate names with commas: `Ana, Ben, Cy`.
2. **Lock teams (optional).** Each player has a **1 / Random / 2** switch. Players set to 1 or 2 always land on that team, and everyone on Random is split to keep the teams even. **Make all random** clears every lock.
3. **Ban heroes for everyone (optional).** Click **Bans** under the top bar to open the hero list, then tap heroes to ban them. Banned heroes show as red chips in the bar; click a chip's × to unban it, or use **Clear bans**.
4. **Ban heroes for one player (optional).** Click ⊘ on a player's row and tap the heroes they can't roll. The button turns red and shows how many heroes that player has banned. Heroes banned for everyone show as greyed out there.
5. **Pick each team's comp (optional, Marvel Rivals only).** Click **Comp** on a team card. See [Team comps](#team-comps) below.
6. **Roll teams** splits the players into two teams and clears any heroes.
7. **Roll heroes** gives every player a role and a hero, following each team's comp. The teams stay the same, so you can press it as often as you like.
8. **🎲 next to a player** re-rolls just that player.

## Team comps

Comps are a Marvel Rivals feature. They're written as **Vanguard-Duelist-Strategist**, so `3-1-2` means 3 Vanguards, 1 Duelist and 2 Strategists. Each number is shown in its role's colour.

**Valorant has no comp picker.** Every player gets a random role and then a random agent from it, and a 🎲 re-roll can land on any role.

| Option | What it does |
| --- | --- |
| **Any** | Every player gets a random role. The team card shows what was rolled, e.g. "Any rolled 2-3-1". |
| **Random** | Each **Roll heroes** draws one of the preset comps for that team. The team card shows which one, e.g. "Random 5-0-1". |
| **Presets** | 2-2-2, 3-1-2, 4-0-2, 1-3-2, 2-1-3, 1-2-3, 3-0-3, 5-0-1, 0-3-3, 0-4-2 |
| **Custom** | Set each role with − and +. The total can't go over 6. |

Each team has its own comp, so the two teams can play different comps.

**When a team's size doesn't match its comp:**
- **Bigger team:** players beyond the comp get any role.
- **Smaller team:** comp slots are dropped at random.

The team card says when this happens.

## Rules the roller follows

- **One of each hero or agent per team**, the same as in both games. Both teams can have the same pick.
- **Bans:** a hero banned for everyone is never rolled. A hero banned for one player is never rolled for that player, but their teammates can still get it.
- **Deadpool** can play all three roles, so he can be rolled as a Vanguard, Duelist or Strategist. Banning him bans him in every role.
- **Comps hold, even with personal bans.** If a player can't play any Strategist, a teammate takes that slot.
  - If personal bans make a comp impossible, the comp gives way so everyone still gets a hero.
  - A player only gets "No hero left" if they can't play a single remaining hero.
- **Single re-rolls (🎲):**
  - The player keeps their role when the comp needs it.
  - They never get their old hero or a teammate's hero.
  - If nothing else fits, they keep their hero and a note explains why.
- **Team size:** at most 6 players per team in Marvel Rivals and 5 in Valorant. If there are more players than two teams can hold (12 or 10), or too many are locked to one team, an error explains what to fix and **Roll teams** is disabled.

## Saved data

Everything is saved in your browser's local storage under keys starting with `customshq.`. That includes the chosen game, players, locks, bans, team names, comps and the last roll.

- **Shared between games:** players, team locks and team names.
- **Separate for each game:** bans, personal bans, comps (Marvel Rivals) and the last roll. Switching games never changes the other game's data.
- **On the live site**, each visitor's data stays in their own browser and is never sent anywhere. Updates to the site keep it, because the storage keys don't change between versions.

- Data is **per browser and per device**. Your phone and your PC each keep their own copy.
- To start fresh, clear the site data for the page in your browser's settings.

## Changing heroes, agents, comps or team size

All game data lives in [`src/data/heroes.ts`](src/data/heroes.ts), with one entry per game. The `Game` type in [`src/lib/types.ts`](src/lib/types.ts) describes the shape, so TypeScript flags a missing or misspelled field:

```js
export const GAMES = {
  'marvel-rivals': {
    name: 'Marvel Rivals',
    teamSize: 6,
    unit: { one: 'hero', many: 'heroes' },
    compPresets: ['2-2-2', '3-1-2', /* ... */],
    roles: {
      Vanguard: ['Angela', 'Captain America', /* ... */],
      Duelist: [/* ... */],
      Strategist: [/* ... */],
    },
  },
  valorant: {
    name: 'Valorant',
    teamSize: 5,
    unit: { one: 'agent', many: 'agents' },
    comps: false,
    roles: {
      Duelist: ['Hush', 'Iso', /* ... */],
      Initiator: [/* ... */],
      Controller: [/* ... */],
      Sentinel: [/* ... */],
    },
  },
};
```

- **New hero or agent:** add the name to its role's list. One who can play several roles, like Deadpool, goes in each of those lists.
- **Presets:** edit `compPresets`. The numbers follow the order of `roles`, and each preset should add up to `teamSize`.
- **No comps:** `comps: false` removes the comp picker for a game, as Valorant does. Players then get a random role and a random hero or agent.
- **Team size:** change `teamSize`.
- **Wording:** `unit` is the word the app uses for picks ("Roll agents", "No agent left").

The rosters are current as of **November 2026**:
- **Marvel Rivals:** Season 11, 55 heroes, up to and including Nightcrawler.
- **Valorant:** patch 13.09, 30 agents, up to and including Hush.

Heroes and agents added later need to be added by hand.

### Adding another game

Add a new entry to `GAMES` with the same shape. It shows up in the game switch automatically.

- **Roles:** each role gets its colour from a `.role-<name>` class in [`src/app/app.css`](src/app/app.css).
- **Icons:** with `icons: true`, the app shows portraits from `public/icons/<game>/heroes/<name>.webp` and role icons from `public/icons/<game>/roles/<role>.png`. File names are the hero or role in lowercase with dashes (`Cloak & Dagger` → `cloak-and-dagger`), and role icons should be white on transparent, since the app tints them. Without `icons: true`, there are no portraits and roles get simple built-in symbols.
- **Accent colour:** to give the game its own accent like Valorant's red, add a `:root[data-game='<key>']` block in the stylesheet.

## Icons and artwork

- **Marvel Rivals:** hero portraits from the community collection [plasmuhpcx/rivals-icons](https://github.com/plasmuhpcx/rivals-icons), matched by hand against the named icons on the [Marvel Rivals Wiki](https://marvelrivals.wiki.gg/wiki/Category:Hero_icons). Hulk's portrait shows Bruce Banner, as it does in the game. The role icons are the game's own, cross-checked against the wiki.
- **Valorant:** agent portraits and role icons from [valorant-api.com](https://valorant-api.com/), the community API that serves Riot's game files.
- **App icons:** `favicon.ico`, `icon.svg`, the Apple touch icon and the home-screen icons, including a maskable one, are all made from the CustomsHQ logo. Phones get the home-screen icons through the web manifest.

The images are saved in `public/icons/` as small WebP files (about 8 KB each), so the app doesn't load anything from those sites. The artwork belongs to NetEase Games, Marvel and Riot Games. Riot's terms for fan projects require the "isn't endorsed by Riot Games" notice in the footer, so keep it if you change the footer.

## Scripts

```bash
npm run dev         # development server with hot reload
npm run build       # production build (also type-checks)
npm start           # serves the production build
npm run typecheck   # TypeScript check only
```

## Deploying

The [live site](https://customs-h-ql.vercel.app/) is hosted on [Vercel](https://vercel.com/) and deploys automatically:

- **Pushing to `main`** updates the live site.
- **Pushing to any other branch** (such as `First`) builds a separate preview link, so changes can be checked before they go live.

[`vercel.json`](vercel.json) tells Vercel the project is Next.js, so no project settings need changing.

Commits need an author email that belongs to the GitHub account linked to Vercel, or Vercel's free plan blocks the deployment.

## Project structure

```
src/
  app/
    layout.tsx           page shell: fonts, title, footer
    page.tsx             the home page
    globals.css          Tailwind setup and theme colours
    app.css              the app's design styles
    icon.svg             favicon for modern browsers
    favicon.ico          favicon for older browsers
    apple-icon.png       icon for iPhone and iPad home screens
    manifest.ts          web manifest with home-screen icons
  components/
    ClientApp.tsx        loads the app in the browser (it saves to local storage)
    GameContext.tsx      tells icons which game is showing
    App.tsx              game switch, app state, saving, and roll handlers
    Bans.tsx             ban bar and hero list (bans for everyone)
    Players.tsx          player list, team locks and per-player bans
    Teams.tsx            roll buttons, team cards and results
    CompPicker.tsx       comp options (Any, Random, presets, Custom)
    Footer.tsx           "Made by" footer with the GitHub link
    icons.tsx            role icons, hero portraits and other icons
  lib/
    types.ts             shared TypeScript types
    icons.ts             file paths for portraits and role icons
    roll.ts              team, hero and single-player roll logic
    comp.ts              comp helpers
    useLocalStorage.ts   state that saves to the browser
  data/
    heroes.ts            each game's heroes or agents, roles, comp presets and team size
public/
  icons/
    marvel-rivals/       hero portraits and role icons
    valorant/            agent portraits and role icons
    app/                 home-screen icons
```

## Built with

- [Next.js](https://nextjs.org/) 16 (App Router) and React 19
- [TypeScript](https://www.typescriptlang.org/) in strict mode
- [Tailwind CSS](https://tailwindcss.com/) 4. The theme in `globals.css` maps the app's colours and fonts to Tailwind names (`text-accent`, `border-line`, `font-condensed`, and so on). The footer is built with Tailwind classes, and the app's design styles live in `app.css`, loaded into Tailwind's `components` layer so utilities can override them.
- Barlow and Barlow Condensed fonts through `next/font`, which self-hosts them, so visitors' browsers never contact Google.
