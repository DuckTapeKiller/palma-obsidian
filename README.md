<div align="center">

<img src="imagenes/palma.svg" width="104" height="104" alt="Palma's logo, a palm tree">

# Palma for Obsidian

**Checks your Spanish and English as you write, without sending your notes anywhere.**

</div>

<br>

<p align="center">
<a href="https://github.com/DuckTapeKiller/palma/blob/main/imagenes/palma.mp4"><img src="imagenes/video.png" width="800" alt="Watch the video about Palma: 45 seconds, with sound"></a>
<br>
<a href="https://github.com/DuckTapeKiller/palma/blob/main/imagenes/palma.mp4">Watch the video</a> (45 seconds, with sound)
</p>

## What it does

Palma underlines mistakes in your notes. Click one and a small card explains it and offers the correction. The card takes its colours and fonts from your theme.

<img src="imagenes/obsidian.png" alt="Palma's card in four Obsidian themes: the default one, Brutalist, Aubade and Blade Runner">

Palma works out the language of each sentence by itself, so a note can mix Spanish and English. Each card is written in the language of the sentence it corrects.

| You write | Palma suggests |
| --- | --- |
| Ayer hable con tu hermano. | Ayer **hablé** con tu hermano. |
| Haber si vienes mañana. | **A ver** si vienes mañana. |
| Hubieron muchas personas en la fiesta. | **Hubo** muchas personas en la fiesta. |
| Depende en el tiempo que haga. | Depende **del** tiempo que haga. |
| I would of called you yesterday. | I would **have** called you yesterday. |
| She have a apple in the kitchen. | She **has an** apple in the kitchen. |

In the settings you can choose:

- Your Spanish (Spain, Mexico, the River Plate or the rest of Latin America) and your English (British, American, Canadian, Australian or Indian).
- «Angled» or “curly” quotation marks in Spanish. The card of any of them can also change all those in the note at once.
- Spanish or English for the menus.
- **Desktop only**, if you would rather leave your phone or tablet to its own spelling checker.
- Which rules you want. Spanish rules can be turned off one by one and English rules by group; the card turns off any single rule.

<picture>
<source media="(prefers-color-scheme: dark)" srcset="imagenes/obsidian-settings-dark.png">
<img width="740" src="imagenes/obsidian-settings-light.png" alt="Palma's settings in Obsidian: the language of its menus, desktop only, the languages it checks, the variety of Spanish and the quotation marks">
</picture>

## Synonyms

<img src="imagenes/synonyms.png" alt="The synonyms of the Spanish word canción and of the English word walked, grouped by meaning">

Right-click a word and choose **Synonyms**, or use the command of the same name, which is the way to do it on a phone. Palma lists them by meaning, already in the form the sentence needs: for «son muy rápidas» it offers «veloces», and for «la casa blanca», «el domicilio blanco». In English, “walked” gives “strolled” and “a house” gives “an abode”. The card of a mistake has the same button when the corrected word has synonyms.

Both lists work offline. The Spanish one is the one LibreOffice uses, cleaned up, with about 21,000 words. The English one joins Open English WordNet, which separates the meanings, and the Moby Thesaurus, with entries for about 41,000 words.

Synonyms, **Desktop only** and changing all the quotation marks at once arrive with version 1.0.2.

## What it is less sure of

A dashed underline marks something that may be right as it stands. Its card says **possible**, and you decide.

To find more of these, Palma can use two small language models, one for Spanish and one for English, that read each whole sentence. They find mistakes the rules cannot see: a wrong preposition, a missing word, an agreement between words that are far apart. Palma reads the note when you stop typing, so in a long one these underlines take a little longer to appear.

The models are not part of the plugin, because they would make it about 180 MB. You decide whether to download them:

- Palma offers the model for a language once, the first time it finds text in that language. Nothing is downloaded until you press **Download**. After that, you can do it in **Settings → Palma**.
- Each model is one file of about 66 MB and is downloaded once, from [the `modelos` folder of this repository](modelos). Palma checks that the file is exactly the one it expects.
- They are kept in Obsidian's own storage on that device, outside your vault, so they do not sync and each device downloads its own.
- They run on your device. Your notes are never sent.
- **Settings → Palma** also lets you remove them, or load the files yourself if a device has no connection.

Without the models everything else works the same.

## Commands

There are four: go to the next correction, show the synonyms of a word, check or ignore the current note, and turn Palma on or off. You can give each one a shortcut in **Settings → Hotkeys**. Ignoring a note adds `palma: false` to its properties.

## Privacy

All the checking happens on your device, and it works offline. Palma has no accounts and collects nothing.

Palma uses the network for one thing only: downloading the two small models from `raw.githubusercontent.com` when you press the button. GitHub sees that download as it would any other, with your IP address. The request carries nothing from your notes or your vault.

Your settings, the words you add and the corrections you ignore are saved in the plugin's own folder in your vault.

The settings page has two links, to the source code and to [Ko-fi](https://ko-fi.com/ducktapekiller), where you can support Palma if you want to. Nothing in the plugin depends on it.

## Install

You need Obsidian 1.14 or later.

In Obsidian, open **Settings → Community plugins → Browse**, search for **Palma**, install it and turn it on. You can also start from [its page in the directory](https://community.obsidian.md/plugins/palma).

To install it by hand:

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](../../releases/latest).
2. Put them in a folder called `palma` inside `<your vault>/.obsidian/plugins`.
3. Turn Palma on in **Settings → Community plugins**.

Palma has been tested in Obsidian on a Mac, and there with the screen of an iPhone simulated. It works on phones and tablets, but it has not been tried on a real one yet.

## Limits

- In a test of 1,000 Spanish sentences kept apart from the ones used to write its rules, Palma gets 748 right without the model. What it misses most are wrong prepositions, adjectives far from their noun and pronouns. The model finds some of those.
- What it marks as possible is often right as it stands. Read the sentence before you accept.
- It does not judge style, tone or facts.
- The plugin is one file of about 20 MB, because it carries its dictionaries. The Standard plan of Obsidian Sync leaves out files over 5 MB, so on that plan you have to install Palma on each device.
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

Palma's code is published under the [Apache 2.0](LICENSE) licence. The Spanish words and models (`palma.dat`) are under CC BY-SA 4.0, and the LanguageTool rules and dictionaries under [LGPL 2.1 or later](licencias/LICENSE-LanguageTool.txt), the same licence as the Spanish synonyms, which come from RLA-ES. The English synonyms come from [Open English WordNet](https://en-word.net), under CC BY 4.0 and the [WordNet licence](licencias/LICENSE-WordNet.md), and from the Moby Thesaurus by Grady Ward, in the public domain.

The two small models are derived from other people's work and carry their own terms:

- **Spanish**: a cut-down [BETO](https://github.com/dccuchile/beto), by the University of Chile (CC BY 4.0), trained again on sentences from Tatoeba. It is published under CC BY 4.0. BETO's authors warn that they "are not sure that all the datasets used to train BETO have licenses compatible with CC BY 4.0 (specially for commercial use)". If you plan to use it commercially, check the original texts first.
- **English**: [DistilBERT](https://huggingface.co/distilbert/distilbert-base-cased), by Hugging Face (Apache 2.0), trained again on UK Hansard, openly licensed news, Wikipedia and Tatoeba. It is published under CC BY-SA 4.0.

Palma grew out of [Harper](https://github.com/Automattic/harper), by Automattic, which still does part of the English checking and organised its Obsidian plugin in a way this one learnt from. It also relies on [LanguageTool](https://github.com/languagetool-org/languagetool), the RLA-ES dictionaries and thesaurus, UniMorph, AnCora, Universal Dependencies, Wikipedia and Tatoeba. [NOTICE](NOTICE) has the full credits.
