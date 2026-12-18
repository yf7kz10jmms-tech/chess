# IWantCheckmate — Variant Bots Arena

A browser chess game with 20 variant bots, 2-player pass-and-play, and three special pieces:
**Mahoraga**, **Gojo Satoru**, **Doppio / Diavolo** and **Giorno Giovanna**, each with their own abilities, animations and sound.

Static site, no build step. Works in Chrome and other modern browsers.

## Files

```
index.html          page layout
css/style.css       styles and animations
js/game.js          game logic, bots, special pieces, board FX, win animations
js/sfx.js           sound engine (Web Audio, no audio files needed)
sounds/             optional custom sound clips (see sounds/README.md)
.nojekyll           tells GitHub Pages to serve files as-is
```

## Run locally

Opening `index.html` directly works. To also load custom clips from `sounds/`, serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy on GitHub Pages

1. Create a repository and upload all files in this folder, keeping the folder structure.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.
4. After a minute the game is live at `https://<your-username>.github.io/<repo-name>/`.

## Sound

Click anywhere once to enable audio (browsers block sound until you interact with the page). The **🔊 Sound** button in the header mutes and unmutes, and your choice is remembered.

## External libraries (loaded from CDNs)

- Tailwind CSS (Play CDN)
- chess.js 0.10.3 (cdnjs)
- Inter and JetBrains Mono fonts (Google Fonts)

## Giorno Giovanna (replaces the kingside Rook)

**Golden Experience** (starting form) moves like a Rook.
- 🌱 **Life Giver** (uses your turn, 4-turn cooldown): revive a lost Knight, Bishop or Pawn on an empty square next to Giorno. The most valuable one comes back first.
- 🐸 **Life Reflection** (free action, 4-turn cooldown): give life to one of your pieces (not the King). If the enemy captures it on their next turn, the attacker is destroyed too. It doesn't work on Kings.
- 🏹 **Stand Arrow** (free action, permanent): once the Arrow is charged (3/3), Giorno awakens Requiem. The Arrow charges when Giorno captures, when you lose a piece, and when you use Life Giver.

**Gold Experience Requiem** moves like a Rook plus one diagonal step.
- ♾️ **Return to Zero** (passive, 3-turn recharge): any capture aimed at him is sent back to where it started and the attacker loses the turn. While ready, he also blocks Hollow Purple, can't be frozen by Unlimited Void (he's immune to that at all times), and stops Epitaph and Time Erase being used against his side.
- 👊 **MUDA MUDA** (uses your turn, 3-turn cooldown): destroy an enemy piece (not the King) next to him.

Life Giver and Life Reflection still work after awakening. If Giorno makes the winning move, the win screen plays his own animation.
