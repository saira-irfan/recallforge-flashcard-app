#  RecallForge — Flashcard Study App

> **CS4032 Web Programming — Assignment 3: Next.js Frontend (Fall 2026)**

| | |
| --- | --- |
| **Group** | G24 |
| **Topic** | #24 — Flashcard Study App (Education) |
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS |

---

## Group Members

| # | Name | Roll Number | Role |
| :-: | --- | --- | --- |
| 1 | Fatima Azhar | 24I-2088 | Group Leader |
| 2 | Saira Irfan | 24I-2125 | Member |
| 3 | Esha Aslam | 24I-2097 | Member |

---

##  About the App

**RecallForge** is a flashcard study app built on **active recall**. Students browse 16 decks covering cybersecurity, computer science, web development, mathematics and databases. They flip cards to check answers and mark each card as **Known** or **Needs Review**, and their progress is tracked across decks. Students can also create their own decks through a validated form. All data is typed mock data kept in React state, and the app has no backend.

---

##  How to Run

```bash
npm install
npm run dev
```

Then open **http://localhost:3000**.

To check the production build:

```bash
npm run build
```

---

##  Routes

| Route | What it shows |
| --- | --- |
| `/` | Home: hero section, library stats, featured decks and how active recall works |
| `/decks` | All decks, with search, category and difficulty filters, and sorting |
| `/decks/[id]` | **Dynamic route:** study a deck with card flip, hints, Known / Needs Review, shuffle and review-only mode |
| `/progress` | Progress dashboard: known vs. review counts, daily goal, saved decks, reset |
| `/create` | Create Deck form with controlled inputs and validation errors |
| `/about` | About active recall and the app's Server vs. Client architecture |
| `404` | Custom not-found page for unknown routes or invalid deck IDs |

`loading.tsx` is included for `/decks` and `/decks/[id]`.

---

## Team Contribution

| Member | Pages | Components & Data |
| --- | --- | --- |
| **Fatima Azhar** | `layout.tsx`, Home, About | `Navbar`, `Footer`, `Button`, `StatCard`, deck cover images |
| **Saira Irfan** | Decks listing, Deck detail `[id]`, both `loading.tsx`, `not-found.tsx` | `DeckCard`, `DeckExplorer`, `SearchFilterBar`, `Badge`, `data/decks.ts`, `types/flashcard.ts` |
| **Esha Aslam** | Progress, Create Deck | `StudyProvider`, `FlashcardViewer`, `CreateDeckForm`, `ProgressDashboard`, `ProgressBar`, `Modal` |

---

## 🔗 Links

- **GitHub Repository:** https://github.com/saira-irfan/recallforge-flashcard-app
- **Video Demo:** https://drive.google.com/file/d/1gRc3YrJLF9f3_l59yAyh_o5diR0lj-1O/view?usp=drive_link
- **Live Demo :** (https://flashcardstudyapp.netlify.app)

---

##  AI Tools Used

- **Antigravity (main assistant):** We used it alongside our own coding to speed up repetitive work, such as setting up components, writing mock flashcard data and suggesting Tailwind styling.
- **Claude (small help):** We used it occasionally to check our work against the assignment requirements and to help fix a few bugs, such as images not loading.

**Our own effort:** We planned the app ourselves, including the topic, pages, routes and features. We split the work between the three of us and connected the pages and components. We decided which parts needed to be Client Components and tested every page on mobile and desktop. We reviewed and changed AI suggestions before using them, and each member understands and can explain the code they present.
