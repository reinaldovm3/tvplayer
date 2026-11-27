# Local Cine Session fonts

Unmodified WOFF2 files copied from the supplied Cine Session reference package:
Figtree Latin 400, 500, 600, 700 and 800. Mission 02C replaces the previous
Big Shoulders Display face with the supplied Figtree 800 face. SHA-256
comparison confirms byte identity with the supplied files. Only the five used
faces are included; no font package or network font loader is added.

Figtree uses SIL Open Font License 1.1. Its full notice and license are
included as FIGTREE-OFL.txt, obtained from the official
Google Fonts repository:

- [Figtree OFL](https://github.com/google/fonts/blob/main/ofl/figtree/OFL.txt)

Big Shoulders Display and its unused notice are excluded from the checkpoint;
that font is no longer bundled or loaded by the application.

The application loads these faces locally through `_cine-fonts.scss`, with
`font-display: swap` and Latin unicode ranges. The existing Inter multilingual
fallback and JetBrains Mono remain available. The repository's 400/500/600/700
weight scale is preserved outside the explicitly approved Mission 02C Figtree
800 Home hero. The upstream weight validator still reports that exception;
no validator or threshold is changed to suppress it.
