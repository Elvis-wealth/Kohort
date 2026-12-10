# design/html

Each file is one board from `design/boards/`, rendered to plain static HTML: shared parts inlined, lists expanded, sample data filled in. Opened in a browser at the board's width (see INDEX.md) it is pixel-identical to `design/screens/<Board>.png`.

Use it as the source to port from: element order, nesting, every size, every colour and every word. It has no logic; open states, Tweak options and handlers live in the script inside the matching `.dc.html`.

Regenerated from the canvas each time the kit is updated. Read only.
