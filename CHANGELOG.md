# Changes

## 1.2.4

- Follow the first training and battle steps and see the correct win count after one victory.

## 1.2.3

- Keep active time that carries past the moment an egg hatches.
- Find #025 in the browser Field Guide with either `25` or `025`.
- Warn before replacing an unreadable browser save and let players select the same import again after cancellation.
- Use portable paths in the browser and Windows ZIPs. The browser package includes the local server.

## 1.2.2

- Open Battle before choosing an egg on Windows or in the browser and select **Hatch your first partner** to return to partner selection.
- The updated offline cache includes this guidance. Battle rules and save compatibility are unchanged.
- See the [Windows and browser checks for the underlying build](https://github.com/agammann/vibe-beasts/blob/v1.2.2/VERIFIED.md).

## 1.2.1

- Bound native save and import reads to 16,000 bytes using one regular-file handle; reject links, directories and oversized inputs while preserving existing progress.
- Create staged saves exclusively and keep their native handles through the write. Windows renames and failure cleanup operate on that handle; POSIX publishes from a private staging directory using directory handles. Failed writes preserve the previous save.
- Exercise concurrent writers, Unicode paths, file links, size boundaries and failure preservation in native tests on Windows and Linux.

## 1.2.0

- Keep unreadable Windows saves unchanged until a player imports a valid backup or explicitly chooses a new egg. Failed saves retain the previous good file.
- Resolve Windows sprites, icons and exported backups beside the executable, including launches from another directory. Failed snapshot writes and malformed command options report failure.
- Handle a browser import file that cannot be read without replacing progress.
- Pair the source, browser and Windows packages with exact source identities, build receipts and checksums. Build and check the delivered source in pinned CI.
- Correct the Windows instructions to cover all 151 species and 79 partner families. Original Pokémon artwork and trademark rights remain separate from the MIT code license.

## 1.1.0

The historical Windows release remains available without replacement.
