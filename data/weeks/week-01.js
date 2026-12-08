// Week 1: sessions, outcomes, learning journey and Canvas items.
// Edit the data inside WPS.add(...). It is plain JSON: keep keys and strings in "double quotes"
// and no trailing commas. Loaded with a <script> tag, so the page works when opened straight from disk.
// Each activity has "stage" (Learn/Rehearse/Apply/Extend) and "bloom": the highest Bloom's level it asks for
// (remember, understand, apply, analyse, evaluate, create). The session diagram is drawn from "bloom".
// Optional "pages" on a session and "page" on a Canvas item link to built pages, relative to index.html.
WPS.add("weeks/week-01", {
  "week": 1,
  "topics": "HTML 1: Structure & Content; Innovation · HTML 2: Document Object Model (DOM), Forms",
  "clos": [
    1,
    4
  ],
  "assessment": "Prepares for Task 1",
  "landing": "This week you learn how the web works and build your first pages with HTML. You'll structure content with the right elements, see a page as a DOM tree, and create forms that collect user input.",
  "detail": "full",
  "sessions": [
    {
      "session": 1,
      "capability": "Structure a page",
      "topic": "HTML 1: structure and content",
      "pages": {
        "pre": "wk01/preclass/s1.html",
        "in": "wk01/inclass/s1.html",
        "post": "wk01/postclass/s1.html"
      },
      "content": [
        "Client-server architecture",
        "Introduction to web development languages: HTML, CSS and JavaScript",
        "HTML syntax"
      ],
      "outcomes": [
        "Describe the purpose of HTML and its elements, and choose appropriate HTML elements for a given design intention",
        "Develop HTML pages"
      ],
      "journey": {
        "preClass": [
          {
            "stage": "learn",
            "text": "Read MDN: How the web works, Basic HTML syntax, Headings and paragraphs, Lists, Structuring documents, Creating links",
            "bloom": "remember"
          },
          {
            "stage": "rehearse",
            "text": "MDN tests: HTML text basics, Links",
            "bloom": "understand"
          },
          {
            "stage": "learn",
            "text": "Preview the Saigon Sips home page and note one question",
            "bloom": "understand"
          }
        ],
        "inClass": [
          {
            "stage": "rehearse",
            "text": "Opening code quiz on HTML snippets",
            "bloom": "understand"
          },
          {
            "stage": "learn",
            "text": "Revisit questions from the preview page",
            "bloom": "understand"
          },
          {
            "stage": "learn",
            "text": "Demo: how a browser requests a page from a server; building an HTML page",
            "bloom": "understand"
          },
          {
            "stage": "rehearse",
            "text": "Pairs: match café content to HTML elements and justify",
            "bloom": "analyse"
          },
          {
            "stage": "rehearse",
            "text": "Learning lab practice exercises",
            "bloom": "apply"
          },
          {
            "stage": "apply",
            "text": "Apply: build a Saigon Sips “About us” page from raw content",
            "bloom": "apply"
          },
          {
            "stage": "apply",
            "text": "Peer check against the checklist and W3C validator",
            "bloom": "evaluate"
          },
          {
            "stage": "extend",
            "text": "Last 15 min: start the personal practice site",
            "bloom": "create"
          }
        ],
        "postClass": [
          {
            "stage": "apply",
            "text": "Rebuild the Saigon Sips home page from raw content, check it against the checklist, then compare with the model solution",
            "bloom": "evaluate"
          }
        ]
      },
      "canvas": [
        {
          "title": "Pre-class reading: six MDN pages",
          "page": "wk01/preclass/s1.html",
          "type": "Page"
        },
        {
          "title": "MDN tests: HTML text basics, Links",
          "type": "External"
        },
        {
          "title": "Preview: Saigon Sips home page",
          "type": "Page · note one question"
        },
        {
          "title": "Opening code quiz: HTML snippets",
          "type": "Quiz"
        },
        {
          "title": "Learning lab: structure a page",
          "page": "wk01/inclass/s1.html",
          "type": "HTML page"
        },
        {
          "title": "Apply: Saigon Sips “About us” page",
          "type": "In the lab"
        },
        {
          "title": "My practice site: start it",
          "type": "Last 15 min"
        },
        {
          "title": "Post-class: rebuild the home page",
          "page": "wk01/postclass/s1.html",
          "type": "Checklist + model"
        }
      ]
    },
    {
      "session": 2,
      "capability": "Model a page and collect input",
      "topic": "HTML 2: DOM and forms",
      "pages": {
        "pre": "wk01/preclass/s2.html",
        "in": "wk01/inclass/s2.html",
        "post": "wk01/postclass/s2.html"
      },
      "content": [
        "Model of a web page: Document Object Model (DOM)",
        "Forms"
      ],
      "outcomes": [
        "Represent a web page as a DOM tree",
        "Use form elements in a web page"
      ],
      "journey": {
        "preClass": [
          {
            "stage": "learn",
            "text": "Read MDN: Introduction to the DOM, Forms and buttons in HTML",
            "bloom": "remember"
          },
          {
            "stage": "rehearse",
            "text": "MDN test: Forms and buttons",
            "bloom": "understand"
          },
          {
            "stage": "learn",
            "text": "Preview the membership form and its DOM tree",
            "bloom": "understand"
          }
        ],
        "inClass": [
          {
            "stage": "rehearse",
            "text": "Opening code quiz on DOM trees and forms",
            "bloom": "understand"
          },
          {
            "stage": "learn",
            "text": "Demo: nested HTML becomes a DOM tree in DevTools",
            "bloom": "understand"
          },
          {
            "stage": "rehearse",
            "text": "Groups: draw a tree from HTML, write HTML from a tree",
            "bloom": "analyse"
          },
          {
            "stage": "learn",
            "text": "Demo: form elements; submitted data in the URL",
            "bloom": "understand"
          },
          {
            "stage": "rehearse",
            "text": "Learning lab form exercises",
            "bloom": "apply"
          },
          {
            "stage": "apply",
            "text": "Apply: build a “Book a table” form",
            "bloom": "apply"
          },
          {
            "stage": "apply",
            "text": "Teach-back: pairs explain their DOM tree and one design choice",
            "bloom": "evaluate"
          },
          {
            "stage": "extend",
            "text": "Last 15 min: add a contact form to the practice site",
            "bloom": "create"
          }
        ],
        "postClass": [
          {
            "stage": "apply",
            "text": "Build the membership form and add it to the Session 1 page; check it against the forms checklist",
            "bloom": "evaluate"
          },
          {
            "stage": "apply",
            "text": "Draw the page's DOM tree and compare with DevTools",
            "bloom": "analyse"
          }
        ]
      },
      "canvas": [
        {
          "title": "Pre-class: Intro to the DOM, Forms and buttons",
          "page": "wk01/preclass/s2.html",
          "type": "Page"
        },
        {
          "title": "Opening code quiz: DOM trees and forms",
          "type": "Quiz"
        },
        {
          "title": "Learning lab: DOM trees and forms",
          "page": "wk01/inclass/s2.html",
          "type": "HTML page"
        },
        {
          "title": "Apply: “Book a table” form + teach-back",
          "type": "In the lab"
        },
        {
          "title": "My practice site: add a contact form",
          "type": "Last 15 min"
        },
        {
          "title": "Post-class: membership form + DOM tree",
          "page": "wk01/postclass/s2.html",
          "type": "Forms checklist"
        }
      ]
    }
  ]
});
