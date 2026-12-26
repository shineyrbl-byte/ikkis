# Ikkis

Blackjack at the kitchen table, with Nani whispering what to do.

**[Play it here](https://shineyrbl-byte.github.io/ikkis/)**

![Screenshot of Ikkis](screenshot.png)

## How it works

- Six decks, the dealer stops on 17, blackjack pays 3 to 2, and you can double or split once.
- Nani suggests the move that loses least in the long run. Turn her off to test yourself.
- In a test of 400,000 hands, following her lost about 0.7% of the money bet. Copying the dealer lost almost 6%.

Pretend chips only: nothing to buy, nothing to win.

## Run it

`npm run dev` opens it at http://localhost:4190 (needs Python 3). `npm test` checks the rules (Node 20 or newer). Plain HTML, CSS and JavaScript: no server, no accounts, no keys.
