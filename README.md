# WPS Uplift: Web Programming Studio redesign

A one-page proposal for redesigning **COSC3060 Web Programming Studio** and its Canvas shell at RMIT University Vietnam. The aim is a course where students master the fundamentals through a clear learning journey before they start the group project.

The page shows:

- **The four-step journey** (Learn → Rehearse → Apply → Extend) mapped onto Bloom's taxonomy
- **What one session looks like**: the in-class rhythm and weekly study hours
- **The first three weeks**, taken from the course mapping (version 2, 2 December 2026). Week 1 is mapped in full detail and Weeks 2–3 in outline. Each session has a "climb to mastery" diagram.
- **How it could look in Canvas**, with a mock module for Week 1

## Opening the page

Double-click `index.html`. It works in any modern browser with no server or build step.

The fonts load from Google Fonts. Without an internet connection, the page falls back to system fonts.

## Files

```
index.html               page structure and the fixed text (intro, section headings)
style.css                all styling: RMIT colours, liquid glass panels, layout
script.js                loads the data and builds the page from it
data/
  course.js              course structure: journey stages, session rhythm, hours,
                         assessments, Bloom's levels, the 12-week plan
  proposal.js            the Canvas wish-list (and the meeting questions, not shown)
  weeks/
    week-01.js           one file per mapped week
    week-02.js
    week-03.js
favicon.svg              tab icon, with PNG copies for older browsers and iOS
favicon-32.png
apple-touch-icon.png
```

## Editing the content

The course and week content lives in the `data/` files, not in the HTML. Each file wraps plain JSON in one line of JavaScript:

```js
WPS.add("weeks/week-01", {
  "week": 1,
  "topics": "...",
  ...
});
```

Edit the JSON and reload the page. Follow the JSON rules: use double quotes around keys and text, and put no comma after the last item. If a file has a mistake, the page names that file in a message at the bottom of the screen, and the browser console shows the line.

The files are loaded with `<script>` tags instead of `fetch()`. Browsers block `fetch()` on pages opened from disk, which is why the data files end in `.js` rather than `.json`.

### Adding a week

1. Copy `data/weeks/week-03.js` to `data/weeks/week-04.js`.
2. Change its first line to `WPS.add("weeks/week-04", {`, then replace the content.
3. In `data/course.js`, add `"file": "weeks/week-04"` to Week 4 in the `weeks` list.

The week then gets a tab, and it turns red and clickable in the head bar timeline. Set `"detail": "full"` to show the before, in-class and after-class breakdown (like Week 1), or `"outline"` for the four-step summary (like Weeks 2–3).

### Activities and Bloom's levels

Each activity has two tags:

- `stage`: `learn`, `rehearse`, `apply` or `extend`, shown as the coloured tag
- `bloom`: the highest Bloom's level the activity asks for (`remember`, `understand`, `apply`, `analyse`, `evaluate` or `create`)

The "climb to mastery" diagram is drawn from the `bloom` values. Change a value and the diagram redraws. The mastery threshold (currently Apply) and the phase names are set under `bloom` in `data/course.js`.

The Bloom's levels in Weeks 1–3 are a first draft for review, not part of the course mapping.

## Design

- **Colours:** RMIT navy `#000054` and red `#E60028`, from rmit.edu.vn, with dark navy `#01012F` and light grey `#F7F7F9`
- **Fonts:** Cinzel for headings, IBM Plex Sans for body text, JetBrains Mono for small labels
- **Style:** frosted "liquid glass" panels over a soft colour background. Light and dark mode follow the system setting.
- **Layout:** a sticky head bar with the 12-week timeline in the middle. From "What one session looks like" downwards, side panes show a compact introduction and the four steps on screens 1240px wide and up.
