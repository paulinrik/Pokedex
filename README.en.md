# Pokédex Checklist

[Português](README.md) · **English** · [Releases](https://github.com/paulinrik/Pokedex/releases)

A checklist for completing the Pokédex in your games, one version at a time. Free, no account, no ads.

### [▶ Open the web app](https://paulinrik.github.io/Pokedex/) · [Download for Android](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex.apk)

| Pokémon list | Details | Choose a game | Statistics |
|---|---|---|---|
| ![Pokémon list](docs/en/tela-lista.png) | ![Pokémon details](docs/en/tela-ficha.png) | ![Game cards](docs/en/tela-jogos.png) | ![Statistics](docs/en/tela-estatisticas.png) |

- Regional or National Pokédex for each game, from Red/Blue through Legends: Z-A.
- Show only Pokémon obtainable in your version without trading, or combine versions for a living dex.
- Catch locations (where data is available), evolution methods, and a separate shiny list.
- Statistics, device-to-device backup, and offline support on Android.

## Download and install

### Android (7.0 or newer)

Current APK: **2.7** (English and Portuguese, and locations with encounter method and level).

1. On your phone, download [Pokedex.apk](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex.apk).
2. Tap the downloaded file.
3. If Android asks, allow your browser to install unknown apps.
4. Tap **Install**, then open **Pokédex**.

The Android app works offline: the screens and images are included in the APK. To get updates, install the new APK over the old one without uninstalling, or your lists will be deleted.

### Windows (10 or 11)

1. Download [Pokedex-Instalar.exe](https://github.com/paulinrik/Pokedex/raw/main/instalar/Pokedex-Instalar.exe).
2. Open it. Since it is unsigned, Windows may show a warning. Select **More info → Run anyway**.
3. Open **Pokédex** from the desktop or Start menu.

The app opens in its own Microsoft Edge window. To remove it, go to **Settings → Apps** in Windows.

### No installer (iPhone, Mac, Linux, or any device)

Open the web app and use your browser's install option:

- **Chrome on Android:** ⋮ menu → **Add to Home screen** or **Install app**.
- **Chrome or Edge on desktop:** select the install icon in the address bar.
- **Safari on iPhone:** Share → **Add to Home Screen**.

## How to use

- **Check off:** tap a Pokémon. Tap again to uncheck it.
- **Undo:** use the **Undo** button after an accidental tap.
- **All / Missing / Caught:** choose which Pokémon appear with the bottom tabs.
- **Search and filters:** search by name, generation, or type.
- **✨ Shiny:** switches to shiny sprites and a separate checklist.
- **Details:** tap the **i** (or press and hold a card) to see a larger image, types, evolutions, and where to catch it in the selected game.

### Statistics

Under **Settings → Statistics**, choose a Pokédex and version to see:

- caught, missing, and percentage;
- catches by day, week, month, and year;
- first and latest catch, completion time, averages, records, streaks, and an estimate based on the last 30 days;
- progress by generation and type;
- completed Pokédexes and the ones closest to completion.

Catch dates have been recorded since version 2.3. Pokémon checked off earlier count toward totals, but not toward time-based statistics. Lists are shared by versions of the same game.

### Game lists

Choose a game with **Change game** at the top (or under **Settings → Pokédex**). Each game has its own list:

- **One version** (for example, Omega Ruby): shows Pokémon obtainable in that version without trading.
- **Both / All:** shows all Pokémon in the game. Useful for a living dex.
- **Full National:** combines all games.

Versions of the same game share a list. Unchecking a Pokémon in **Full National** also removes it from game lists; the app asks first.

### Settings

| Option | What it does |
|---|---|
| Hide caught | Removes caught Pokémon from the All tab |
| Evolution line in search | Shows the entire family in search results |
| How it evolves | Shows level, item, or trade details on cards |
| Progress by generation | Shows each generation's progress; select one to filter |
| Animation / vibration | Effects when checking off Pokémon (vibration is not available on iPhone) |
| Currently unobtainable / Mythicals | Shows or hides these Pokémon |

## Move your lists to another device

Lists are stored on the device. The Android app and browser keep separate lists.

Go to **Settings → Move to another device**, select **Copy my code**, paste it on the other device, then choose **Merge** or **Replace**. The code includes all lists and catch dates.

Uninstalling the app or clearing its data deletes the lists, so keep a backup code.

### Encounter data limits

The details screen calls this section **Recorded locations** because a location does not guarantee a wild encounter. Each location shows the method (grass, surfing, gift, horde, raid and so on) and the level, but not time of day, season, weather, rate, or other conditions. It may include gifts and special encounters, and it is incomplete. Coverage currently goes through Sword/Shield; Brilliant Diamond/Shining Pearl, Legends: Arceus, Scarlet/Violet, and Legends: Z-A do not have these data yet.

Known PokeAPI gaps include [in-game trades](https://github.com/PokeAPI/pokeapi/issues/1451), [Ruby/Sapphire/Emerald swarms](https://github.com/PokeAPI/pokeapi/issues/1471), the [HeartGold/SoulSilver Pokéwalker](https://github.com/PokeAPI/pokeapi/issues/1458), [Omega Ruby/Alpha Sapphire fishing, surfing, and underwater encounters](https://github.com/PokeAPI/pokeapi/issues/1456), and [special encounters in X/Y, Sun/Moon, and Ultra Sun/Ultra Moon](https://github.com/PokeAPI/pokeapi/issues/1454). Check [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Main_Page) or [Serebii's area guides](https://www.serebii.net/pokearth/) for the method. For example, Sword/Shield starters are gifts in Postwick, not wild encounters on Route 1 ([gifts](https://www.serebii.net/swordshield/gift.shtml), [Route 1](https://www.serebii.net/pokearth/galar/route1.shtml)).

## Compatibility

- **Browser:** Chrome or Edge 111+, Safari 16.2+, or Firefox 113+.
- **Android app:** Android 7.0+ with an up-to-date **Android System WebView**.

## Found a bug?

Game and location data may contain errors. [Open an issue](https://github.com/paulinrik/Pokedex/issues) with the game, version, and Pokémon.

## Changelog

See the [English release notes](CHANGELOG.en.md) or [Portuguese release notes](CHANGELOG.md).

## Development

Plain HTML, CSS, and JavaScript; no build step. To run locally, use `python3 -m http.server` in the project folder.

Tests (also run by GitHub on each push):

```sh
npm install
npx playwright install chromium
npm test
```

| File | Contents |
|---|---|
| `app.js`, `estatisticas.js` | App behavior |
| `data.js`, `pokemon.js`, `tipos.js`, `evolucoes.js` | Data generated from PokeAPI |
| `exclusivos.js` | Pokémon unavailable in each version |
| `locais.json` | Locations by game and version, with method and level (PokeAPI) |
| `i18n.js` | Language choice (Portuguese and English) |

Installer sources are in [`instalar/fontes`](instalar/fontes). The Windows installer opens the published website. The APK includes a copy of the app and must be rebuilt when the app changes (`instalar/fontes/android/build.sh`).

## Credits and license

Pokémon data and sprites: [PokeAPI](https://github.com/PokeAPI). Pokémon is a trademark of Nintendo, Game Freak, and The Pokémon Company. This is a non-commercial fan project and is not affiliated with them.

The original source code is available under the [MIT License](LICENSE). The license does not cover Pokémon names, artwork, sprites, other Pokémon-related assets, or trademarks.
