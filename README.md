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
canvas-shell.html        the Canvas shell plan for Week 1, with three homepage designs
style.css                shared styling for every page: RMIT colours, liquid glass
                         panels, head bar, hero card, footer, light and dark mode
workbook.css             extra styling for the week pages (editors, quizzes, simulations,
                         side panes, learning labs); load it after style.css
script.js                loads the data and builds the overview page from it
common.js                helpers every week page shares: escaping, MDN links, the code
                         checks, live previews and saved progress; load it first
workbook.js              the workbook engine: builds a pre-class or in-class page, and the
                         task page inside a lab, from its PAGE object (WB.run(PAGE))
lab.js                   the lab engine: builds a post-class lab and its side panes from
                         its LAB object (Lab.run(LAB))
wk01/preclass/s1.html    Week 1 pre-class pages, one per session (s1, s2)
wk01/inclass/s1.html     Week 1 in-class pages, one per session; the pre-class and in-class
                         pages link style.css, workbook.css, common.js and workbook.js
wk01/postclass/s1.html   Week 1 post-class learning labs, one per session; they link
                         style.css, workbook.css, common.js and lab.js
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

To link a week's built pages from the index, give each session a `pages` object with `pre`, `in` and `post` paths (relative to `index.html`), and give a Canvas item a `page` path. Week 1 shows how. Sessions without `pages` show no links. The footer links to the Week 1 pages are written directly in `index.html`.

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

## Pre-class workbook pages

Each session's pre-class page (in `wk01/preclass/`) keeps its content in a `PAGE` object, and its script ends with `WB.run(PAGE)`, which builds the page from it in `workbook.js`. The head bar shows one segment per part, with the part's name above it. A segment fills when its part is marked done, and the part you are reading is outlined. On small screens the names are hidden and the current part is named next to the count. Click a segment to jump to its part.

On wide screens (1240px and up) the page also shows two side panes, also drawn by `workbook.js`:

- **Left:** the session outline (the time, number of parts and how to work, taken from the hero), then every part of the page, with the one you are reading marked "you are here", ticks on the parts marked done, and the minutes left.
- **Right:** a reminder and support reading for the current part, then the learning outcomes in full (taken from the hero), each with a bar that fills as the parts building it are marked done.

While the panes show, the hero card keeps only its title and introduction. On narrower screens the panes are hidden, and the outline, the outcomes and the jump chips above the parts come back. Each part still shows which outcomes it builds.

To set these up, give each entry in `PAGE.sections`:

- `lo`: the outcomes the part builds, counted from 0 in `PAGE.outcomes` order, for example `lo:[0,2]`.
- `remind`: one or two sentences to keep in mind.
- `support` (optional): extra reading, `[{t:'Title', u:'https://…', note:'why'}]`. The part's own "Read on MDN" links are listed too.

- `refs` (optional): where to look the part up in the [MDN HTML elements reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements). It is shown as a "Look it up" block at the end of the part and in the right pane:
  - `cats`: the reference's category sections, by anchor id, such as `content_sectioning`, `forms` or `inline_text_semantics`.
  - `els`: the elements the part teaches, each linked to its own MDN page. Use `h1-h6` for headings, which share one page.
  - `deep`: specific sections of an element page, as `[element, anchor, why]`, for example `['img','accessibility','writing useful alt text']` or `['input','input_types','the table of every input type']`.


The in-class pages use the same layout. They also set `PAGE.clock: true`, so each part shows its time slot in the 3-hour session (such as 0:20–0:50) instead of its length, and they use `PAGE.facts` and `PAGE.outLabel` for the header. Their follow-along lists use the class `fsteps`, because `style.css` already uses `.steps` on the overview page.

An outcome's bar shows the minutes of the done parts that build it, out of all the minutes that build it. It is a rough guide for students, not an assessment, and the `lo` mapping is a first draft for review.

## Post-class learning labs

Each post-class page (in `wk01/postclass/`) is a tabbed learning lab, set up in a `LAB` object and built by `Lab.run(LAB)` in `lab.js`: the post-class task, a README of core concepts, an element reference, a guided playground and "apply" exercises. The lab styles are in the "post-class learning lab" section of `workbook.css`, scoped to `.lab`.

The task tab shows a complete workbook page stored as a string in `LAB.taskHTML` and loaded into a frame. That page links the same stylesheets and loads `common.js` and `workbook.js`, and its `PAGE` sets `embed: true`, so it is drawn without its own head bar, panes and footer. To edit it, decode the string, change the page, and encode it again with every `</` written as `<\/`. A plain `</script>` inside the string ends the lab's script early and breaks the whole page.

On wide screens (1240px and up) the lab has the same side panes as the workbook pages, drawn by `lab.js`:

- **Left:** the session outline from the task page, then every lab tab with its progress. The open tab lists its task parts or exercises, with the one you are on and the ones done.
- **Right:** a reminder and support reading for the open tab, then the task's learning outcomes. Each outcome's bar grows as task parts are marked done and exercises pass.

While the panes show, the task page hides its own outline, outcomes and jump chips. Set the panes up in `LAB.rail`:

- `taskKey`: the task page's storage prefix (its `PAGE.key`), so the panes can see which parts are done.
- `parts`: the task's parts in order, as `{id, short, mins, lo}`. `lo` lists the outcomes the part builds, counted from 0.
- `exMins` and `exLo`: rough minutes per exercise and the outcomes the exercises build, per tab (`playground`, `challenges`). `exLo` takes one list for every exercise in the tab, or a list per exercise.
- `tabs`: per tab id, `note` (shown under a tab with nothing to complete), `remind` and `reads` (`[{t, u, note}]`).
