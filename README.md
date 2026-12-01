# YWWIN Quest

A top-down fantasy RPG demo you can play in the browser on PC and mobile.

## Play

Open `index.html` in any modern browser, or host it as a static site (GitHub Pages, Netlify, Cloudflare Pages).

## Controls

| Action | PC | Mobile |
|---|---|---|
| Move | WASD / arrow keys | On-screen joystick |
| Attack | Space | Red attack button |
| Special move | Q | Green special button |
| Sprint | Shift | Blue sprint button |
| Shop (near Bolt) | E | Shop button |

## Features

- Three heroes: Royal Knight, Shadow Archer, Arcane Mage
- Open world with a village, forest, castle and Bolt's Market
- Enemies: Pip the Slime and the boss Ember the Dragon
- Health and stamina, levels, daily-capped in-game YWWIN points
- Dashboard of players online (only when hosted where the Claude runtime is available)

## Notes

- Progress is stored in the player's browser (`localStorage`). There are no real accounts or server yet.
- YWWIN is an in-game currency in this demo. It is not an investment and no returns are promised.
- Art is hand-coded vector graphics in `assets/` (SVG).

## Project layout

```
index.html        the whole game (single file)
assets/skins/     hero skins (SVG)
assets/props/     magic orb (SVG)
```

## License

TODO: choose a license before publishing.
