// Course structure: journey stages, session rhythm, assessments and the 12-week plan.
// Edit the data inside WPS.add(...). It is plain JSON: keep keys and strings in "double quotes"
// and no trailing commas. Loaded with a <script> tag, so the page works when opened straight from disk.
WPS.add("course", {
  "code": "COSC3060",
  "title": "Web Programming Studio",
  "mapping": {
    "version": 2,
    "updated": "2026-12-02",
    "label": "2 December 2026"
  },
  "format": "12 weeks, including the independent learning week and the demo and interview week",
  "hours": [
    {
      "value": "4 h",
      "label": "pre-class preparation a week"
    },
    {
      "value": "6 h",
      "label": "in class, two 3-hour sessions"
    },
    {
      "value": "6 h",
      "label": "self-regulated learning after class"
    }
  ],
  "journey": [
    {
      "stage": "learn",
      "name": "Learn",
      "levels": "Remember · Understand",
      "description": "Pre-class reading and a short lecture with live demo of the fundamentals."
    },
    {
      "stage": "rehearse",
      "name": "Rehearse",
      "levels": "Understand · Apply",
      "description": "Practice exercises in the session's learning lab, with live code editors."
    },
    {
      "stage": "apply",
      "name": "Apply",
      "levels": "Apply",
      "description": "Small applications that put several ideas together in one working piece."
    },
    {
      "stage": "extend",
      "name": "Extend",
      "levels": "Analyse · Evaluate · Create",
      "description": "Each student builds the idea into their own module of the group project."
    }
  ],
  "sessionRhythm": [
    {
      "when": "Before class",
      "title": "Pre-class reading",
      "description": "Short reading linked from the session's learning lab."
    },
    {
      "when": "Opening",
      "title": "Code quiz",
      "description": "A few questions built on real source code, then the questions students noted from the preview."
    },
    {
      "when": "Teach",
      "title": "Lecture and demo",
      "description": "The concept, shown working, step by step."
    },
    {
      "when": "Practise",
      "title": "Practice exercises",
      "description": "Guided exercises in the learning lab, from easy to harder."
    },
    {
      "when": "Apply",
      "title": "Application exercises",
      "description": "Advanced tasks and small applications."
    },
    {
      "when": "Last 15 min",
      "title": "My own project",
      "description": "Each student applies today's topic to their own work: a personal practice site in Weeks 1–3, their module of the group project from Week 5."
    },
    {
      "when": "After class",
      "title": "Build and check",
      "description": "Students build pages on their own and check them against a checklist or model solution."
    }
  ],
  "assessments": [
    {
      "task": 1,
      "title": "In-class test – HTML and CSS",
      "type": "Individual",
      "weight": 20,
      "when": "Week 4",
      "clos": [
        2,
        4
      ]
    },
    {
      "task": 2,
      "title": "Group project – Full-stack web application",
      "type": "Group",
      "weight": 20,
      "when": "Weeks 5–11",
      "clos": [
        1,
        2,
        3,
        4
      ]
    },
    {
      "task": 3,
      "title": "In-class test – Node.js and MongoDB",
      "type": "Individual",
      "weight": 30,
      "when": "Week 8",
      "clos": [
        2,
        3
      ]
    },
    {
      "task": 4,
      "title": "Project interview",
      "type": "Individual",
      "weight": 30,
      "when": "Week 12",
      "clos": [
        4,
        5
      ]
    }
  ],
  "weeks": [
    {
      "week": 1,
      "short": "HTML",
      "topics": "HTML 1: Structure & Content; Innovation · HTML 2: Document Object Model (DOM), Forms",
      "clos": [
        1,
        4
      ],
      "file": "weeks/week-01"
    },
    {
      "week": 2,
      "short": "CSS",
      "topics": "CSS 1: Syntax & Formatting; Internationalisation, Accessibility (ARIA)",
      "clos": [
        1,
        4
      ],
      "file": "weeks/week-02"
    },
    {
      "week": 3,
      "short": "Layout",
      "topics": "CSS 2: Page Layout; Wireframing; Accessibility (WCAG framework)",
      "clos": [
        4,
        5
      ],
      "file": "weeks/week-03"
    },
    {
      "week": 4,
      "short": "JS",
      "topics": "JavaScript: Fundamentals, Functions, Arrays, Objects, Interaction with the DOM; Project Ideation, Git Workflow",
      "clos": [
        1,
        4
      ],
      "milestone": "Task 1 test"
    },
    {
      "week": 5,
      "short": "JS APIs",
      "topics": "JavaScript: Forms & APIs",
      "clos": [
        1,
        2
      ],
      "milestone": "Task 2 starts"
    },
    {
      "week": 6,
      "short": "Node.js",
      "topics": "Introduction to Node.js",
      "clos": [
        1,
        5
      ]
    },
    {
      "week": 7,
      "short": "Indep.",
      "topics": "Independent Learning Week",
      "clos": [
        4
      ]
    },
    {
      "week": 8,
      "short": "MongoDB",
      "topics": "NoSQL Databases, MongoDB, Entity Relationships in NoSQL Databases",
      "clos": [
        3,
        5
      ],
      "milestone": "Task 3 test"
    },
    {
      "week": 9,
      "short": "Sessions",
      "topics": "Node.js with HTML APIs; Web Data Storage: Cookies and Sessions",
      "clos": [
        3,
        5
      ]
    },
    {
      "week": 10,
      "short": "Files",
      "topics": "Storage of External Files",
      "clos": [
        3,
        5
      ]
    },
    {
      "week": 11,
      "short": "Usability",
      "topics": "Usability Testing",
      "clos": [
        5
      ],
      "milestone": "Task 2 due"
    },
    {
      "week": 12,
      "short": "Demo",
      "topics": "Product Demonstration & Interview",
      "clos": [
        4
      ],
      "milestone": "Task 4 interview"
    }
  ],
  "bloom": {
    "levels": [
      {
        "id": "remember",
        "name": "Remember"
      },
      {
        "id": "understand",
        "name": "Understand"
      },
      {
        "id": "apply",
        "name": "Apply"
      },
      {
        "id": "analyse",
        "name": "Analyse"
      },
      {
        "id": "evaluate",
        "name": "Evaluate"
      },
      {
        "id": "create",
        "name": "Create"
      }
    ],
    "masteryFrom": "apply",
    "phases": [
      {
        "id": "preClass",
        "name": "Before class",
        "short": "Before"
      },
      {
        "id": "inClass",
        "name": "In class",
        "short": "In class"
      },
      {
        "id": "postClass",
        "name": "After class",
        "short": "After"
      }
    ]
  }
});
