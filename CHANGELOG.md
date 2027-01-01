# Changelog

Every notable change to OpenSpindle, newest first. The project follows
[semantic versioning](https://semver.org/) and
[Conventional Commits](https://www.conventionalcommits.org/).

## [0.39.0] — 2027-01-01

### Features

- *(job)* Un serveur de surveillance reçoit la caméra pendant un travail et ses alertes s'affichent (#212)

## [0.38.0] — 2027-01-01

### Features

- *(machine)* La machine s'ouvre en volet, l'historique se consulte et les découpes se placent plus facilement (#209)

## [0.37.2] — 2027-01-01

### Fixes

- *(tools)* La fraise SpeTool de 6 mm ne descend plus dix fois trop vite (#211)

## [0.37.1] — 2027-01-01

### Fixes

- *(ui)* La carte des hauteurs écrit ses nombres dans la langue de l'app (#206)

## [0.37.0] — 2027-01-01

### Features

- *(prepare)* Un projet neuf commence par une photo et les brides se tournent à la souris (#208)


### Fixes

- *(measure)* La mesure et l'usinage annoncent ce qui s'est vraiment passé (#207)

## [0.36.0] — 2027-01-01

### Features

- *(camera)* Les pièces et les vis lues sur la photo se corrigent à la souris (#205)

## [0.35.1] — 2027-01-01

### Fixes

- *(ui)* La barre de vue 3D se trouve à droite (#204)

## [0.35.0] — 2027-01-01

### Features

- *(prepare)* Un fichier 3D importé se pose sur la plaque et s'usine (#203)

## [0.34.0] — 2026-12-30

### Features

- *(device)* La machine s'allume, s'éteint et redémarre par sa prise connectée (#197)

## [0.33.1] — 2026-12-30

### Fixes

- *(prepare)* Un trou du plateau que la photo ne montre pas est proposé comme vis (#196)

## [0.33.0] — 2026-12-30

### Features

- *(prepare)* La photo du plateau propose les vis et signale les découpes douteuses (#195)

## [0.32.1] — 2026-12-29

### Fixes

- *(job)* Mesurer et Usiner affichent un temps restant stable et des messages justes (#194)

## [0.32.0] — 2026-12-29

### Features

- *(prepare)* Ajouter une vis ou une bride en cliquant un trou du plateau (#190)


### Fixes

- *(prepare)* L'écran Préparer montre tous ses outils et des indications justes, dans la langue de l'app (#193)

## [0.31.0] — 2026-12-29

### Features

- *(prepare)* Faire glisser une bride à la souris le long de sa vis (#188)

## [0.30.0] — 2026-12-29

### Features

- *(cutting)* Poser, régler et vérifier une découpe ronde ou rectangulaire (#178)

## [0.29.0] — 2026-12-29

### Features

- *(prepare)* Calculer les trous libres et garder chaque bride sur sa vis (#175)
- *(prepare)* Tirer à la souris les coins d'une découpe (#176)
- *(measure)* Contrôle rapide à la réouverture d'un projet et reprise d'une mesure (#179)
- *(job)* Vérifier avant de lancer, puis suivre l'usinage (#177)


### Fixes

- *(shell)* Les boutons du bas d'une longue fenêtre répondent de nouveau à la souris (#181)

## [0.28.0] — 2026-12-29

### Features

- *(stock)* Calculer une découpe tirée par ses poignées, et accepter celle qui touche le bord (#171)
- *(prepare)* Placer une plaque à la souris contre une vis, puis la verrouiller (#170)
- *(measure)* La mesure du plateau affiche son étape, ses points et son heure de fin (#172)
- *(job)* La caméra passe en grand pendant la mesure du plateau (#173)

## [0.27.0] — 2026-12-29

### Features

- *(cutting)* Passage à blanc au-dessus du tour et contrôle des plaques voisines (#159) (#167)

## [0.26.0] — 2026-12-29

### Features

- *(history)* Voir les étapes du travail, y revenir et en tirer une variante (#165)
- *(shell)* La machine et son état sont à droite, le G-code et la console s'ouvrent à la demande (#166)

## [0.25.0] — 2026-12-29

### Features

- *(probing)* Un contrôle rapide touche un coin par pièce et dit lesquelles ont bougé (#139)
- *(job)* Le temps restant et l'heure de fin se calculent (#140)
- *(measure)* La mesure montre les hauteurs du dessus et si la plaque est bancale (#158)

## [0.24.0] — 2026-12-29

### Features

- *(viewer)* Un seul plateau dans toutes les vues (#149)
- *(bed-photo)* Choisir la matière et confirmer la taille du commerce après la photo (#154)
- *(cutting)* Une découpe se range dans le projet et suit la plaque mesurée (#157)

## [0.23.0] — 2026-12-29

### Features

- *(project)* Un projet garde ses versions et permet d'y revenir ou d'en tirer des variantes (#143)
- *(cutting)* Refuser une découpe qui sort de la matière ou passe trop près d'une bride ou d'une vis (#144) (#147)
- *(shell)* Trois phases séparées, Préparer, Mesurer et Usiner (#148)

## [0.22.0] — 2026-12-29

### Features

- *(i18n)* Toute l'interface, les alarmes et les messages s'affichent en français (#126)
- *(cutting)* Le trajet d'une découpe ronde ou rectangulaire se calcule avec ses attaches (#136)
- *(probing)* Une mesure arrêtée garde ses points et reprend à la pièce interrompue (#138)

## [0.21.0] — 2026-12-28

### Features

- *(probing)* Un seul clic mesure toutes les pièces du plateau (#127)


### Fixes

- *(project)* Un projet garde la photo du plateau et un projet neuf repart vide (#125)

## [0.20.1] — 2026-12-28

### Performance

- *(probing)* La hauteur se relève en une vingtaine de secondes par point avec la sonde 3D (#122)

## [0.20.0] — 2026-12-28

### Features

- *(probing)* La hauteur du brut se mesure aussi avec la sonde 3D (#121)

## [0.19.2] — 2026-12-28

### Fixes

- *(probing)* Le palpage d'un bossage refuse une descente sur la pièce (#120)

## [0.19.1] — 2026-12-28

### Fixes

- *(prepare)* La photo du plateau distingue une pièce brillante de sa découpe et de ses flancs (#119)

## [0.19.0] — 2026-12-27

### Features

- *(prepare)* Obstacles on the bed are found in a phone photo and keep the probe away (#118)

## [0.18.0] — 2026-12-27

### Features

- *(prepare)* Review 3D probe contacts and clearance warnings (#117)

## [0.17.0] — 2026-12-27

### Features

- *(job)* Run is refused when the probe's path meets a clamp (#116)

## [0.16.0] — 2026-12-27

### Features

- *(prepare)* The bed's photo shows its pieces, openings and clamps to check and add to the project (#115)

## [0.15.0] — 2026-12-21

### Features

- *(prepare)* Bed recognition reduces glare and compares stock colours with the bed (#109)

## [0.14.0] — 2026-12-21

### Features

- *(simulator)* Replay adaptive bed probing offline in 3D (#110)

## [0.13.0] — 2026-12-20

### Features

- *(prepare)* Bed photos outline possible slotted clamps and their axes (#108)

## [0.12.0] — 2026-12-20

### Features

- *(prepare)* Bed photos highlight likely stock, fixtures and uncertain areas (#107)

## [0.11.0] — 2026-12-20

### Features

- *(machine)* Connect and monitor the ATC actuator (#79)
- *(simulator)* Test external ATC tool changes without hardware (#80)
- *(prepare)* Tool rack slots are assigned and shown in 3D (#82)
- *(panel)* The Panel shows time left, jogs in 0.1/1/10 mm steps and offers Reset (#83)
- La photo du plateau fonctionne avec le simulateur de la Z1 (#99) (#102)


### Fixes

- *(probing)* A probing operation is named after its strategy in the app's language (#106)

## [0.10.0] — 2026-12-20

### Features

- *(bed-photo)* The bed photo blends its pictures and follows the stock's height (#91)
- *(probing)* The 3D probe searches 25 mm past a side by default (#98)
- *(prepare)* The Prepare toolbar names each tool beside its icon (#90)
- *(panel)* The Pi's screen names the 3D probe when it is in the spindle (#87)

## [0.9.0] — 2026-12-07

### Features

- *(panel)* The Pi's 4-inch screen follows the Z1 through the USB relay, jogs, resets and stops it (#86)

## [0.8.0] — 2026-12-06

### Features

- *(job)* Run checks that a probed corner keeps the probe off the piece's edges and the other pieces (#85)

## [0.7.0] — 2026-12-06

### Features

- *(job)* The probed corner sets the plate's stock where it is, with its measured thickness (#75)

## [0.6.2] — 2026-11-28

### Fixes

- *(prepare)* Stock partly hidden by another piece is set by the end that shows (#59)

## [0.6.1] — 2026-11-28

### Fixes

- *(prepare)* A burnt-out piece is set where the photo shows it (#58)

## [0.6.0] — 2026-11-27

### Features

- *(prepare)* Set the stock where the bed's photo shows it (#57)

## [0.5.0] — 2026-11-27

### Features

- *(prepare)* Photograph the bed with the machine's camera and draw it on the bed (#56)

## [0.4.1] — 2026-11-27

### Fixes

- *(prepare)* Add material on the bed keeps the first plate and finds free room (#54)
- *(camera)* The simulated Z1 camera matches what the real camera sees (#55)

## [0.4.0] — 2026-11-26

### Features

- *(windows)* A Windows installer, built and released with the Mac app (#39)
- Suppress operations and paths, even solder-mask clearing, machine origin and more device controls (#41)
- Set origin from a plate, machine clock sync, library-wide program fixtures and steadier transfers (#45)
- Add an interface language setting (English and French) (#13)
- *(i18n)* Translate the workspace shell's texts into French (#28)
- *(i18n)* Translate the Job tab's strings (#29)
- *(i18n)* Translate the Prepare tab's texts into French (#32)
- *(i18n)* Translate the machine and PCB zones into French (#33)
- *(i18n)* Translate the shared components' texts into French (#35)
- *(i18n)* Translate the probing forms and picker into French (#36)
- *(i18n)* Translate the viewer, models and Fusion 360 zones into French (#38)
- *(i18n)* Translate the tool library zone into French (#37)
- *(i18n)* Translate the glossary and design rules into French (#40)
- *(settings)* Start the interface in light instead of following the system (#42)
- *(job)* Refuse to run while two plates' stock touch (#46)
- *(viewer)* Hold the view's angle while locked, with Shift+L (#47)
- *(prepare)* Add a second material on the bed from the Stock panel (#50)
- *(viewer)* Draw every plate on one bed at its own coordinates (#51)


### Fixes

- *(deps)* Update Electron and zod to close two security advisories
- *(deps)* Keep the lockfile's libc fields and drop the stale notices sections
- *(i18n)* Write work-area numbers in the interface language (#41)
- *(i18n)* Carry the design rules' labels in English too (#45)
- *(device)* Stop listing the connected device on the network list (#48)

# Changelog

## [0.3.0](https://github.com/openspindle/openspindle/compare/v0.2.0...v0.3.0) (2026-10-03)


### Features

* **bed:** Positions are measured from Anchor 1, bed setups keep their own anchors, and probing is chosen by what it does ([#31](https://github.com/openspindle/openspindle/issues/31)) ([0c6c624](https://github.com/openspindle/openspindle/commit/0c6c6245ec672be2a6ea13fc43d2f7584e69c7d2))
* **device:** Edit firmware configuration and tune accessory settings ([#25](https://github.com/openspindle/openspindle/issues/25)) ([782ffb3](https://github.com/openspindle/openspindle/commit/782ffb32d2585c721aec77cdebf62c2489a20992))
* **device:** The camera's video size is set on the Device page, saved settings ask for a reset, and the protocols' sources are Makera's ([#32](https://github.com/openspindle/openspindle/issues/32)) ([eef94c5](https://github.com/openspindle/openspindle/commit/eef94c525f579fb6892efde349ae3cfbf1ae6337))
* **fusion:** Import NC programs directly from Fusion 360 ([#15](https://github.com/openspindle/openspindle/issues/15)) ([37b81ca](https://github.com/openspindle/openspindle/commit/37b81ca2bf5245508f1d102c3a01ecbad9c15bce))
* **fusion:** Imports from Fusion place the stock and its fixtures where the setup has them, and the connection survives restarts ([#29](https://github.com/openspindle/openspindle/issues/29)) ([ad3963d](https://github.com/openspindle/openspindle/commit/ad3963d06b235e9566c5b437c9cb3cfcb804af1a))
* Generate solder-mask paths and share compatible fixtures ([#37](https://github.com/openspindle/openspindle/issues/37)) ([b5c7327](https://github.com/openspindle/openspindle/commit/b5c732727f7f3cd2df598e4b7a768ba9c8f90355))
* **import:** A program's stock markers give a new plate its stock, where it sits and its work origin ([#22](https://github.com/openspindle/openspindle/issues/22)) ([5d15c46](https://github.com/openspindle/openspindle/commit/5d15c46a8e0ea8e83c91748401a17c4245f026e1))
* **import:** Importing asks where a program goes, how to split it and how to fix what the Z1 would not run ([#16](https://github.com/openspindle/openspindle/issues/16)) ([4e7bfc1](https://github.com/openspindle/openspindle/commit/4e7bfc162fede093d0837a13b54c2d9e69fea358))
* **job:** The Job tab follows the machine live and shows its work origin, and every check is one rule list ([#20](https://github.com/openspindle/openspindle/issues/20)) ([8df9583](https://github.com/openspindle/openspindle/commit/8df958351d0947dcfa7d6873e08c964cb0224879))
* **machine:** The machine runs in a process of its own, and programs are prepared on a worker thread ([#26](https://github.com/openspindle/openspindle/issues/26)) ([e103b6a](https://github.com/openspindle/openspindle/commit/e103b6a6cce41c3a772bac478b8fc6421ee7dfb5))
* **motion:** Emulated firmware motions and improved diagnostic functions ([#33](https://github.com/openspindle/openspindle/issues/33)) ([c5098b6](https://github.com/openspindle/openspindle/commit/c5098b6d77f7707170bc3bed023bf556d9579e45))
* **pcb:** PCB preparation is built in without plugins ([#21](https://github.com/openspindle/openspindle/issues/21)) ([f8dc549](https://github.com/openspindle/openspindle/commit/f8dc549b37da5ce239a5ff61fa5de9886b5ccedd))
* **plugins:** The PCB plugin comes with OpenSpindle and uses the pcb2gcode you install ([#11](https://github.com/openspindle/openspindle/issues/11)) ([bf4ca7c](https://github.com/openspindle/openspindle/commit/bf4ca7c23ed4890cc6c47f46cafe59def2ea8e54))
* **plugins:** The plugin card is tidier and Mill drill is a PCB operation of its own ([#13](https://github.com/openspindle/openspindle/issues/13)) ([f42bf59](https://github.com/openspindle/openspindle/commit/f42bf59fcc9e87121e72e2f3dc58ddcc6b75f370))
* **prepare:** The stock's swatch sets its material and colour, and the stock dialog can apply a material ([#36](https://github.com/openspindle/openspindle/issues/36)) ([946c754](https://github.com/openspindle/openspindle/commit/946c754376d62e6bc9771ad0266ac9765a6ba447))
* **probing:** 3D probing finds a corner or center with the Makera 3D Probe and sets the work origin there ([#14](https://github.com/openspindle/openspindle/issues/14)) ([757fc29](https://github.com/openspindle/openspindle/commit/757fc29b9fac2945672d5fcf313382f6664da643))
* **probing:** Probes are tools from the library, and a probing operation is a probe and a strategy ([#24](https://github.com/openspindle/openspindle/issues/24)) ([fb412c8](https://github.com/openspindle/openspindle/commit/fb412c88133ecf34949a5b6801b90202835a93d7))
* **settings:** Settings is a dialog, and its General page chooses the display and mono fonts ([#19](https://github.com/openspindle/openspindle/issues/19)) ([b591eb7](https://github.com/openspindle/openspindle/commit/b591eb7d40d1348e1741ca7448ba79df0a290be4))
* **simulator:** The app runs a simulated Z1, its camera picture matches the Z1's, and the Device page sets its speed ([#28](https://github.com/openspindle/openspindle/issues/28)) ([f7acf35](https://github.com/openspindle/openspindle/commit/f7acf357215344016008e9c7761559fc268e4cf1))
* **tools:** The Dreanique catalog has ball nose, O-flute and aluminium end mills with cutting presets ([#10](https://github.com/openspindle/openspindle/issues/10)) ([9644328](https://github.com/openspindle/openspindle/commit/9644328a3478212c06d8fd13db1f1aa07d0a7c12))
* **tools:** The Dreanique catalog has the ECP3F chamfer mills ([#18](https://github.com/openspindle/openspindle/issues/18)) ([baeac47](https://github.com/openspindle/openspindle/commit/baeac47e8a4c935e09e44b9987961989a4ada5fe))


### Bug Fixes

* **fusion:** The program list keeps working in long Fusion sessions, and Fusion's code dialog closes once connected ([#23](https://github.com/openspindle/openspindle/issues/23)) ([370ed11](https://github.com/openspindle/openspindle/commit/370ed11060712e828394bd6e073abaa047a7f666))
* **import:** A program placed from Anchor 1 keeps its work origin relative to it, so Run sets the machine's work X and Y ([#30](https://github.com/openspindle/openspindle/issues/30)) ([8c0f5a3](https://github.com/openspindle/openspindle/commit/8c0f5a34a10a6b16393aab8d072a8da67f792dbd))
* **tracking:** The 3D probe's routines are followed from where it touched, and it is drawn without its plug ([#35](https://github.com/openspindle/openspindle/issues/35)) ([53e8a13](https://github.com/openspindle/openspindle/commit/53e8a13a6c140dc0117b166c0e3eb2bb02c140e7))

## [0.2.0](https://github.com/openspindle/openspindle/compare/v0.1.0...v0.2.0) (2026-09-28)


### Features

* **plugins:** Plugins with a companion install from a GitHub URL ([#9](https://github.com/openspindle/openspindle/issues/9)) ([a043466](https://github.com/openspindle/openspindle/commit/a0434665d7f16774799e9daf0ef83ce434e1fcbc))


### Bug Fixes

* Concise README ([#5](https://github.com/openspindle/openspindle/issues/5)) ([8e8f1bc](https://github.com/openspindle/openspindle/commit/8e8f1bcbe9142b52372915b1819cab606d78a4ce))
