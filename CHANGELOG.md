# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.11.0] - 2026-12-02

_tracks tag `v0.11.0`_

### Added
- The HOST panel now shows CPU, memory, network, throttling and battery on Windows instead of staying empty (#8, #10, thanks @linmasaki).
- Claude Code and Codex agent cards now show SYNC RATE on Windows instead of `---.-`, and Claude Code also shows its compaction count, transcript size and version (#10, thanks @linmasaki).
- Titles now use a bundled Shippori Mincho off macOS, so Windows and Linux no longer fall back to an arbitrary font; macOS keeps Hiragino Mincho (#10, thanks @linmasaki).

### Fixed
- Clicking the update toast on Windows now opens the releases page in your default browser instead of doing nothing (#10, thanks @linmasaki).

## [0.10.2] - 2026-11-26

_tracks tag `v0.10.2`_

### Fixed
- OpenCode agent cards show their context window again instead of `---.-`, because the models.dev catalog lookup now matches the cache key of any version (as in opencode 2.4.1's `models-dev:v3:catalog`).

## [0.10.1] - 2026-11-25

_tracks tag `v0.10.1`_

### Fixed
- OpenCode agent cards show their sync rate again: current OpenCode no longer writes models.json, so the context window is now read from the model catalog in OpenCode's own database, and older versions still use the cache file.
