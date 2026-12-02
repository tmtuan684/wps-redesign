// Week 3: sessions, outcomes, learning journey and Canvas items.
// Edit the data inside WPS.add(...). It is plain JSON: keep keys and strings in "double quotes"
// and no trailing commas. Loaded with a <script> tag, so the page works when opened straight from disk.
// Each activity has "stage" (Learn/Rehearse/Apply/Extend) and "bloom": the highest Bloom's level it asks for
// (remember, understand, apply, analyse, evaluate, create). The session diagram is drawn from "bloom".
WPS.add("weeks/week-03", {
  "week": 3,
  "topics": "CSS 2: Page Layout; Wireframing; Accessibility (WCAG framework)",
  "clos": [
    4,
    5
  ],
  "assessment": "Prepares for Task 1 (next week)",
  "landing": "This week you lay out pages with CSS in one and two dimensions. You'll also sketch wireframes from requirements and check your designs against WCAG, getting ready for next week's HTML and CSS test.",
  "detail": "outline",
  "sessions": [
    {
      "session": 1,
      "capability": "Lay out a page",
      "content": [
        "Lay out a web page with CSS"
      ],
      "outcomes": [
        "Design and write one- and two-dimensional layouts using appropriate CSS rulesets"
      ],
      "outline": [
        {
          "stage": "learn",
          "label": "Pre-class",
          "text": "Flexbox and Grid",
          "bloom": "understand",
          "phase": "preClass"
        },
        {
          "stage": "rehearse",
          "label": "Practise",
          "text": "One- and two-dimensional layout exercises",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "apply",
          "label": "Apply",
          "text": "Lay out a responsive multi-page site",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "extend",
          "label": "Project",
          "text": "Make the practice site responsive",
          "bloom": "create",
          "phase": "inClass"
        }
      ]
    },
    {
      "session": 2,
      "capability": "Plan and check a design",
      "content": [
        "Wireframing a web page idea",
        "Applying the WCAG accessibility framework to web page design"
      ],
      "outcomes": [
        "Sketch a web page layout from a web application requirements specification",
        "Develop a web page that complies with the WCAG accessibility framework"
      ],
      "outline": [
        {
          "stage": "learn",
          "label": "Pre-class",
          "text": "Wireframing; the four WCAG principles",
          "bloom": "understand",
          "phase": "preClass"
        },
        {
          "stage": "rehearse",
          "label": "Practise",
          "text": "Sketch wireframes from a requirement specification",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "apply",
          "label": "Apply",
          "text": "Build a page from a wireframe and check it against WCAG",
          "bloom": "evaluate",
          "phase": "inClass"
        },
        {
          "stage": "extend",
          "label": "Project",
          "text": "Review the practice site against WCAG and fix issues before the Week 4 test",
          "bloom": "evaluate",
          "phase": "inClass"
        }
      ]
    }
  ]
});
