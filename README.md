<div align="center">

<img src="imagenes/palma.svg" width="104" height="104" alt="Palma's logo, a palm tree">

# Palma for Obsidian

**Checks your Spanish and English as you write, without sending your notes anywhere.**

</div>

<br>

<img src="imagenes/obsidian.png" alt="Palma's card in four Obsidian themes: the default one, Ardoise, Notebook and Halftone">

## What it does

Palma underlines mistakes in your notes. Click one and a small card explains it and offers the correction. The card takes its colours and fonts from your theme.

Palma works out the language of each sentence by itself, so a note can mix Spanish and English. Each card is written in the language of the sentence it corrects.

| You write | Palma suggests |
| --- | --- |
| Ayer hable con tu hermano. | Ayer **hablé** con tu hermano. |
| Haber si vienes mañana. | **A ver** si vienes mañana. |
| Hubieron muchas personas en la fiesta. | **Hubo** muchas personas en la fiesta. |
| I would of called you yesterday. | I would **have** called you yesterday. |
| She have a apple in the kitchen. | She **has an** apple in the kitchen. |

In the settings you can choose:

- Your Spanish (Spain, Mexico, the River Plate or the rest of Latin America) and your English (British, American, Canadian, Australian or Indian).
- «Angled» or “curly” quotation marks in Spanish.
- Spanish or English for the menus.
- Which rules you want. Spanish rules can be turned off one by one and English rules by group; the card turns off any single rule.

There are three commands: go to the next correction, check or ignore the current note, and turn Palma on or off. You can give each one a shortcut in **Settings → Hotkeys**. Ignoring a note adds `palma: false` to its properties.

## Privacy

All the checking happens on your device, and it works offline. Palma makes no network requests, has no accounts and collects nothing. Your settings, the words you add and the corrections you ignore are saved in the plugin's own folder in your vault.

The settings page has two links, to the source code and to [Ko-fi](https://ko-fi.com/ducktapekiller), where you can support Palma if you want to. Nothing in the plugin depends on it.

## Install

You need Obsidian 1.14 or later.

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](../../releases/latest).
2. Put them in a folder called `palma` inside `<your vault>/.obsidian/plugins`.
3. Turn Palma on in **Settings → Community plugins**.

Palma has been tested in Obsidian on a Mac. It is allowed on phones and tablets, but it has not been tried on a real one yet.

## Limits

- In a test of 697 Spanish mistakes, Palma finds about half.
- It does not judge style, tone or facts.
- A short sentence in a language very close to Spanish, such as Portuguese, can be mistaken for Spanish.

If Palma corrects something wrongly or misses a mistake, open an issue with the sentence. That is the most useful help you can give.

## Build it yourself

You need [Node](https://nodejs.org) 22.22.2 or later.

```bash
npm ci
npm run build
```

This checks the code and writes `main.js`.

### Where the code lives

This repository holds what Obsidian needs. The checker itself is written in Rust and lives in the [main Palma repository](https://github.com/DuckTapeKiller/palma), together with the extension for Chrome and Firefox. A script there fills this repository, so changes have to be made in the main one. [motor/DE-DONDE-SALE.md](motor/DE-DONDE-SALE.md) says where each built file comes from.

### Publish a version

Raise `version` in `manifest.json`. Then, on GitHub, open **Actions → Release** and choose **Run workflow**. It builds the plugin and leaves a draft in **Releases**, and publishing the draft creates the tag. Running it again before publishing refreshes the same draft.

## Licence and credits

Palma's code is published under the [Apache 2.0](LICENSE) licence. The Spanish words and models (`palma.dat`) are under CC BY-SA 4.0, and the LanguageTool rules and dictionaries under [LGPL 2.1 or later](licencias/LICENSE-LanguageTool.txt).

Palma grew out of [Harper](https://github.com/Automattic/harper), by Automattic, which still does part of the English checking and organised its Obsidian plugin in a way this one learnt from. It also relies on [LanguageTool](https://github.com/languagetool-org/languagetool), the RLA-ES dictionaries, UniMorph, AnCora, Universal Dependencies and Wikipedia. [NOTICE](NOTICE) has the full credits.
