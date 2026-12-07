# Credits and licences

Every third-party asset in the Across the Table Lens, with its source, author and licence. Authors for the MakeHuman assets come from the pack metadata files that MPFB installed (`mpfb/data/packs/*.json`). Poly Haven authors come from the Poly Haven API (`api.polyhaven.com/info/<asset>`), checked on 2026-12-07.

## People: MakeHuman parts through MPFB (CC0)

Built by [`tools/humans/build_speaker.py`](../tools/humans/build_speaker.py) in headless Blender 5.2 with the MPFB extension. The per-speaker choices are in [`tools/humans/speakers/maya.json`](../tools/humans/speakers/maya.json) and [`leo.json`](../tools/humans/speakers/leo.json). Maya and Leo are original archetypes built from these parts. They are not modelled on any real person.

| Asset | Used for | Pack | Author | Licence | Source |
|---|---|---|---|---|---|
| MakeHuman base body and macro targets | Both | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Game-engine skeleton (MPFB built-in rig) | Both | MPFB extension data | MakeHuman team | Bundled with MPFB (licence not checked separately) | https://github.com/makehumancommunity/mpfb2 |
| Skin `young_asian_female` | Maya | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Skin `young_african_male` | Leo | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Hair `ponytail01` | Maya | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Hair `short02` | Leo | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Eyebrows `eyebrow010`, `eyebrow004`; eyelashes `eyelashes01`; teeth `teeth_base`; eyes `high-poly` (materials `brown`, `brownlight`) | Both | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| Shoes `shoes02` (Maya), `shoes01` (Leo) | Both | MakeHuman system assets | makehuman_system | CC0 | http://www.makehumancommunity.org |
| `toigo_fisherman_sweater` | Maya | Shirts 01 | MargaretToigo | CC0 | http://www.makehumancommunity.org/node/1187 |
| `toigo_wool_pants` | Maya | Pants 01 | MargaretToigo | CC0 | http://www.makehumancommunity.org/node/1194 |
| `namuhekam_male_polo_shirt` | Leo | Shirts 01 | namuhekam | CC0 | http://www.makehumancommunity.org/node/2909 |
| `cortu_cargo_pants` | Leo | Pants 01 | Cortu | CC0 | http://www.makehumancommunity.org/node/2798 |

Each garment keeps its own CC0 diffuse texture (tinted by multiplying) and, where the pack ships one, its normal map: `shirt-knit-NORM.png` (fisherman sweater), `Polo_Normal_OpenGL.png` (polo), `cargo_pants_norm.png` (cargo pants), `shoes01_normal.png` (system shoes). These come from the same CC0 packs and authors listed above. `tools/humans/build_speaker.py` wires them into the exported glTF.
| Visemes (15 Meta-style mouth shapes, `viseme_sil` … `viseme_U`) | Lip sync | Visemes 02 | Mika Suominen | CC0 | MakeHuman community asset packs |
| Face units (`eyeBlinkLeft`, `eyeBlinkRight`, `mouthSmileLeft`, `mouthSmileRight`, `browInnerUp`) | Blinks and expression | Faceunits 01 | Mika Suominen | CC0 | MakeHuman community asset packs |

Skins 01 and Skins 02 were installed as packs (their skins are by community authors such as blindsaypatten and jartur69, all CC0), but the two skins we used come from the system assets. Clothing tints were changed by our script.

## Motion (CC0)

| Asset | Used for | Author | Licence | Source |
|---|---|---|---|---|
| Universal Animation Library (Standard), `UAL1_Standard.glb`: `Sitting_Idle_Loop`, `Sitting_Talking_Loop` | Sit and Talk clips, retargeted by our script. Our Point clip is `Sitting_Talking_Loop` with one arm aimed by code. | Quaternius | CC0 1.0 (`License.txt` in the download) | https://quaternius.itch.io/universal-animation-library |

## Café props: Poly Haven (CC0)

Built into `CafeTable.glb` and `CafeChair.glb` by [`tools/cafe/build_cafe.py`](../tools/cafe/build_cafe.py) from the 1k glTF downloads. Our script decimated them, set materials and brightened dark albedo for the additive display.

| Asset | Used for | Authors (Poly Haven credits) | Licence | Source |
|---|---|---|---|---|
| Round Wooden Table 02 | The café table | Ulan Cabanilla | CC0 | https://polyhaven.com/a/round_wooden_table_02 |
| Gallinera Chair | All four chairs | Ulan Cabanilla | CC0 | https://polyhaven.com/a/gallinera_chair |
| Tea Set 01 (two small cups, two saucers, one large plate) | Table setting | Rico Cilliers (modelling), James Ray Cock (texturing), Jurita Burger (graphic design) | CC0 | https://polyhaven.com/a/tea_set_01 |
| Croissant | On the plate | Dario Barresi (scanning), Greg Zaal (processing) | CC0 | https://polyhaven.com/a/croissant |

## Font (OFL)

| Asset | Author | Licence | Source |
|---|---|---|---|
| Atkinson Hyperlegible (`Assets/Fonts/Atkinson Hyperlegible.ttf`) | Braille Institute of America | SIL Open Font License 1.1 | https://www.brailleinstitute.org/freefont/ |

## Voices (synthetic)

All 28 spoken clips (`Assets/Audio/Voices/*.mp3`) were generated with **Azure AI Foundry gpt-4o-mini-tts**, voices `ash` (Leo), `coral` (Maya) and `sage` (audio guide), by [`tools/voice/make_voices.py`](../tools/voice/make_voices.py). The script text is ours. The Lens labels them "synthetic voices".

## Sound effects (generated)

All sounds in `Assets/GeneratedSFX/` (cue chime, sonar ping, UI click, hover and toggles, recap whooshes, arrival, finale, café bed) were generated in code with the **CLAD `build-sfx`** engine (ls-clad 1.1.0) by [`Across the Table/tempAssetGen/gen_sfx_cafe.js`](../Across%20the%20Table/tempAssetGen/gen_sfx_cafe.js). No recorded samples.

## Snap packages

UI Kit (buttons, System 3 theme) and LEAF (test scenarios) are Snap packages that come with Lens Studio 5.25.

## Technique credit

The MakeHuman/MPFB build and Quaternius retarget approach follows a technique from Saurabh Gupta's earlier Meta VR work. The scripts here were written fresh for this project, and no code was copied.

## Demo film (devpost/video/final.mp4)

- **Opening images:** two photoreal stills of a hard-of-hearing girl at a family dinner, generated with FLUX.2-pro on Azure AI Foundry (`devpost/video/opening/`). They are AI images, not photographs of real people, and are disclosed in upload.md.
- **Card typefaces:** Unbounded, Archivo and IBM Plex Mono (SIL Open Font License), from the Skills Atlas "lumen" exhibit, whose craft the card design follows.
- **Voices:** ElevenLabs ("Brian" and "Jessica"; eleven_v3 and eleven_multilingual_v2).
- **Music:** a procedurally synthesized bed (`devpost/video/bed.py`).
- **Statistics:** WHO fact sheets "Deafness and hearing loss" and "Blindness and vision impairment".
