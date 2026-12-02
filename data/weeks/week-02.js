// Week 2: sessions, outcomes, learning journey and Canvas items.
// Edit the data inside WPS.add(...). It is plain JSON: keep keys and strings in "double quotes"
// and no trailing commas. Loaded with a <script> tag, so the page works when opened straight from disk.
// Each activity has "stage" (Learn/Rehearse/Apply/Extend) and "bloom": the highest Bloom's level it asks for
// (remember, understand, apply, analyse, evaluate, create). The session diagram is drawn from "bloom".
WPS.add("weeks/week-02", {
  "week": 2,
  "topics": "CSS 1: Syntax & Formatting; Internationalisation, Accessibility (ARIA)",
  "clos": [
    1,
    4
  ],
  "assessment": "Prepares for Task 1",
  "landing": "This week you bring your pages to life with CSS. You'll write selectors and rulesets to style a page, then make your site work for everyone: in more than one language and for users with different needs.",
  "detail": "outline",
  "sessions": [
    {
      "session": 1,
      "capability": "Style a page",
      "content": [
        "CSS syntax"
      ],
      "outcomes": [
        "Describe the purpose of CSS and the types of CSS selectors, and choose appropriate selectors and rulesets for a given styling intention",
        "Style a web page according to given styling requirements"
      ],
      "outline": [
        {
          "stage": "learn",
          "label": "Pre-class",
          "text": "CSS syntax, selectors and the cascade",
          "bloom": "understand",
          "phase": "preClass"
        },
        {
          "stage": "rehearse",
          "label": "Practise",
          "text": "Selector and ruleset exercises",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "apply",
          "label": "Apply",
          "text": "Style a page to a given style guide",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "extend",
          "label": "Project",
          "text": "Give the practice site its own visual style",
          "bloom": "create",
          "phase": "inClass"
        }
      ]
    },
    {
      "session": 2,
      "capability": "Reach every user",
      "content": [
        "Websites that support multiple languages",
        "Websites that are accessible to users with different needs"
      ],
      "outcomes": [
        "Explain techniques that enable web pages to support multiple languages",
        "Develop multilingual web pages",
        "Explain techniques that make web pages accessible",
        "Develop accessible web pages"
      ],
      "outline": [
        {
          "stage": "learn",
          "label": "Pre-class",
          "text": "lang attributes, character sets, ARIA roles",
          "bloom": "understand",
          "phase": "preClass"
        },
        {
          "stage": "rehearse",
          "label": "Practise",
          "text": "Add ARIA labels and roles to a page",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "apply",
          "label": "Apply",
          "text": "Build a bilingual (English/Vietnamese) accessible page",
          "bloom": "apply",
          "phase": "inClass"
        },
        {
          "stage": "extend",
          "label": "Project",
          "text": "Add a Vietnamese version and ARIA labels to the practice site",
          "bloom": "create",
          "phase": "inClass"
        }
      ]
    }
  ]
});
