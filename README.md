# 🎨 Doodle Duel

A real-time draw-and-guess game for two players. One person draws a secret word, the other races the clock to guess it. Perfect to play over a video call.

**▶ Play now: [sharan-kumar-r.github.io/doodle-duel](https://sharan-kumar-r.github.io/doodle-duel/)**

No sign-up, no install, no server. Works on desktop and mobile browsers.

## How to play

1. Open the game and enter your name.
2. Tap **Create room** to get a 4-letter room code.
3. Share the code (or tap **Copy invite link**) with the other player.
4. They open the link, enter their name and tap **Join**.
5. The game starts automatically.

## Rules

- Each round, the drawer picks one of three random words.
- The drawer has **80 seconds** to draw it while the guesser types guesses.
- Letter blanks are shown to the guesser, and two letters are revealed as time runs low.
- Near-miss guesses (one letter off) get a "so close!" hint.
- Guess faster, score more. The drawer earns half of the guesser's points.
- Roles swap every round.

## Features

- Live drawing synced between both screens
- 10 colors, 4 brush sizes, eraser, undo and clear
- Skip button for tricky words
- 200+ built-in words
- Touch-friendly canvas for phones and tablets
- Invite links that pre-fill the room code

## How it works

Doodle Duel is a single `index.html` file with no build step and no backend.

- **Peer-to-peer:** the two browsers connect directly over WebRTC using [PeerJS](https://peerjs.com/). The free PeerJS cloud server is used only to set up the connection; drawings and guesses go directly between players.
- **Drawer is the host of each round:** the drawer's browser runs the timer, checks guesses and keeps score, then syncs the state to the other player.
- **Resolution independent:** stroke coordinates are sent normalized (0–1), so drawings look the same on any screen size.

## Run locally

```bash
git clone https://github.com/Sharan-Kumar-R/doodle-duel.git
cd doodle-duel
python -m http.server 8000
```

Then open `http://localhost:8000` in two browser tabs to try it out.

## Deploy your own

Fork the repo, then go to **Settings → Pages**, choose the `main` branch and `/ (root)` folder, and save. Your copy will be live at `https://<your-username>.github.io/doodle-duel/`.

## Known limitations

- Rooms rely on the public PeerJS server. If it is down, players can't connect.
- Some strict corporate or school networks block WebRTC connections.
- Refreshing the page ends the current game.

## Customizing

- **Words:** edit the `WORDS` array in `index.html`.
- **Round length:** change `ROUND_TIME` (seconds).
- **Colors and brush sizes:** edit `COLORS` and `SIZES`.
