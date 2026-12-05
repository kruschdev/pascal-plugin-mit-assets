# MIT Asset Provenance Notice (`ASSETS.md`)

> Clean-room MIT drop-in asset replacement pack addressing [pascalorg/editor#1327](https://github.com/pascalorg/editor/issues/1327).
> **License:** MIT (commercial SaaS use, modification, redistribution, and sublicensing explicitly permitted with standard MIT copyright notice).

## Summary

| Asset Group | Count | License | Provenance / Generator | Commercial SaaS Use |
|---|---:|---|---|---|
| `items/*` (3D Models, Thumbnails & Floor Plans) | 155 | **MIT** | Clean-room procedural Three.js CAD builders (`src/cad/`) | Permitted (no attribution beyond MIT notice) |
| `material/*` (PBR Texture Packs: `.ktx2` + `.webp`) | 68 packs | **MIT** | Clean-room procedural tileable noise/Voronoi/Sobel PBR synthesis (`src/materials/`) | Permitted |
| `audios/sfx/*` (UI, Editor, Door & Terrain Audio) | 38 `.mp3` | **MIT** | Clean-room procedural DSP Float32 synthesis encoded via `ffmpeg` (`src/sfx/`) | Permitted |
| `hdri/venice_sunset_1k.hdr` | 1 `.hdr` | **MIT** | Clean-room procedural Preetham-style Radiance RGBE sunset sky dome (`src/hdri/`) | Permitted |

## Real-World SKU & CSI MasterFormat BOM Crosswalk

- **Items matched:** 155/155 (61 linked directly to `@kruschdev/pascal-plugin-catalog` verified SKUs)
- **Materials matched:** 68/68 (13 linked directly to `@kruschdev/pascal-plugin-catalog` surface SKUs)

## Complete Asset Manifest

### 3D Items (`items/<slug>/model.glb`)

| Slug | Category | Dimensions (W×H×D m) | Matched Real SKU | Manufacturer | Est. Price | CSI | License |
|---|---|---|---|---|---:|---|---|
| `1967-chevrolet-camaro-moa24wsf` | outdoor | 4.09×1.22×1.89 | `GM-1967-CAMARO` | Chevrolet | $34500.00 | 10 00 00 | MIT |
| `ac-block` | appliance | 1.06×0.95×1.06 | `CAR-24ACC636` | Carrier | $2290.00 | 23 63 13 | MIT |
| `air-conditioner` | appliance | 0.95×0.32×0.24 | `MIT-MLZ-KY06NA` | Mitsubishi Electric | $1420.00 | 23 81 26 | MIT |
| `air-conditioner-block` | appliance | 0.88×0.72×0.36 | `MIT-MXZ-3C24NA4` | Mitsubishi Electric | $3490.00 | 23 81 26 | MIT |
| `air-conditioning` | appliance | 1.56×0.60×0.41 | `MIT-PEAD-A09AA9` | Mitsubishi Electric | $1680.00 | 23 81 26 | MIT |
| `alarm-keypad` | appliance | 0.18×0.13×0.03 | `HON-6160RF` | Honeywell Home | $138.00 | 28 16 00 | MIT |
| `ball` | outdoor | 0.24×0.24×0.24 | `SPALD-TF-1000` | Spalding | $49.99 | 11 68 00 | MIT |
| `barbell` | furniture | 0.38×0.38×1.72 | `ROG-OHIO-BAR` | Rogue Fitness | $295.00 | 11 66 00 | MIT |
| `barbell-stand` | furniture | 1.34×1.22×1.72 | `ROG-SML-2C` | Rogue Fitness | $545.00 | 11 66 00 | MIT |
| `basket-hoop` | outdoor | 0.58×1.78×0.56 | `GOAL-GS54` | Goalrilla | $1299.00 | 11 68 00 | MIT |
| `bathroom-sink` | bathroom | 1.83×0.97×0.63 | `GB-VAN-36S` | Glacier Bay | $529.00 | 12 35 30 | MIT |
| `bathtub` | bathroom | 2.34×0.79×1.11 | `DLT-400-6032` | Delta | $449.00 | 22 41 19 | MIT |
| `bean-bag` | furniture | 0.95×0.75×0.95 | `LUV-CH-GREY` | Lovesac | $450.00 | 12 51 00 | MIT |
| `bedside-table` | furniture | 0.45×0.48×0.46 | `RNB-NIGHT-22` | Room & Board | $699.00 | 12 58 00 | MIT |
| `books` | furniture | 0.22×0.22×0.18 | `TAS-ARCH-SET` | Taschen | $120.00 | 12 00 00 | MIT |
| `bookshelf` | furniture | 0.93×1.99×0.33 | `IKEA-BILLY-80` | IKEA | $119.00 | 12 51 00 | MIT |
| `bunkbed` | furniture | 1.65×1.55×0.99 | `POT-BARN-BUNK` | Pottery Barn Kids | $1499.00 | 12 58 00 | MIT |
| `bush` | outdoor | 3.00×1.04×1.01 | `NUR-BOX-7G` | Monrovia | $89.00 | 32 93 00 | MIT |
| `cactus` | furniture | 0.34×0.39×0.27 | `NUR-SAG-5G` | Monrovia | $75.00 | 12 40 00 | MIT |
| `car-toy` | furniture | 0.31×0.38×0.60 | `STP2-WGN-RD` | Step2 | $79.99 | 12 00 00 | MIT |
| `ceiling-fan` | appliance | 0.92×0.35×1.04 | `HB-FAN-44IN` | Hampton Bay | $129.00 | 23 34 39 | MIT |
| `ceiling-lamp` | furniture | 0.55×0.86×0.55 | `HB-PND-12IN-36H` | Hampton Bay | $107.00 | 26 51 13 | MIT |
| `ceiling-light` | furniture | 0.42×0.14×0.42 | `CE-54663141` | Commercial Electric | $34.97 | 26 51 13 | MIT |
| `circular-ceiling-light` | furniture | 0.46×0.10×0.46 | `HB-FM12-BN` | Hampton Bay | $44.97 | 26 51 13 | MIT |
| `closet` | furniture | 1.95×2.26×0.60 | `IKEA-PAX-200` | IKEA | $850.00 | 12 35 50 | MIT |
| `coat-rack` | furniture | 0.33×1.76×0.33 | `UM-PILL-CTR` | Umbra | $130.00 | 12 51 00 | MIT |
| `coffee-machine` | appliance | 0.16×0.24×0.23 | `BREV-BES870XL` | Breville | $699.95 | 11 30 13 | MIT |
| `coffee-table` | furniture | 1.72×0.30×1.04 | `RNB-COFFEE-48` | Room & Board | $999.00 | 12 58 00 | MIT |
| `column` | furniture | 0.50×2.50×0.50 | `SST-CCQ44` | Simpson Strong-Tie | $54.00 | 06 05 23 | MIT |
| `computer` | appliance | 0.68×0.48×0.19 | `APL-IMAC-24` | Apple | $1299.00 | 27 41 16 | MIT |
| `couch-medium` | furniture | 1.75×0.82×0.90 | `ART-SVEN-88-BLC` | Article | $1699.00 | 12 51 00 | MIT |
| `couch-small` | furniture | 1.35×0.82×0.86 | `ART-LOUNGE-32` | Article | $799.00 | 12 51 00 | MIT |
| `cutting-board` | kitchen | 0.27×0.07×0.41 | `BOOS-RA03` | John Boos | $125.00 | 12 35 30 | MIT |
| `desk` | furniture | 1.40×0.75×0.70 | `RNB-DESK-54` | Room & Board | $1199.00 | 12 51 00 | MIT |
| `dining-chair` | furniture | 0.47×0.87×0.50 | `RNB-CHAIR-OAK` | Room & Board | $449.00 | 12 58 00 | MIT |
| `dining-table` | furniture | 2.16×0.70×0.95 | `RNB-TABLE-84` | Room & Board | $2199.00 | 12 58 00 | MIT |
| `dining-table-mo9ms5yh` | furniture | 2.00×0.77×0.91 | `RH-AERO-DINING` | Restoration Hardware | $2795.00 | 12 58 00 | MIT |
| `dishwasher-movn72ls` | appliance | 0.79×1.01×0.76 | `BSH-SHP78CM5N` | Bosch | $1349.00 | 11 30 13 | MIT |
| `door` | architectural | 0.92×2.10×0.10 | `WIM-300-ID3280` | Western Integrated / Emtek | $1120.00 | 08 12 16 | MIT |
| `door-bar` | architectural | 0.96×2.12×0.12 | `ED-BARN-Z-3684` | EightDoors | $469.00 | 08 14 33 | MIT |
| `door-with-bar` | architectural | 0.96×2.12×0.12 | `ED-BARN-Z-4284` | EightDoors | $549.00 | 08 14 33 | MIT |
| `doorway-front` | architectural | 1.10×2.20×0.18 | `PAR-DOOR-2A` | Zola / Hoppe Hardware | $4850.00 | 08 14 16 | MIT |
| `double-bed` | furniture | 1.52×0.71×2.00 | `DWR-PARALLELS-Q` | Design Within Reach | $2895.00 | 12 58 00 | MIT |
| `dresser` | furniture | 1.23×0.73×0.61 | `RNB-DRESSER-60` | Room & Board | $2299.00 | 12 58 00 | MIT |
| `drying-rack` | bathroom | 1.79×1.05×0.58 | `BRAB-HANG-DRY` | Brabantia | $89.00 | 11 30 13 | MIT |
| `easel` | furniture | 0.99×2.32×0.55 | `WINS-ME-OAK` | Winsor & Newton | $189.00 | 12 00 00 | MIT |
| `electric-panel` | appliance | 0.40×0.98×0.11 | `SIE-PN3048B1200C` | Siemens | $209.00 | 26 24 16 | MIT |
| `ev-wall-charger` | appliance | 0.29×0.65×0.17 | `AUT-MAXI-40A` | Autel | $469.00 | 26 27 19 | MIT |
| `exercise-bike` | furniture | 0.58×1.24×1.12 | `PEL-BIKE-PL` | Peloton | $1995.00 | 11 66 00 | MIT |
| `exit-sign` | appliance | 0.54×0.27×0.10 | `LIT-EDG-LED` | Lithonia Lighting | $78.00 | 26 52 00 | MIT |
| `fence` | outdoor | 2.00×1.20×0.10 | `BAR-CED-FNC-6X5` | Barrette Outdoor Living | $95.00 | 32 31 29 | MIT |
| `fir-tree` | outdoor | 0.27×3.00×0.23 | `NUR-DFIR-10FT` | Monrovia | $340.00 | 32 93 00 | MIT |
| `fire-alarm` | appliance | 0.14×0.18×0.06 | `SIMP-4903-P` | SimplexGrinnell | $115.00 | 28 31 00 | MIT |
| `fire-detector` | appliance | 0.12×0.19×0.07 | `KID-PE9-ALM` | Kidde | $42.50 | 28 31 00 | MIT |
| `fire-extinguisher` | appliance | 0.20×0.56×0.20 | `AMER-B500T` | Amerex | $74.50 | 10 44 16 | MIT |
| `fireplace-movn1fnn` | furniture | 1.00×0.83×0.18 | `DIM-XHD28G` | Dimplex | $649.00 | 10 30 00 | MIT |
| `flat-screen-tv` | appliance | 1.45×0.86×0.08 | `LG-OLED65G4SUB` | LG Electronics | $2799.00 | 27 41 16 | MIT |
| `floor-lamp` | furniture | 0.70×1.86×0.69 | `FLOS-ARC-1` | Flos | $2495.00 | 26 51 13 | MIT |
| `freezer` | kitchen | 0.76×1.75×0.72 | `GE-FUF14DHRWW` | GE Appliances | $799.00 | 11 30 13 | MIT |
| `fridge` | kitchen | 0.70×1.92×0.72 | `BSH-B36CT80SNS` | Bosch | $3499.00 | 11 30 13 | MIT |
| `fruits` | kitchen | 0.39×0.27×0.39 | `DECO-BOWL-FRT` | Crate & Barrel | $45.00 | 12 40 00 | MIT |
| `frying-pan` | kitchen | 0.36×0.09×0.64 | `ALLCL-D3-12` | All-Clad | $129.95 | 11 30 13 | MIT |
| `glass-door` | architectural | 0.96×2.12×0.10 | `AND-FWG-6080` | Andersen | $1698.00 | 08 32 13 | MIT |
| `guitar` | furniture | 0.40×1.18×0.09 | `FND-STRAT-PRO` | Fender | $1799.00 | 12 00 00 | MIT |
| `hedge` | outdoor | 2.20×1.10×0.65 | `NUR-PRVT-6FT` | Monrovia | $175.00 | 32 93 00 | MIT |
| `herman-miller-aeron-mo8x36k9` | furniture | 0.67×1.06×0.66 | `HM-AERON-SIZEB` | Herman Miller | $1495.00 | 12 51 00 | MIT |
| `high-fence` | outdoor | 2.00×1.85×0.10 | `BAR-CED-FNC-8X6` | Barrette Outdoor Living | $152.00 | 32 31 29 | MIT |
| `hood` | kitchen | 1.21×0.52×0.51 | `BRN-BBN2303SS` | Broan-NuTone | $549.00 | 11 30 13 | MIT |
| `hydrant` | appliance | 0.64×0.88×0.64 | `MUELL-SUPER-5` | Mueller Co. | $2450.00 | 33 11 19 | MIT |
| `ikea-kallax-1x4-moa2y49n` | furniture | 1.09×2.06×0.55 | `IKEA-KAL-1X4` | IKEA | $59.99 | 12 51 00 | MIT |
| `indoor-plant` | furniture | 0.69×1.63×0.83 | `MON-FID-LGLR` | Costa Farms | $115.00 | 12 40 00 | MIT |
| `iron` | appliance | 0.36×0.24×0.21 | `ROW-DW5080` | Rowenta | $79.99 | 11 30 13 | MIT |
| `ironing-board` | furniture | 1.31×0.96×0.48 | `BRAB-IB-CORD` | Brabantia | $145.00 | 11 30 13 | MIT |
| `kettle` | appliance | 0.24×0.25×0.18 | `FELL-STAGG-EKG` | Fellow | $165.00 | 11 30 13 | MIT |
| `kitchen` | kitchen | 2.38×1.03×0.84 | `AW-ISL84-NVY` | American Woodmark | $3180.00 | 12 35 30 | MIT |
| `kitchen-cabinet` | kitchen | 1.65×1.09×0.77 | `AW-P3096-RDG` | American Woodmark | $1245.00 | 12 35 30 | MIT |
| `kitchen-counter` | kitchen | 1.96×0.73×0.63 | `MSI-CALA-WF` | MSI | $115.00 | 12 36 61 | MIT |
| `kitchen-fridge` | furniture | 0.80×0.80×0.80 | `GE-GWE23GYNFS` | GE | $2198.00 | 11 30 13 | MIT |
| `kitchen-shelf` | kitchen | 2.21×0.89×0.52 | `AW-SHLF-48OAK` | American Woodmark | $245.00 | 12 35 30 | MIT |
| `kitchen-utensils` | kitchen | 0.23×0.49×0.21 | `OXO-UTN-15PC` | OXO | $69.99 | 11 30 13 | MIT |
| `laundry-bag` | bathroom | 0.46×0.78×0.48 | `STEELE-188-BGT` | Steele Canvas | $140.00 | 12 00 00 | MIT |
| `livingroom-chair` | furniture | 1.10×0.75×1.07 | `ART-LOUNGE-CHR` | Article | $649.00 | 12 51 00 | MIT |
| `lounge-chair` | furniture | 0.68×1.03×1.26 | `HM-EAMES-LOUNGE` | Herman Miller | $6495.00 | 12 51 00 | MIT |
| `low-fence` | outdoor | 2.00×0.75×0.10 | `BAR-CED-FNC-6X6` | Barrette Outdoor Living | $114.00 | 32 31 29 | MIT |
| `medium-fence` | outdoor | 2.00×1.25×0.10 | `BAR-CED-FNC-8X8` | Barrette Outdoor Living | $203.00 | 32 31 29 | MIT |
| `microwave` | kitchen | 0.52×0.27×0.41 | `PAN-NN-SD975S` | Panasonic | $289.95 | 11 30 13 | MIT |
| `my-leather-couch-modp80ha` | furniture | 2.00×0.67×0.61 | `RH-MAX-SOFA-8FT` | Restoration Hardware | $4295.00 | 12 51 00 | MIT |
| `office-chair` | furniture | 0.66×1.16×0.69 | `STLC-GEST-BLK` | Steelcase | $1390.00 | 12 51 00 | MIT |
| `office-table` | furniture | 1.51×0.76×0.62 | `STLC-MIG-7230` | Steelcase | $1120.00 | 12 51 00 | MIT |
| `outdoor-playhouse` | outdoor | 0.30×0.47×0.72 | `BYD-CED-PLAY` | Backyard Discovery | $599.00 | 11 68 13 | MIT |
| `palm` | outdoor | 0.53×4.50×0.50 | `NUR-PALM-WIND` | Monrovia | $220.00 | 32 93 00 | MIT |
| `parking-spot` | outdoor | 4.95×0.12×2.28 | `SET-STRIPE-BAY` | Seton | $165.00 | 32 17 23 | MIT |
| `patio-umbrella` | outdoor | 0.14×3.60×0.15 | `TUU-BAY-10SQ` | Tuuci | $3450.00 | 10 73 16 | MIT |
| `piano` | furniture | 1.54×1.44×0.69 | `YAM-U1-PE` | Yamaha | $11399.00 | 12 00 00 | MIT |
| `picture` | furniture | 1.47×0.82×0.06 | `DWR-CANV-PRINT` | Design Within Reach | $349.00 | 12 40 00 | MIT |
| `pillar` | outdoor | 0.34×1.26×0.30 | `SST-ABU66Z` | Simpson Strong-Tie | $34.98 | 06 05 23 | MIT |
| `pool-table` | furniture | 2.11×0.98×3.50 | `BRNS-BLCK-8FT` | Brunswick | $3299.00 | 11 66 00 | MIT |
| `power-outlet-moa09g0o` | appliance | 0.09×0.09×0.03 | `LEV-5320-BOX` | Leviton / RACO | $7.48 | 26 27 26 | MIT |
| `recessed-light` | furniture | 0.23×0.06×0.23 | `CE-91461-4IN` | Commercial Electric | $13.97 | 26 51 13 | MIT |
| `rectangular-carpet` | furniture | 2.78×0.04×1.81 | `RUG-WOOL-9X12` | West Elm | $899.00 | 12 48 13 | MIT |
| `rectangular-ceiling-light` | furniture | 1.20×0.09×0.32 | `CE-TRK48-4HD` | Commercial Electric | $94.97 | 26 51 13 | MIT |
| `rectangular-mirror` | furniture | 0.68×1.05×0.04 | `RH-THIN-27X42` | Restoration Hardware | $495.00 | 10 28 13 | MIT |
| `round-carpet` | furniture | 1.99×0.05×1.99 | `RUG-RND-6FT` | West Elm | $449.00 | 12 48 13 | MIT |
| `round-mirror` | furniture | 0.57×0.57×0.05 | `CB-ROUND-24` | Crate & Barrel | $199.00 | 10 28 13 | MIT |
| `scooter` | outdoor | 0.85×0.85×0.45 | `SEG-MAX-G2` | Segway Ninebot | $799.99 | 11 00 00 | MIT |
| `sewing-machine` | appliance | 0.83×0.68×0.32 | `SNG-HD4452` | Singer | $249.99 | 11 30 13 | MIT |
| `shelf` | furniture | 0.74×0.04×0.32 | `CB-FLT-SHELF30` | Crate & Barrel | $89.00 | 12 35 30 | MIT |
| `shower` | bathroom | 0.92×2.05×0.92 | `DRL-UNID-3636` | DreamLine | $1099.00 | 22 41 23 | MIT |
| `shower-angle` | bathroom | 0.83×1.81×0.83 | `DRL-PRSM-3636` | DreamLine | $949.00 | 22 41 23 | MIT |
| `shower-rug` | bathroom | 0.77×0.03×0.48 | `COY-PLSH-BATH` | Coyuchi | $58.00 | 12 48 13 | MIT |
| `shower-square` | bathroom | 0.81×1.80×0.81 | `DLT-SIMP-6036` | Delta | $1349.00 | 22 41 23 | MIT |
| `single-bed` | furniture | 1.08×0.60×2.14 | `DWR-PARALLELS-T` | Design Within Reach | $2195.00 | 12 58 00 | MIT |
| `sink-cabinet` | kitchen | 1.20×0.88×0.62 | `AW-SB36-RDG` | American Woodmark | $675.00 | 12 35 30 | MIT |
| `skate` | outdoor | 0.86×0.11×0.20 | `ELEM-CMPLT-8` | Element | $99.95 | 11 68 00 | MIT |
| `small-indoor-plant` | furniture | 0.40×0.67×0.38 | `MON-SNAKE-PL` | Costa Farms | $34.99 | 12 40 00 | MIT |
| `smoke-detector` | appliance | 0.16×0.05×0.16 | `BRK-7010PC` | BRK Brands / First Alert | $28.98 | 28 31 00 | MIT |
| `sofa` | furniture | 2.06×0.74×1.01 | `ART-SECT-106-BLC` | Article | $2599.00 | 12 51 00 | MIT |
| `sprinkler` | appliance | 0.09×0.04×0.09 | `TYCO-TY325` | Tyco Fire Products | $14.50 | 21 13 13 | MIT |
| `stairs` | architectural | 1.05×2.80×3.20 | `LJS-STAIR-42-13R` | L.J. Smith Stair Systems | $3190.00 | 06 43 13 | MIT |
| `standing-desk-mo8wgz95` | furniture | 1.41×0.85×0.68 | `UPL-V2-5630` | UPLIFT Desk | $899.00 | 12 51 00 | MIT |
| `stereo-speaker` | appliance | 0.23×1.00×0.34 | `SNOS-ARC-ULTRA` | Sonos | $999.00 | 27 41 16 | MIT |
| `stool` | furniture | 0.52×1.16×0.55 | `HAY-AAS32-OAK` | Hay | $325.00 | 12 51 00 | MIT |
| `stove` | kitchen | 0.92×0.85×0.76 | `BSH-HII8057U` | Bosch | $3699.00 | 11 30 13 | MIT |
| `sunbed` | outdoor | 0.86×1.13×1.01 | `GLST-CHAISE-TEAK` | Gloster | $1850.00 | 12 56 00 | MIT |
| `suspended-fireplace` | furniture | 0.92×2.40×0.92 | `CF-ERG-SUSP` | CF + D Fireplace | $7800.00 | 10 30 00 | MIT |
| `table` | furniture | 1.50×0.75×0.85 | `RNB-TAB-6036` | Room & Board | $1399.00 | 12 58 00 | MIT |
| `table-lamp` | furniture | 0.29×0.74×0.67 | `FLOS-GAT-TBL` | Flos | $595.00 | 26 51 13 | MIT |
| `television` | appliance | 1.62×1.07×0.38 | `SAM-QN75QN90D` | Samsung | $2299.00 | 27 41 16 | MIT |
| `tesla` | outdoor | 1.98×1.62×4.76 | `TSLA-MDY-LR` | Tesla | $47990.00 | 10 00 00 | MIT |
| `thermostat` | appliance | 0.10×0.10×0.01 | `NEST-LRN-4G` | Google Nest | $279.99 | 23 09 23 | MIT |
| `threadmill` | furniture | 2.10×1.45×0.90 | `NORD-T95S` | NordicTrack | $1999.00 | 11 66 00 | MIT |
| `toaster` | appliance | 0.28×0.23×0.17 | `SMEG-TSF01CR` | Smeg | $199.95 | 11 30 13 | MIT |
| `toilet` | bathroom | 0.42×0.82×0.72 | `AS-CADET3-EL` | American Standard | $249.00 | 22 41 13 | MIT |
| `toilet-brush` | bathroom | 0.13×0.40×0.13 | `BRAB-MIND-SET` | Brabantia | $34.99 | 10 28 13 | MIT |
| `toilet-paper` | bathroom | 0.26×0.27×0.24 | `KOH-K97898-BL` | Kohler | $59.00 | 10 28 13 | MIT |
| `toy` | furniture | 0.29×0.49×0.34 | `BRIO-RAIL-DLX` | Brio | $229.99 | 12 00 00 | MIT |
| `trash-bin` | furniture | 0.35×0.59×0.42 | `SMPH-CW2024` | simplehuman | $139.99 | 10 28 13 | MIT |
| `tree` | outdoor | 0.79×5.00×0.85 | `NUR-OAK-15GAL` | Monrovia | $280.00 | 32 93 00 | MIT |
| `tub` | bathroom | 1.75×0.62×0.85 | `KOH-STAG-6636` | Kohler | $1895.00 | 22 41 19 | MIT |
| `tv-stand` | furniture | 1.86×0.35×0.32 | `RNB-MEDIA-70` | Room & Board | $1799.00 | 12 51 00 | MIT |
| `urinal` | bathroom | 0.40×0.65×0.35 | `KOH-STEWARD-WL` | Kohler | $589.00 | 22 41 13 | MIT |
| `wall-art-06` | furniture | 0.90×1.15×0.04 | `CB-CANVAS-MOD` | Crate & Barrel | $299.00 | 12 40 00 | MIT |
| `wall-sink` | bathroom | 0.62×0.34×0.46 | `KOH-K6299-0` | Kohler | $1245.00 | 22 41 13 | MIT |
| `washing-machine` | bathroom | 0.60×0.86×0.53 | `LG-WM4000HBA` | LG | $898.00 | 11 30 13 | MIT |
| `window-double` | architectural | 1.50×1.35×0.14 | `AND-400-AW4824` | Andersen | $569.00 | 08 52 13 | MIT |
| `window-large` | architectural | 2.20×1.55×0.14 | `AND-400-BAY30-6048` | Andersen | $2290.00 | 08 52 13 | MIT |
| `window-rectangle` | architectural | 1.40×1.10×0.14 | `AND-400-AW3624` | Andersen | $489.00 | 08 52 13 | MIT |
| `window-round` | architectural | 0.90×0.90×0.14 | `AND-400-CIRC-36` | Andersen | $795.00 | 08 52 13 | MIT |
| `window-simple` | architectural | 0.95×1.25×0.14 | `PAR-QDT-12A` | Zola / Gutmann Quadrat | $1490.00 | 08 52 13 | MIT |
| `window-small` | architectural | 0.65×0.75×0.14 | `AND-400-AW2820` | Andersen | $419.00 | 08 52 13 | MIT |
| `window-small-2` | architectural | 0.65×0.95×0.14 | `PAR-QDT-11A` | Zola / Gutmann Quadrat | $2380.00 | 08 52 13 | MIT |
| `window-square` | architectural | 1.00×1.00×0.14 | `PAR-QDT-10AB` | Zola / Gutmann Quadrat | $3120.00 | 08 52 13 | MIT |
| `window1-black-open-1731` | architectural | 1.20×1.40×0.24 | `PAR-QDT-13AC` | Zola / Gutmann Quadrat | $5690.00 | 08 52 13 | MIT |
| `wine-bottle` | kitchen | 0.38×0.35×0.17 | `CEL-RSRV-CS` | Silver Oak | $145.00 | 12 00 00 | MIT |
| `wooden-kitchen-bar-moa2hhh4` | kitchen | 2.50×1.06×0.96 | `MSI-GRAN-3CM` | MSI | $58.00 | 12 36 40 | MIT |

### PBR Material Packs (`material/<category>/<pack>/`)

| Pack ID | Pattern | Preview | Matched Real SKU | Manufacturer | Est. Price | CSI | License |
|---|---|---|---|---|---:|---|---|
| `concrete/concrete_plate` | concrete-plate | `#ababab` | `QUIK-CONC-SLAB` | Quikrete | $4.75/sqft | 03 30 00 | MIT |
| `concrete/concrete_polished` | concrete-polished | `#6d6b69` | `SCOF-CONC-POL` | Scofield | $7.50/sqft | 03 35 43 | MIT |
| `concrete/concrete_raw` | concrete-raw | `#a5a5a5` | `QUIK-READY-5000` | Quikrete | $3.80/sqft | 03 30 00 | MIT |
| `concrete/plaster_painted` | plaster | `#c8c5bd` | `USG-PLAST-FIN` | USG | $4.20/sqft | 09 24 00 | MIT |
| `concrete/prepared_drywall` | drywall | `#b1b1b1` | `USG-DW-12` | USG | $15.50/sheet | 09 29 00 | MIT |
| `concrete/white_stucco` | stucco | `#cccccc` | `DRY-STUC-PRM` | Dryvit | $6.80/sqft | 09 24 23 | MIT |
| `fabric/blue_cotton` | cotton | `#528bc1` | `KRAV-COT-BLU` | Kravet | $3.25/sqft | 09 72 00 | MIT |
| `fabric/linen_hikari_fabric` | linen | `#aaa49f` | `MAHA-LIN-HIK` | Maharam | $5.50/sqft | 09 72 00 | MIT |
| `fabric/red_velvet` | velvet | `#781113` | `SCHUM-VEL-RED` | Schumacher | $6.75/sqft | 09 72 00 | MIT |
| `fabric/suede` | suede | `#c8be98` | `ULTR-SUEDE-GOLD` | Ultrasuede | $4.85/sqft | 09 72 00 | MIT |
| `fabric/white_wool` | wool | `#d2d2d2` | `KVAD-HALL-WHT` | Kvadrat | $7.20/sqft | 09 72 00 | MIT |
| `fabric/wool_boucle` | boucle | `#776d60` | `MAHA-BOUC-WARM` | Maharam | $6.90/sqft | 09 72 00 | MIT |
| `flooring/brick_wall_aged` | brick | `#be9877` | `ACM-BRICK-RED` | Acme Brick | $0.95/pc | 04 21 13 | MIT |
| `flooring/brick_wall_rustic` | brick | `#9b6f57` | `BOR-BRK-RUST` | Boral | $1.15/pc | 04 21 13 | MIT |
| `flooring/brick_wall_weathered` | brick | `#86513c` | `GEN-BRK-WTHRD` | General Shale | $7.45/sqft | 04 21 13 | MIT |
| `flooring/ceramic_mosaic` | mosaic-tile | `#b9b6ae` | `DAL-MOS-HEX1` | Daltile | $5.65/sqft | 09 30 13 | MIT |
| `flooring/dark_ceramic_grunge` | ceramic-tile | `#535351` | `FLOR-DRK-GRUN` | Florim | $6.80/sqft | 09 30 13 | MIT |
| `flooring/garage_panel` | garage-panel | `#d7dad7` | `AMR-HER3000-1607` | Amarr | $1898.00/ea | 08 36 13 | MIT |
| `flooring/green_glass_quartzite` | marble-stone | `#5d6957` | `MSI-QZ-EMER` | MSI | $89.00/sqft | 12 36 61 | MIT |
| `flooring/green_labradorite` | marble-stone | `#313828` | `COS-LAB-GRN` | Cosentino | $98.00/sqft | 12 36 40 | MIT |
| `flooring/ground_earth` | earth | `#716c62` | `SCOF-STAMP-EARTH` | Scofield | $3.20/sqft | 32 14 00 | MIT |
| `flooring/light_ceramic_grunge` | ceramic-tile | `#9c9b95` | `FLOR-LGT-GRUN` | Florim | $6.40/sqft | 09 30 13 | MIT |
| `flooring/pool_tiles` | pool-tile | `#79b4ce` | `DAL-POOL-BLU` | Daltile | $14.50/sqft | 09 30 13 | MIT |
| `flooring/statuaretto` | marble-stone | `#bcbec2` | `MSI-STU-MRBL` | MSI | $18.50/sqft | 09 30 33 | MIT |
| `flooring/stone_wall` | stone-wall | `#b2845c` | `CS-ASHLAR-600` | Cultured Stone | $11.80/sqft | 04 73 00 | MIT |
| `flooring/terrazzo` | terrazzo | `#939e9f` | `TER-EPOX-CAST` | Fritztile | $12.75/sqft | 09 66 13 | MIT |
| `flooring/tile_mosaic` | mosaic-tile | `#d1ccbe` | `DAL-MOS-BGE` | Daltile | $5.25/sqft | 09 30 13 | MIT |
| `flooring/tile_pattern` | ceramic-tile | `#999287` | `MER-ENCAUST-PAT` | Merola Tile | $8.20/sqft | 09 30 13 | MIT |
| `flooring/tile_quarry` | terracotta-tile | `#484946` | `DAL-QUARRY-6X6` | Daltile | $4.10/sqft | 09 30 13 | MIT |
| `flooring/tile_stone` | ceramic-tile | `#d1d0c9` | `CS-LEDGE-600` | Cultured Stone | $10.50/sqft | 04 73 00 | MIT |
| `flooring/tile_terracotta` | terracotta-tile | `#6e6b65` | `DAL-SALT-12` | Daltile | $6.25/sqft | 09 30 13 | MIT |
| `flooring/tiles_checker` | checker-tile | `#bab4b0` | `DAL-CHK-12` | Daltile | $4.95/sqft | 09 30 13 | MIT |
| `flooring/tiles_grid` | ceramic-tile | `#828282` | `DAL-GRD-44` | Daltile | $3.85/sqft | 09 30 13 | MIT |
| `flooring/wooden_ceramic_2` | wood-plank | `#786250` | `DAL-WD-FOREST` | Daltile | $4.65/sqft | 09 30 13 | MIT |
| `flooring/wooden_ceramic_3` | wood-plank | `#977459` | `DAL-WD-CHEST` | Daltile | $5.15/sqft | 09 30 13 | MIT |
| `flooring/woodparquet` | wood-parquet | `#bea27e` | `BRU-HERR-OAK` | Bruce | $148.00/box | 09 64 29 | MIT |
| `leather/black_leather` | leather | `#2b2b2b` | `MOOR-BLK-LTHR` | Moore & Giles | $9.50/sqft | 09 72 00 | MIT |
| `leather/calf_leather` | leather | `#78411a` | `MOOR-CLF-COG` | Moore & Giles | $11.20/sqft | 09 72 00 | MIT |
| `metal/copper_metal` | copper | `#cb845d` | `AUR-COP-16OZ` | Aurubis | $18.90/sqft | 07 41 13 | MIT |
| `metal/polished_metal` | polished-metal | `#f2f4f3` | `ALCO-POL-ALUM` | Alcoa | $12.50/sqft | 05 50 00 | MIT |
| `metal/stainless_steel_brushed` | brushed-metal | `#636363` | `OUTO-SS-304B` | Outokumpu | $15.80/sqft | 05 50 00 | MIT |
| `roofing/roof_shingles_classic` | roof-shingles | `#9e5b46` | `CT-LMPRO-MOIRE` | CertainTeed | $45.00/bundle | 07 31 00 | MIT |
| `roofing/roof_shingles_grey` | roof-shingles | `#505050` | `OC-DUR-SLATE` | Owens Corning | $43.50/bundle | 07 31 00 | MIT |
| `roofing/roof_shingles_weathered` | roof-shingles | `#a15e49` | `GAF-TIMB-WTHRD` | GAF | $42.50/bundle | 07 31 00 | MIT |
| `roofing/roof_tiles_clay` | roof-tiles | `#765241` | `BOR-CLAY-MISSION` | Boral | $520.00/square | 07 32 13 | MIT |
| `roofing/roof_tiles_terracotta` | roof-tiles | `#494b4d` | `BOR-CLAY-BARC` | Boral | $540.00/square | 07 31 00 | MIT |
| `siding/batten` | board-batten | `#efe3cc` | `JH-BNB-4X8` | James Hardie | $62.00/sheet | 07 46 46 | MIT |
| `siding/lap` | lap-siding | `#e9e9e9` | `JH-LAP-825` | James Hardie | $14.85/pc | 07 46 46 | MIT |
| `wood/finewood_27` | wood-fine | `#a7753f` | `COL-WAL-PLY` | Columbia Forest Products | $125.00/sheet | 06 42 00 | MIT |
| `wood/floor_plank_1` | wood-plank | `#bf8552` | `BRU-MAPLE-225` | Bruce | $118.00/box | 09 64 00 | MIT |
| `wood/hungarian_parquet_10` | wood-chevron | `#a87d50` | `BAU-CHEV-OAK` | Bauwerk Parquet | $12.50/sqft | 09 64 29 | MIT |
| `wood/hungarian_parquet_2` | wood-chevron | `#673021` | `BAU-CHEV-SMK` | Bauwerk Parquet | $13.80/sqft | 09 64 29 | MIT |
| `wood/square_parquet_21` | wood-square-parquet | `#3f220f` | `BRU-PARQ-DKOAK` | Bruce | $8.75/sqft | 09 64 29 | MIT |
| `wood/square_wood_parquet_23` | wood-square-parquet | `#7e4108` | `BRU-PARQ-HON` | Bruce | $8.20/sqft | 09 64 29 | MIT |
| `wood/wood_fine` | wood-fine | `#ba9a80` | `COL-OAK-PLY` | Columbia Forest Products | $98.50/sheet | 06 42 00 | MIT |
| `wood/wood_fine_11` | wood-fine | `#f59d52` | `COL-CHRY-PLY` | Columbia Forest Products | $115.00/sheet | 06 42 00 | MIT |
| `wood/wood_fine_13` | wood-fine | `#e5a76f` | `COL-TEAK-VEN` | Columbia Forest Products | $148.00/sheet | 06 42 00 | MIT |
| `wood/wood_fine_2` | wood-fine | `#dcb791` | `COL-BCH-PLY` | Columbia Forest Products | $89.00/sheet | 06 42 00 | MIT |
| `wood/wood_fine_22` | wood-fine | `#bfa67e` | `COL-ASH-PLY` | Columbia Forest Products | $102.00/sheet | 06 42 00 | MIT |
| `wood/wood_fine_24` | wood-fine | `#a43c28` | `COL-MAH-PLY` | Columbia Forest Products | $135.00/sheet | 06 42 00 | MIT |
| `wood/wood_parquet_14` | wood-parquet | `#e3d4c2` | `KARS-PARQ-ASH` | Kahrs | $8.95/sqft | 09 64 29 | MIT |
| `wood/wooden_parquet_11` | wood-parquet | `#59392d` | `KARS-PARQ-WAL` | Kahrs | $11.40/sqft | 09 64 29 | MIT |
| `wood/woodparquet_121` | wood-parquet | `#8f7247` | `BRU-OAK-325` | Bruce | $110.00/box | 09 64 29 | MIT |
| `wood/woodparquet_56` | wood-parquet | `#ba8b5d` | `KARS-PARQ-NAT` | Kahrs | $9.20/sqft | 09 64 29 | MIT |
| `wood/woodparquet_65` | wood-parquet | `#9f7841` | `BAU-PRQ-MED` | Bauwerk Parquet | $9.80/sqft | 09 64 29 | MIT |
| `wood/woodparquet_99` | wood-parquet | `#b69573` | `KARS-PARQ-GLD` | Kahrs | $8.60/sqft | 09 64 29 | MIT |
| `wood/woodplank_19` | wood-plank | `#8f7b5f` | `BRU-OAK-500` | Bruce | $85.00/box | 09 64 29 | MIT |
| `wood/woodplank_48` | wood-plank | `#89664d` | `MAND-PLK-WAL` | Mannington Commercial | $8.45/sqft | 09 64 00 | MIT |

### Audio SFX (`audios/sfx/`)

- `/audios/sfx/door_close.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/door_open.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/door_swing.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/garage_door.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/grid_snap.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/grid_snap_0.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/grid_snap_1.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/grid_snap_2.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/item_delete.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/item_pick.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/item_place.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/item_rotate.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/menu_click.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/menu_hover.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/paint_apply.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/resize_0.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/resize_1.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/resize_2.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/shutters_close.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/shutters_open.mp3` (architectural) — MIT procedural DSP
- `/audios/sfx/snapshot_capture.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/structure_build.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/structure_build_end.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/structure_build_start.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/structure_delete.mp3` (editor) — MIT procedural DSP
- `/audios/sfx/success.mp3` (status) — MIT procedural DSP
- `/audios/sfx/switch_off.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/switch_on.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/terrain_flatten.mp3` (terrain, seamless loop) — MIT procedural DSP
- `/audios/sfx/terrain_lower.mp3` (terrain, seamless loop) — MIT procedural DSP
- `/audios/sfx/terrain_raise.mp3` (terrain, seamless loop) — MIT procedural DSP
- `/audios/sfx/terrain_smooth.mp3` (terrain, seamless loop) — MIT procedural DSP
- `/audios/sfx/turn_done.mp3` (status) — MIT procedural DSP
- `/audios/sfx/turn_failed.mp3` (status) — MIT procedural DSP
- `/audios/sfx/turn_needs_input.mp3` (status) — MIT procedural DSP
- `/audios/sfx/viewer_deselect.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/viewer_hover.mp3` (ui) — MIT procedural DSP
- `/audios/sfx/viewer_select.mp3` (ui) — MIT procedural DSP

### Environment HDRI (`hdri/`)

- `/hdri/venice_sunset_1k.hdr` (1024×512 Radiance RGBE) — MIT procedural sunset sky dome
