# Reader

Reads the lessons in this repo one screen at a time: Opening → Cards → See it work → The catch →
Your rep → What to keep.

```
cd app
npm install      # once
npm run dev      # then open the address it prints
```

New lessons appear on their own while it runs. It reads every `*/concepts/*.md` and each book's
`README.md`. It never reads `plan.md` or `notes.md`.

| Key | Does |
|---|---|
| → / ← | Next / Back |
| m | Open or close the menu |
| Esc | Close the menu |
| f | Fullscreen |

It remembers the last card you were on in every lesson, and the ticks on every rep.

## Where things live

- `src/lessons/parse.ts`: a lesson file in, screens and cards out. A `---` line after a blank line
  starts a new card.
- `src/reader/navigation.ts`: the one rule of moving. Next always means the next thing.
- `src/styles/tokens.css`: every font size, width and color.
- `plugins/books.ts`: finds the books and reloads the page when a lesson changes.

`npm test` checks the parser and the navigation. `npm run typecheck` checks the types.
