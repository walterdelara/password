# PASSWORD — 10-Letter Showdown

A small, free-to-play browser party game I made for fun with my friends. One player gives clues, the other guesses passwords, and the clock keeps everyone on their toes. Play with one team or compete against several teams on the same device.

**Created by Walter Jake B. De Lara ( L A W )** · [Developer profile](https://iamlaw.vercel.app)

![PASSWORD home artwork](assets/images/password-preview.png)

## Inspiration

Inspired by the American television game show *Password*, created by Bob Stewart and first broadcast on CBS on October 2, 1961. This is an unofficial fan-inspired project, not an official version or an endorsed product. The ten-letter tournament format and interface are this project's own implementation. The original show and its associated rights belong to their respective owners.

Source: [Television Academy — Password](https://interviews.televisionacademy.com/shows/password).

## Play

1. Open the game and choose Play.
2. Create teams of two; click the team badge to customize its icon and color.
3. Choose a round duration and clue rule, then start. Multiple teams get a randomized turn order through the animated carousel.
4. Roll roles. The clue-giver holds the screen while their partner guesses. Mark correct answers, pass or foul as appropriate.
5. Compare scores when everyone has played. Highest score wins; time breaks ties.

## Run locally

Use VS Code Live Server or run `python -m http.server 8000` in this folder and open `http://localhost:8000`. No npm or build step required. Internet access is needed for Tailwind CSS CDN, Font Awesome, Google Fonts and Tone.js.

## Structure

```text
password-game-final/
├── index.html
├── assets/images/
│   ├── favicon.svg
│   └── password-preview.png
├── css/
│   ├── game.css          # core game layout and animation
│   ├── settings.css      # settings and credits
│   └── responsive.css    # compact screen adaptations
├── js/
│   ├── main.js           # entry point
│   ├── menu.js           # home and settings
│   ├── ui.js             # screen navigation
│   ├── state.js          # shared game state
│   ├── lobby.js          # team setup
│   ├── team-style.js     # colors and avatars
│   ├── draw.js           # looping team carousel
│   ├── roles.js          # player role selection
│   ├── round.js          # active gameplay
│   ├── results.js        # scoring and rankings
│   ├── words.js          # word bank
│   ├── audio.js          # sound effects
│   └── effects.js        # celebrations
└── README.md
```

## Deployment

Serve this folder as a static site. Before publishing, replace both social image meta-tag values (`og:image` and `twitter:image`) with the absolute HTTPS URL of `assets/images/password-preview.png` on the deployed game site. Add `og:url` and a canonical URL for that same site. The developer profile is not the game URL. Tailwind Play CDN is intended for development; a compiled build is recommended for production if needed.

## Free for fun

This repository is shared free of charge for personal, recreational and educational enjoyment. No official affiliation, paid service or warranty is implied. This statement is not a formal open-source license; add a license if you want to grant specific reuse or redistribution permissions. Third-party assets and libraries retain their own terms.
