# Where these files come from

They are built from the main Palma repository, https://github.com/DuckTapeKiller/palma, at commit b28f0d8. Do not edit them here.

| File | What it is | Source in the main repository |
| --- | --- | --- |
| `palma_wasm*` | The Spanish checker and the language detector | `crates/palma-core`, `crates/palma-wasm` |
| `palma_modelo*` | What runs the small model of the thorough check; the models themselves are in `modelos/`, and the plugin downloads them when the user asks | `crates/palma-modelo` |
| `palma_ingles*` | The English checker, which contains Harper | `crates/palma-ingles`, `terceros/harper` |
| `palma.dat.gz` | Spanish words and models | `datos/LEEME.md` |
| `languagetool.dat.gz` | Spanish rules from LanguageTool | `datos/languagetool` |
| `languagetool-en.dat.gz` | English rules from LanguageTool | `datos/languagetool-en` |
| `sinonimos.txt.gz` | Spanish synonyms from RLA-ES | `datos/sinonimos` |
| `sinonimos-en.txt.gz` | English synonyms from Open English WordNet and Moby | `datos/sinonimos-en` |
| `reglas.json` | The list of rules shown in the settings | `crates/palma-core` |

The two `.js` files are written by wasm-bindgen. The part that could download the engine has been removed, because the engine is already inside the plugin.
