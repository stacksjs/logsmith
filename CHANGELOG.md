[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.17...v0.2.18)

## 🐛 Bug Fixes

- **changelog**: look up the repository once, in the directory it was given ([33bf5fb](https://github.com/stacksjs/logsmith/commit/33bf5fb)) _(by Chris)_

## Contributors

- _Chris_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.16...v0.2.17)

## 🚀 Features

- **changelog**: link authors to their GitHub profile ([5c0b691](https://github.com/stacksjs/logsmith/commit/5c0b691)) _(by Chris Breuer)_

## 📚 Documentation

- describe author profiles ([f14ad54](https://github.com/stacksjs/logsmith/commit/f14ad54)) _(by Chris Breuer)_

## 🤖 Continuous Integration

- name the Pantry publish token PANTRY_TOKEN ([5a2d530](https://github.com/stacksjs/logsmith/commit/5a2d530)) _(by Chris)_

## Contributors

- _Chris_
- _Chris Breuer_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.15...v0.2.16)

## 🚀 Features

- **changelog**: leave author email addresses out by default ([daf4451](https://github.com/stacksjs/logsmith/commit/daf4451)) _(by Chris)_

## 📚 Documentation

- describe --show-author-email as what it does ([bca71df](https://github.com/stacksjs/logsmith/commit/bca71df)) _(by Chris)_

## Contributors

- _Chris_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.14...v0.2.15)

## 🐛 Bug Fixes

- **types**: excludeReleaseCommits is optional, so a full config written before it still type-checks ([16fac3d](https://github.com/stacksjs/logsmith/commit/16fac3d)) _(by Chris <chrisbreuer93@gmail.com>)_
- **changelog**: leave a release's own commit out of its notes, and let a config file hide emails under the CLI ([e7048f4](https://github.com/stacksjs/logsmith/commit/e7048f4)) _(by Chris <chrisbreuer93@gmail.com>)_
- **release**: wait for the Releaser workflow before writing release notes ([279ccac](https://github.com/stacksjs/logsmith/commit/279ccac)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_
- _glennmichael123 <gtorregosa@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.13...v0.2.14)

## 🐛 Bug Fixes

- **release**: generate the changelog ourselves, not through bumpx ([aaa65a5](https://github.com/stacksjs/logsmith/commit/aaa65a5)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## 🧹 Chores

- release v0.2.14 ([f348cbc](https://github.com/stacksjs/logsmith/commit/f348cbc)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- changelog for v0.2.13 ([1c758c0](https://github.com/stacksjs/logsmith/commit/1c758c0)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- add the v0.2.13 changelog entry bumpx failed to write ([bccd461](https://github.com/stacksjs/logsmith/commit/bccd461)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## 📄 Miscellaneous

- Revert "chore: changelog for v0.2.13" ([0965117](https://github.com/stacksjs/logsmith/commit/0965117)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## Contributors

- _glennmichael123 <gtorregosa@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.12...v0.2.13)

## 🐛 Bug Fixes

- **parser**: a hex colour is not an issue, and a cross-repo ref keeps its owner ([fbcc297](https://github.com/stacksjs/logsmith/commit/fbcc297)) _(by glennmichael123 <gtorregosa@gmail.com>)_ ([#3402](https://github.com/stacksjs/logsmith/issues/3402))

## 🧹 Chores

- release v0.2.13 ([5746d89](https://github.com/stacksjs/logsmith/commit/5746d89)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## Contributors

- _glennmichael123 <gtorregosa@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.11...v0.2.12)

## 🐛 Bug Fixes

- **cli**: --no-output writes nothing, and an issue is linked once ([ce08fc2](https://github.com/stacksjs/logsmith/commit/ce08fc2)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#283](https://github.com/stacksjs/logsmith/issues/283))
- **ci**: setup-php 2.37.1, which closes the open advisory ([e19ed16](https://github.com/stacksjs/logsmith/commit/e19ed16)) _(by Chris <chrisbreuer93@gmail.com>)_
- **docs**: use the config keys bunpress actually has ([e9aa61c](https://github.com/stacksjs/logsmith/commit/e9aa61c)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🔧 Chores

- release v0.2.12 ([1edbe6a](https://github.com/stacksjs/logsmith/commit/1edbe6a)) _(by Chris <chrisbreuer93@gmail.com>)_
- release through @stacksjs/bumpx, not the unrelated npm 'bumpx' ([94b7012](https://github.com/stacksjs/logsmith/commit/94b7012)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.5...v0.2.6)

## 🐛 Bug Fixes

- **config**: merge nested changelog options ([a08566c](https://github.com/stacksjs/logsmith/commit/a08566c)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🧹 Chores

- release v0.2.6 ([1c59a62](https://github.com/stacksjs/logsmith/commit/1c59a62)) _(by Chris <chrisbreuer93@gmail.com>)_
- add patch release command ([5f3e32c](https://github.com/stacksjs/logsmith/commit/5f3e32c)) _(by Chris <chrisbreuer93@gmail.com>)_
- add docs ([4f41cee](https://github.com/stacksjs/logsmith/commit/4f41cee)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.4...v0.2.5)

## 🐛 Bug Fixes

- **changelog**: frame git metadata with NUL separators ([faa16a4](https://github.com/stacksjs/logsmith/commit/faa16a4)) _(by Chris <chrisbreuer93@gmail.com>)_

## 🧹 Chores

- release v0.2.5 ([4259798](https://github.com/stacksjs/logsmith/commit/4259798)) _(by Chris <chrisbreuer93@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.3...v0.2.4)

## 🐛 Bug Fixes

- **changelog**: preserve dollar sequences in commit text ([6f4730b](https://github.com/stacksjs/logsmith/commit/6f4730b)) _(by Chris <chrisbreuer93@gmail.com>)_
- **changelog**: merge defaults so generateChangelog tolerates partial config ([ffafdac](https://github.com/stacksjs/logsmith/commit/ffafdac)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## 🧹 Chores

- release v0.2.4 ([6142d41](https://github.com/stacksjs/logsmith/commit/6142d41)) _(by Chris <chrisbreuer93@gmail.com>)_
- **deps**: declare bun ^1.3.14 in deps.yaml ([d3ace92](https://github.com/stacksjs/logsmith/commit/d3ace92)) _(by Chris <chrisbreuer93@gmail.com>)_
- **deps**: refresh bun.lock to pick up pickier 0.1.37 ([63a057b](https://github.com/stacksjs/logsmith/commit/63a057b)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- **deps**: refresh bun.lock to pick up pickier 0.1.35 ([1cbe95b](https://github.com/stacksjs/logsmith/commit/1cbe95b)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- **deps**: refresh bun.lock to pick up pickier 0.1.33 ([799cf3b](https://github.com/stacksjs/logsmith/commit/799cf3b)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- wip ([97c2e8c](https://github.com/stacksjs/logsmith/commit/97c2e8c)) _(by glennmichael123 <gtorregosa@gmail.com>)_

## Contributors

- _Chris <chrisbreuer93@gmail.com>_
- _glennmichael123 <gtorregosa@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.2.0...HEAD)

### 🧹 Chores

- wip ([d6ea88a](https://github.com/stacksjs/logsmith/commit/d6ea88a)) _(by glennmichael123 <gtorregosa@gmail.com>)_
- **deps**: update dependency bunfig to ^0.15.6 (#17) ([08b17b0](https://github.com/stacksjs/logsmith/commit/08b17b0)) _(by [renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot]))_ ([#17](https://github.com/stacksjs/logsmith/issues/17), [#17](https://github.com/stacksjs/logsmith/issues/17))
- **deps**: update all non-major dependencies (#14) ([882b15f](https://github.com/stacksjs/logsmith/commit/882b15f)) _(by [renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot]))_ ([#14](https://github.com/stacksjs/logsmith/issues/14), [#14](https://github.com/stacksjs/logsmith/issues/14))
- **deps**: update dependency actions/checkout to v5.0.0 (#15) ([83d0933](https://github.com/stacksjs/logsmith/commit/83d0933)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#15](https://github.com/stacksjs/logsmith/issues/15), [#15](https://github.com/stacksjs/logsmith/issues/15))
- wip ([c737325](https://github.com/stacksjs/logsmith/commit/c737325)) _(by Chris <chrisbreuer93@gmail.com>)_
- wip ([2a45edb](https://github.com/stacksjs/logsmith/commit/2a45edb)) _(by Chris <chrisbreuer93@gmail.com>)_

### Contributors

- _Chris <chrisbreuer93@gmail.com>_
- _[renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot])_
- _glennmichael123 <gtorregosa@gmail.com>_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.18...v0.2.0)

### 🧹 Chores

- release v0.2.0 ([c0456a5](https://github.com/stacksjs/logsmith/commit/c0456a5)) (by _Chris <chrisbreuer93@gmail.com>_)
- wip ([e7e1d15](https://github.com/stacksjs/logsmith/commit/e7e1d15)) (by _Chris <chrisbreuer93@gmail.com>_)
- several minor updates ([a692c49](https://github.com/stacksjs/logsmith/commit/a692c49)) (by _Chris <chrisbreuer93@gmail.com>_)
- update deps ([584031c](https://github.com/stacksjs/logsmith/commit/584031c)) (by _Chris <chrisbreuer93@gmail.com>_)
- **deps**: update dependency buddy-bot to 0.9.7 (#13) ([4a3875e](https://github.com/stacksjs/logsmith/commit/4a3875e)) (by _Chris <chrisbreuer93@gmail.com>_) ([#13](https://github.com/stacksjs/logsmith/issues/13), [#13](https://github.com/stacksjs/logsmith/issues/13))
- **deps**: update all non-major dependencies (#11) ([7045dd4](https://github.com/stacksjs/logsmith/commit/7045dd4)) (by _Chris <chrisbreuer93@gmail.com>_) ([#11](https://github.com/stacksjs/logsmith/issues/11), [#11](https://github.com/stacksjs/logsmith/issues/11))
- **deps**: update dependency bunfig to 0.15.0 (#9) ([8533ce5](https://github.com/stacksjs/logsmith/commit/8533ce5)) (by _Chris <chrisbreuer93@gmail.com>_) ([#9](https://github.com/stacksjs/logsmith/issues/9), [#9](https://github.com/stacksjs/logsmith/issues/9))
- **deps**: update dependency bun-plugin-dtsx to 0.21.12 (#8) ([b9d94b0](https://github.com/stacksjs/logsmith/commit/b9d94b0)) (by _Chris <chrisbreuer93@gmail.com>_) ([#8](https://github.com/stacksjs/logsmith/issues/8), [#8](https://github.com/stacksjs/logsmith/issues/8))
- **deps**: update dependency actions/checkout to v5.0.0 (#7) ([568bb37](https://github.com/stacksjs/logsmith/commit/568bb37)) (by _Chris <chrisbreuer93@gmail.com>_) ([#7](https://github.com/stacksjs/logsmith/issues/7), [#7](https://github.com/stacksjs/logsmith/issues/7))
- update docs ([a8f385d](https://github.com/stacksjs/logsmith/commit/a8f385d)) (by _Adelino Ngomacha <adelinob335@gmail.com>_)

### 📄 Miscellaneous

- Merge pull request #5 from stacksjs/renovate/all-minor-patch ([860874d](https://github.com/stacksjs/logsmith/commit/860874d)) (by _[renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot])_) ([#5](https://github.com/stacksjs/logsmith/issues/5), [#5](https://github.com/stacksjs/logsmith/issues/5))

### Contributors

- _Adelino Ngomacha <adelinob335@gmail.com>_
- _Chris <chrisbreuer93@gmail.com>_
- _[renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot])_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.18...HEAD)

### 🧹 Chores

- wip ([e7e1d15](https://github.com/stacksjs/logsmith/commit/e7e1d15)) _(by Chris <chrisbreuer93@gmail.com>)_
- several minor updates ([a692c49](https://github.com/stacksjs/logsmith/commit/a692c49)) _(by Chris <chrisbreuer93@gmail.com>)_
- update deps ([584031c](https://github.com/stacksjs/logsmith/commit/584031c)) _(by Chris <chrisbreuer93@gmail.com>)_
- **deps**: update dependency buddy-bot to 0.9.7 (#13) ([4a3875e](https://github.com/stacksjs/logsmith/commit/4a3875e)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#13](https://github.com/stacksjs/logsmith/issues/13), [#13](https://github.com/stacksjs/logsmith/issues/13))
- **deps**: update all non-major dependencies (#11) ([7045dd4](https://github.com/stacksjs/logsmith/commit/7045dd4)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#11](https://github.com/stacksjs/logsmith/issues/11), [#11](https://github.com/stacksjs/logsmith/issues/11))
- **deps**: update dependency bunfig to 0.15.0 (#9) ([8533ce5](https://github.com/stacksjs/logsmith/commit/8533ce5)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#9](https://github.com/stacksjs/logsmith/issues/9), [#9](https://github.com/stacksjs/logsmith/issues/9))
- **deps**: update dependency bun-plugin-dtsx to 0.21.12 (#8) ([b9d94b0](https://github.com/stacksjs/logsmith/commit/b9d94b0)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#8](https://github.com/stacksjs/logsmith/issues/8), [#8](https://github.com/stacksjs/logsmith/issues/8))
- **deps**: update dependency actions/checkout to v5.0.0 (#7) ([568bb37](https://github.com/stacksjs/logsmith/commit/568bb37)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#7](https://github.com/stacksjs/logsmith/issues/7), [#7](https://github.com/stacksjs/logsmith/issues/7))
- update docs ([a8f385d](https://github.com/stacksjs/logsmith/commit/a8f385d)) _(by Adelino Ngomacha <adelinob335@gmail.com>)_

### 📄 Miscellaneous

- Merge pull request #5 from stacksjs/renovate/all-minor-patch ([860874d](https://github.com/stacksjs/logsmith/commit/860874d)) _(by [renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot]))_ ([#5](https://github.com/stacksjs/logsmith/issues/5), [#5](https://github.com/stacksjs/logsmith/issues/5))

### Contributors

- _Adelino Ngomacha <adelinob335@gmail.com>_
- _Chris <chrisbreuer93@gmail.com>_
- _[renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot])_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.18...HEAD)

### 🧹 Chores

- wip ([e7e1d15](https://github.com/stacksjs/logsmith/commit/e7e1d15)) _(by Chris <chrisbreuer93@gmail.com>)_
- several minor updates ([a692c49](https://github.com/stacksjs/logsmith/commit/a692c49)) _(by Chris <chrisbreuer93@gmail.com>)_
- update deps ([584031c](https://github.com/stacksjs/logsmith/commit/584031c)) _(by Chris <chrisbreuer93@gmail.com>)_
- **deps**: update dependency buddy-bot to 0.9.7 (#13) ([4a3875e](https://github.com/stacksjs/logsmith/commit/4a3875e)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#13](https://github.com/stacksjs/logsmith/issues/13), [#13](https://github.com/stacksjs/logsmith/issues/13))
- **deps**: update all non-major dependencies (#11) ([7045dd4](https://github.com/stacksjs/logsmith/commit/7045dd4)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#11](https://github.com/stacksjs/logsmith/issues/11), [#11](https://github.com/stacksjs/logsmith/issues/11))
- **deps**: update dependency bunfig to 0.15.0 (#9) ([8533ce5](https://github.com/stacksjs/logsmith/commit/8533ce5)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#9](https://github.com/stacksjs/logsmith/issues/9), [#9](https://github.com/stacksjs/logsmith/issues/9))
- **deps**: update dependency bun-plugin-dtsx to 0.21.12 (#8) ([b9d94b0](https://github.com/stacksjs/logsmith/commit/b9d94b0)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#8](https://github.com/stacksjs/logsmith/issues/8), [#8](https://github.com/stacksjs/logsmith/issues/8))
- **deps**: update dependency actions/checkout to v5.0.0 (#7) ([568bb37](https://github.com/stacksjs/logsmith/commit/568bb37)) _(by Chris <chrisbreuer93@gmail.com>)_ ([#7](https://github.com/stacksjs/logsmith/issues/7), [#7](https://github.com/stacksjs/logsmith/issues/7))
- update docs ([a8f385d](https://github.com/stacksjs/logsmith/commit/a8f385d)) _(by Adelino Ngomacha <adelinob335@gmail.com>)_

### 📄 Miscellaneous

- Merge pull request #5 from stacksjs/renovate/all-minor-patch ([860874d](https://github.com/stacksjs/logsmith/commit/860874d)) _(by [renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot]))_ ([#5](https://github.com/stacksjs/logsmith/issues/5), [#5](https://github.com/stacksjs/logsmith/issues/5))

### Contributors

- _Adelino Ngomacha <adelinob335@gmail.com>_
- _Chris <chrisbreuer93@gmail.com>_
- _[renovate[bot] <29139614+renovate[bot]@users.noreply.github.com>](https://github.com/renovate[bot])_

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.17...HEAD)

### 🧹 Chores

- re-enable splitting ([9150e59](https://github.com/stacksjs/logsmith/commit/9150e59))

### Contributors

- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.16...HEAD)

### 🧹 Chores

- release v0.1.17 ([1c4b795](https://github.com/stacksjs/logsmith/commit/1c4b795))
- wip ([ea029a9](https://github.com/stacksjs/logsmith/commit/ea029a9))

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.16...HEAD)

### 🧹 Chores

- wip ([ea029a9](https://github.com/stacksjs/logsmith/commit/ea029a9))

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.15...HEAD)

### 🧹 Chores

- update way to generate logs ([c0ea9a5](https://github.com/stacksjs/logsmith/commit/c0ea9a5))

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.14...HEAD)

### Contributors

- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.13...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.12...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.11...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.10...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.9...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...v0.1.8)

### Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>
- Adelino Ngomacha <adelinob335@gmail.com>
- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...v0.1.8)

### Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>
- Adelino Ngomacha <adelinob335@gmail.com>
- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...v0.1.8)

### Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>
- Adelino Ngomacha <adelinob335@gmail.com>
- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...v0.1.8)

### Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>
- Adelino Ngomacha <adelinob335@gmail.com>
- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...v0.1.8)

### Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>
- Adelino Ngomacha <adelinob335@gmail.com>
- Chris <chrisbreuer93@gmail.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.8...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>
- github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>

[Compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.8...HEAD)

### Contributors

- Adelino Ngomacha <adelinob335@gmail.com>
- github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>

## v0.1.5...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.5...main)

### 🏡 Chore

- Wip ([c2b66e4](https://github.com/stacksjs/logsmith/commit/c2b66e4))
- Resolve ESM **require issue ([f84c763](https://github.com/stacksjs/logsmith/commit/f84c763))

### ❤️ Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

## v0.1.6...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.6...main)

### 🩹 Fixes

- Resolve ESM **require error by using dynamic imports for markdownlint ([9e5b810](https://github.com/stacksjs/logsmith/commit/9e5b810))

### ❤️ Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

## v0.1.5...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.5...main)

### 🏡 Chore

- Wip ([c2b66e4](https://github.com/stacksjs/logsmith/commit/c2b66e4))

### ❤️ Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

## v0.1.4...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.4...main)

### 🏡 Chore

- Wip ([aebdf52](https://github.com/stacksjs/logsmith/commit/aebdf52))
- Update logsmith defaults ([2ceeb42](https://github.com/stacksjs/logsmith/commit/2ceeb42))

### ❤️ Contributors

- Adelino Ngomacha <adelinob335@gmail.com>

## v0.1.3...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.3...main)

### 🏡 Chore

- Downgrade bun version on release ([271b639](https://github.com/stacksjs/logsmith/commit/271b639))

### ❤️ Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>

## v0.1.2...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.2...main)

### 🏡 Chore

- Wip ([fb46e85](https://github.com/stacksjs/logsmith/commit/fb46e85))

### ❤️ Contributors

- Adelino Ngomacha <Adelinob335@gmail.com>

## v0.1.1...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.1...main)

### 🏡 Chore

- Wip ([ad543b9](https://github.com/stacksjs/logsmith/commit/ad543b9))
- Wip ([2b54ffa](https://github.com/stacksjs/logsmith/commit/2b54ffa))

### ❤️ Contributors

- Chris ([@chrisbbreuer](https://github.com/chrisbbreuer))

## v0.1.0...main

[compare changes](https://github.com/stacksjs/logsmith/compare/v0.1.0...main)

### 🏡 Chore

- Wip ([de36ecb](https://github.com/stacksjs/logsmith/commit/de36ecb))
- Wip ([c42464b](https://github.com/stacksjs/logsmith/commit/c42464b))

### ❤️ Contributors

- Chris ([@chrisbbreuer](https://github.com/chrisbbreuer))

## ...main

### 🏡 Chore

- Initial commit ([e7a0ac8](https://github.com/stacksjs/logsmith/commit/e7a0ac8))
- Wip ([3dfeee7](https://github.com/stacksjs/logsmith/commit/3dfeee7))
- Wip ([197de0d](https://github.com/stacksjs/logsmith/commit/197de0d))
- Wip ([91d2d1b](https://github.com/stacksjs/logsmith/commit/91d2d1b))
- Wip ([7d64f13](https://github.com/stacksjs/logsmith/commit/7d64f13))
- Wip ([bd51a75](https://github.com/stacksjs/logsmith/commit/bd51a75))
- Wip ([9b6a34a](https://github.com/stacksjs/logsmith/commit/9b6a34a))
- Wip ([92f7067](https://github.com/stacksjs/logsmith/commit/92f7067))
- Wip ([4ffa4e7](https://github.com/stacksjs/logsmith/commit/4ffa4e7))
- Wip ([42b7779](https://github.com/stacksjs/logsmith/commit/42b7779))
- Wip ([62c9714](https://github.com/stacksjs/logsmith/commit/62c9714))
- Wip ([1479250](https://github.com/stacksjs/logsmith/commit/1479250))
- Wip ([816af5a](https://github.com/stacksjs/logsmith/commit/816af5a))
- Wip ([2a9794f](https://github.com/stacksjs/logsmith/commit/2a9794f))

### ❤️ Contributors

- Chris ([@chrisbbreuer](https://github.com/chrisbbreuer))
