# Caposbronzo

A drinking game driven by an internal economy, a voting system, a betting system and many challenges with changing teams, for an unforgettable night!

**Play it here: https://baschi464.github.io/Caposbronzo/**

You need at least 4 people, each with a phone. You can install the app or play on your browser, anyway no account is needed. The app speaks Italian, English, French, Spanish, German, Portuguese, Dutch and Japanese.

<p align="center">
  <img src="docs/home.png" width="230" alt="First screen: language, name, sex and personal sip limit">
  <img src="docs/challenge.png" width="230" alt="A one against one challenge, with what each player chose">
  <img src="docs/betting.png" width="230" alt="Betting on a challenge, with the current odds">
</p>

## Design direction

**Problem:** drinking games generally do not let players manage their own drinking. They are forced to drink, or to wait for a drink. They also rarely encourage safe drinking by giving players that freedom as part of the game and of the fun.

**Solution:** a drinking game based on an internal economy. Players earn coins ("sbronzi") and can use them to buy drinks for themselves or for others, pay to turn a drink down, buy insurance, bet on challenges, and send coins to other players to make custom deals. Each player keeps active control over how much alcohol they drink.

## How to play

1. One player opens the link, enters a name, sex and personal sip limit, then taps **Create a room**. That player is the Boss.
2. The others scan the QR code, or open the link and type the 4-letter room code. They fill in the same details and join.
3. With 4 or more people in the room, the Boss taps **Start**.

You can choose to have no limit, and you can change it later in **Gang**. Sex is only used for the men against women challenges.

To look around on your own first, tap **Try it against bots**. The **Rules** button on the first screen and in the waiting room opens the rules in your language.

Keep the app open and the volume up, because a locked phone does not play the hourly siren.

### Install it on your phone

Tap **Install** on the first screen and follow the steps for iPhone or Android. The game gets its own icon and its own place among your open apps.

If you leave and the game closes, open it again and tap **Back to room**. On iPhone the icon does not share data with Safari, so the first time you type the room code and the same name, then tap **Yes, it's me**.

## Rules

You win challenges to earn sbronzi, then spend them however you like. Nobody wins the game, and it ends when the Boss closes it.

### A round

1. The app draws a challenge and picks who plays. In some challenges the places are sold in a secret auction.
2. Players choose whether they want to drink. There are usually 3 sips at stake.
3. Everyone else bets on the result, or votes for the winner by pouring drinks.
4. Winners get what they chose, plus 7 to 13 sbronzi. Losers get the opposite, plus 2 sbronzi.

In challenges where people already drink while playing, there is no choice to make beforehand.

<p align="center">
  <img src="docs/drink-choice.png" width="230" alt="Choosing whether to drink, with double and insurance">
  <img src="docs/voting.png" width="230" alt="Voting by filling a glass">
  <img src="docs/result.png" width="230" alt="The glasses show who won the vote">
</p>

### The Bar

Everyone starts with 20 sbronzi.

| Item | Price | What it does |
| --- | --- | --- |
| Drink | 4 | One sip for you |
| Give a drink | 4 | One sip for someone else, who drinks it or pays 3 to pour it into the plant |
| Double up | from 5 | You play for 6 sips instead of 3 |
| Insurance | depends on the prize | If you lose, you get part of the prize back and the sips go the way you wanted. If you wanted to drink, you get one sip less |
| Pick the next one | 15 | You pick the next challenge |
| Taxi | 40 | You leave the game |

### Bets

You can bet up to 10 sbronzi on a challenge. You are paid at the odds you saw when you placed the bet. After each bet the odds of that kind of bet move for whoever comes next.

People playing a challenge cannot bet on it. The exception is challenges where everybody plays, where you can back your own team.

<p align="center">
  <img src="docs/shop.png" width="230" alt="The shop">
  <img src="docs/bets-history.png" width="230" alt="Your balance and betting history">
</p>

### Shady deals

You can send sbronzi to anyone, for any reason. The app does not check whether they keep their side of the deal.

### Market sell-off

A siren goes off on every phone once an hour. You have 20 seconds to drink a sip and confirm it, or you lose 10 sbronzi.

### Two serious rules

- Nobody has to drink. Turning down a sip is free if you cannot afford it or have reached your limit. At your limit you also skip the siren fine, and water is enough.
- If someone feels unwell, they tell the Boss, who takes them out of the game for free.

The app counts sips. At 15, and again every 10 after that, you cannot buy drinks for yourself for 3 rounds.

## Languages

Choose the language at the top of the first screen. The app starts in the language of your phone, or in English if yours is not available. Each phone keeps its own language, so people in the same room can read the game in different ones.

Whatever is said out loud (secret words, the riddle, the tongue twister) is in the language of the person who created the room, so it is the same for everybody. Challenges written by players stay as they were written.

The translations have not been checked by native speakers yet. To fix one, edit the right column of its file in `lingue/`.

## Challenge decks

The original deck has 23 challenges. Before creating a room you can copy it, remove or edit challenges, and write new ones. For each challenge you set the players, the presenter, how the winner is decided and how people drink. You can also write your own bets with your own starting odds, and one challenge can have several kinds at once: who wins, a number to reach, and your own phrases. Each kind has separate odds.

Decks are saved on your phone. You can publish one for everybody and download decks made by others. If you edit yours, tap **Update the published deck** to put the new version online with the same link and stars. You can also unpublish it at any time. Both work only from the phone that published it, because there are no accounts.

Anyone can give one star to a deck. The list shows the decks with the most stars first, and you can search it by name or author. When there are more than 1000 published decks, the oldest one that has never received a star is removed. Its author still has it on their phone.

<p align="center">
  <img src="docs/deck.png" width="230" alt="The original deck">
  <img src="docs/editor.png" width="230" alt="Writing custom bets for a new challenge">
</p>

## Setup

You only need this section to run your own copy.

### Run it on your computer

```bash
git clone https://github.com/Baschi464/Caposbronzo.git
cd Caposbronzo
python3 -m http.server 8000
```

Open http://localhost:8000. There is no build step and there are no packages to install. Any static web server works.

The repository points to the original database, so replace it with yours before you play from a copy.

### Connect your own Firebase database

Firebase keeps the phones in sync. The free Spark plan is enough for a party: it allows 100 connections at the same time.

1. Go to https://console.firebase.google.com and create a project. You do not need Google Analytics.
2. Open **Realtime Database** and create a database.
3. In the **Rules** tab, replace everything with the content of [`regole-database.json`](regole-database.json) and publish.
4. Copy the address shown in the **Data** tab into [`config.js`](config.js):

```js
window.CONFIG = { databaseURL: "https://your-project-default-rtdb.region.firebasedatabase.app" };
```

If you leave the address empty, only the game against bots works.

The rules let anyone who knows a room code read and write that room, and let anyone publish a deck. Do not put private information in either.

A room lasts 24 hours from the moment it is created, then nobody can use it. There is no server, so the data is deleted by the first phone that connects after that. To remove somebody else's deck, delete its entry under both `mazzi` and `vetrina` in the Firebase console and lower `numero/n` by one.

The rules check every step: only the phone that published a deck can remove it, and each phone can add one star per deck. Without accounts this is not cheat proof. Someone who clears the browser data counts as a new phone.

### Put it online with GitHub Pages

1. Push the files to a public repository.
2. Open **Settings**, then **Pages**.
3. Under **Source** choose **Deploy from a branch**, then select `main` and `/(root)`, and save.

After a few minutes the game is at `https://USERNAME.github.io/REPOSITORY/`. The address is case sensitive.

When you change a script, raise the `?v=` number next to it in `index.html` (for the files in `lingue/` the number is in `lingue.js`), so phones do not keep the old copy.

## How the code is organised

| File | Role |
| --- | --- |
| `index.html` | Game screens, room connection, siren |
| `motore.js` | The rules. One function takes the room state and an action and returns the new state |
| `mazzi.js` | Deck classes: the deck, the decks saved on the phone, the published decks |
| `officina.js` | Deck screens and challenge editor |
| `lingue.js` | Picks the language and translates the texts |
| `lingue/` | One file per language, with the Italian text on the left and the translation on the right |
| `bot.js` | Bots for the practice game |
| `config.js` | Database address |
| `regole-database.json` | Firebase security rules |
| `manifest.webmanifest`, `icone/` | Name and icons of the installed app |
| `lib/` | Firebase and QR code libraries |

There is no game server. Each phone runs `motore.js` inside a Firebase transaction, so two actions sent at the same moment are applied one after the other.

Prices, prizes and timers are in the constant `V` at the top of `motore.js`. The original challenges are in `MAZZO`, in the same file. Add new ones at the end of that list, because saved decks refer to them by position.

Texts in the code are in Italian and go through `T('...')`. To add a language, copy a file in `lingue/`, translate its right column, and add the language to `NOMI` in `lingue.js`. A text without a translation is shown in Italian.
