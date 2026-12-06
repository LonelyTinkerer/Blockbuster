# Blockbusters

A family quiz game based on the classic TV show, played on a projector plus phones.
Hexagon board (5 × 4), German questions with three hints each (general → specific → funny).

- **Team A** connects **left ↔ right**, **Team B** connects **top ↕ bottom**.
- The **projector** shows the board, scores, who buzzed (with sound), and the QR codes.
- The **game master** (phone) sees question, hints and answer, picks the letter the teams chose,
  and marks answers correct / wrong, skips bad questions, undoes mistakes.
- Each **team** (one or more phones) sees one huge BUZZ button.

## Publish on GitHub Pages

Repository: https://github.com/LonelyTinkerer/Blockbuster

```
git init
git add .
git commit -m "Blockbusters"
git branch -M main
git remote add origin https://github.com/LonelyTinkerer/Blockbuster.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.**
After a minute the game is live at **https://lonelytinkerer.github.io/Blockbuster/**

## Playing

1. Open the URL on the computer connected to the projector (full screen: `F`). Click once on the page so the browser allows sound.
2. Scan the three QR codes with the phones (Team A, Team B, Game master). Press **Spiel starten**.
   `Q` brings the QR codes back at any time.
3. Game master taps the letter the team chose → question appears on the master phone, buzzers open.
4. Read hint 1, then reveal further hints with the "Nächster Hinweis" button if nobody buzzes.
5. First buzz locks the other team out. Mark ✅ / ❌. A wrong answer opens the buzzer for the other team.
6. Correct answer → team gets the hexagon and chooses the next letter. First complete path wins.

**Keep the projector tab open for the whole game** – it holds the game state (it survives a page reload,
the phones reconnect automatically). Phones can drop out and rejoin freely.

## How it works / limits

No server needed: phones connect directly to the projector computer via WebRTC (PeerJS). Only the
initial handshake uses PeerJS's free public broker. This works on normal home wifi. Some guest/school/
corporate networks block peer-to-peer traffic – if phones stay on "Verbinde …", try the home wifi or a phone hotspot
for the projector computer.

## Test without phones

Open `https://lonelytinkerer.github.io/Blockbuster/?local=1` and then open the three links from the QR screen
as extra tabs **in the same browser**. Everything works locally via BroadcastChannel.

## Editing questions

`js/questions.js`: each question has the answer letter `l`, answer `a`, optional `alt`, and three hints `h`.
Questions already used are remembered between games (per projector browser), so repeat games stay fresh.

Letters used: A–Z without Q, X, Y (20 randomly chosen per game).
