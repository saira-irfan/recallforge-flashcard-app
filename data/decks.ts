import { Deck, DeckCategory, DifficultyLevel } from "@/types/flashcard";

export const DECK_CATEGORIES: DeckCategory[] = [
  "Cybersecurity",
  "Computer Science",
  "Web Development",
  "Mathematics",
  "Databases & Cloud",
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export function getCategoryCoverImage(category: DeckCategory): string {
  void category;
  return "/images/decks/custom-deck.svg";
}

export const INITIAL_DECKS: Deck[] = [
  {
    id: "network-security-essentials",
    title: "Network Security & Firewalls",
    description:
      "Master TCP/IP hardening, stateful inspection, IDS/IPS rules, and zero-trust network segmentation.",
    category: "Cybersecurity",
    difficulty: "Intermediate",
    estimatedMinutes: 12,
    author: "RecallForge",
    coverImage: "/images/decks/network-security-essentials.svg",
    tags: ["Firewall", "IDS/IPS", "TCP/IP", "Zero Trust"],
    cards: [
      {
        id: "ns-1",
        question: "What distinguishes a stateful firewall from a stateless packet filter?",
        answer:
          "A stateful firewall tracks active connection state tables (SYN/ACK/FIN) and evaluates packets in session context, whereas a stateless filter inspects each packet header in isolation.",
        hint: "Think about connection tracking tables.",
        tag: "Firewalls",
      },
      {
        id: "ns-2",
        question: "How does an IPS differ from an IDS during an active intrusion?",
        answer:
          "An IDS sits out-of-band and raises alerts on suspicious traffic, while an IPS sits inline and actively drops, blocks, or resets malicious packets in real time.",
        hint: "Detection vs. Prevention; out-of-band vs. inline.",
        tag: "Monitoring",
      },
      {
        id: "ns-3",
        question: "What is the purpose of a DMZ (Demilitarized Zone) in network architecture?",
        answer:
          "A DMZ isolates public-facing services (web, mail, DNS) from the internal corporate LAN so that compromising a public server does not grant direct access to internal assets.",
        hint: "Buffer zone between the internet and internal network.",
        tag: "Architecture",
      },
      {
        id: "ns-4",
        question: "Which attack floods a target with half-open TCP handshakes, and which defense mitigates it?",
        answer:
          "A TCP SYN Flood attack exhausts server connection queues; SYN cookies mitigate it by encoding state in the initial sequence number without allocating memory upfront.",
        hint: "Three-way handshake step 1.",
        tag: "Attacks",
      },
      {
        id: "ns-5",
        question: "What core principle defines Zero Trust Architecture?",
        answer:
          "Never trust, always verify — every user, device, and request must be explicitly authenticated, authorized, and encrypted regardless of network location.",
        hint: "No implicit trust inside the perimeter.",
        tag: "Zero Trust",
      },
      {
        id: "ns-6",
        question: "What port and protocol does SSH use by default for encrypted remote shell access?",
        answer: "TCP port 22.",
        hint: "Standard secure replacement for Telnet (port 23).",
        tag: "Protocols",
      },
    ],
  },
  {
    id: "cryptography-fundamentals",
    title: "Applied Cryptography",
    description:
      "Symmetric vs. asymmetric encryption, cryptographic hash properties, digital signatures, and TLS.",
    category: "Cybersecurity",
    difficulty: "Advanced",
    estimatedMinutes: 15,
    author: "RecallForge",
    coverImage: "/images/decks/cryptography-fundamentals.svg",
    tags: ["AES", "RSA", "SHA-256", "TLS"],
    cards: [
      {
        id: "cr-1",
        question: "Why does TLS use both asymmetric and symmetric cryptography?",
        answer:
          "Asymmetric crypto (like ECDHE/RSA) securely exchanges keys and authenticates peers, while symmetric crypto (like AES-GCM) encrypts bulk session data far more efficiently.",
        hint: "Speed vs. key distribution problem.",
        tag: "TLS",
      },
      {
        id: "cr-2",
        question: "Name the three core security properties of a cryptographic hash function.",
        answer:
          "Pre-image resistance (one-way), second pre-image resistance, and collision resistance.",
        hint: "Hard to invert, hard to match a given input, hard to find any two matching outputs.",
        tag: "Hashing",
      },
      {
        id: "cr-3",
        question: "Which key is used to create a digital signature, and which key verifies it?",
        answer:
          "The sender signs a message digest with their private key; anyone can verify it using the sender's public key.",
        hint: "Proves authenticity and non-repudiation.",
        tag: "Signatures",
      },
      {
        id: "cr-4",
        question: "What problem does adding a unique cryptographic salt solve when storing passwords?",
        answer:
          "Salting ensures identical passwords produce different hashes, defeating precomputed rainbow tables and hiding duplicate passwords across users.",
        hint: "Why rainbow tables fail.",
        tag: "Passwords",
      },
      {
        id: "cr-5",
        question: "Why is AES-GCM generally preferred over AES-ECB?",
        answer:
          "ECB leaks plaintext patterns because identical blocks encrypt identically; GCM provides both confidentiality (CTR mode) and integrity/authenticity (AEAD).",
        hint: "Penguin image problem + authenticated encryption.",
        tag: "Block Ciphers",
      },
      {
        id: "cr-6",
        question: "What does Forward Secrecy (PFS) guarantee in a key exchange?",
        answer:
          "Compromising a server's long-term private key later does not allow an attacker to decrypt past recorded sessions because ephemeral session keys are discarded.",
        hint: "Ephemeral Diffie-Hellman.",
        tag: "Key Exchange",
      },
    ],
  },
  {
    id: "owasp-web-security",
    title: "OWASP Top 10 & AppSec",
    description:
      "Recognize and remediate XSS, SQL injection, CSRF, SSRF, and broken access control.",
    category: "Cybersecurity",
    difficulty: "Intermediate",
    estimatedMinutes: 14,
    author: "RecallForge",
    coverImage: "/images/decks/owasp-web-security.svg",
    tags: ["OWASP", "XSS", "SQLi", "CSRF"],
    cards: [
      {
        id: "ow-1",
        question: "What is the primary defense against SQL Injection (SQLi)?",
        answer:
          "Parameterized queries (prepared statements), which separate SQL code structure from user-supplied data values.",
        hint: "Never concatenate raw input into SQL strings.",
        tag: "SQLi",
      },
      {
        id: "ow-2",
        question: "How do Stored XSS and Reflected XSS differ?",
        answer:
          "Stored XSS persists the malicious payload in a database and executes for every viewer, while Reflected XSS bounces the payload immediately from a request parameter.",
        hint: "Database persistence vs. single-request reflection.",
        tag: "XSS",
      },
      {
        id: "ow-3",
        question: "Which cookie attribute helps prevent Cross-Site Scripting from reading session cookies?",
        answer:
          "HttpOnly, which blocks client-side JavaScript (`document.cookie`) from accessing the cookie.",
        hint: "Not `Secure` or `SameSite`.",
        tag: "Cookies",
      },
      {
        id: "ow-4",
        question: "How do SameSite cookies and anti-CSRF tokens defend against CSRF?",
        answer:
          "SameSite=Lax/Strict restricts cross-origin cookie transmission, and anti-CSRF tokens require an unpredictable secret value a third-party site cannot read.",
        hint: "Preventing forged cross-origin state changes.",
        tag: "CSRF",
      },
      {
        id: "ow-5",
        question: "What is IDOR (Insecure Direct Object Reference)?",
        answer:
          "A broken access control flaw where an application exposes an internal identifier (e.g., `/orders/1042`) without verifying the authenticated user owns that resource.",
        hint: "Changing an ID in the URL to view someone else's data.",
        tag: "Access Control",
      },
      {
        id: "ow-6",
        question: "What is Server-Side Request Forgery (SSRF)?",
        answer:
          "A vulnerability where an attacker tricks the server into making HTTP requests to unintended internal services, localhost ports, or cloud metadata endpoints.",
        hint: "Pivoting through the server's network access.",
        tag: "SSRF",
      },
    ],
  },
  {
    id: "linux-cli-hardening",
    title: "Linux CLI & System Hardening",
    description:
      "Permissions, systemd services, process inspection, SSH keys, and log auditing on Linux.",
    category: "Cybersecurity",
    difficulty: "Beginner",
    estimatedMinutes: 10,
    author: "RecallForge",
    coverImage: "/images/decks/linux-cli-hardening.svg",
    tags: ["Linux", "Permissions", "Bash", "SSH"],
    cards: [
      {
        id: "lx-1",
        question: "What permissions does `chmod 750 script.sh` assign?",
        answer:
          "Owner gets read/write/execute (7), group gets read/execute (5), and others get no permissions (0).",
        hint: "r=4, w=2, x=1.",
        tag: "Permissions",
      },
      {
        id: "lx-2",
        question: "Which command lists active listening TCP/UDP sockets faster than netstat?",
        answer: "`ss -tulnp` (Socket Statistics).",
        hint: "Two-letter replacement for netstat.",
        tag: "Networking",
      },
      {
        id: "lx-3",
        question: "Where are authentication and sudo logs typically stored on Debian/Ubuntu?",
        answer: "`/var/log/auth.log` (or via `journalctl -u ssh`).",
        hint: "Inside `/var/log/`.",
        tag: "Logging",
      },
      {
        id: "lx-4",
        question: "Why should `PermitRootLogin no` and `PasswordAuthentication no` be set in `sshd_config`?",
        answer:
          "They block direct root login and password brute-force attempts, requiring key-based authentication and least-privilege sudo escalation.",
        hint: "SSH hardening best practices.",
        tag: "SSH",
      },
      {
        id: "lx-5",
        question: "What does the sticky bit (`+t`, e.g., `1777` on `/tmp`) do on a directory?",
        answer:
          "It ensures users can only delete or rename files they own inside that shared directory, even if the directory itself is world-writable.",
        hint: "Used on `/tmp`.",
        tag: "Filesystem",
      },
      {
        id: "lx-6",
        question: "What is the purpose of `sudo -l` during security auditing?",
        answer:
          "It lists the commands the current user is permitted (or forbidden) to run via `sudo`.",
        hint: "Privilege escalation check.",
        tag: "Privileges",
      },
    ],
  },
  {
    id: "data-structures-algorithms",
    title: "Data Structures & Big-O",
    description:
      "Time and space complexity, trees, heaps, hash maps, and graph traversal algorithms.",
    category: "Computer Science",
    difficulty: "Intermediate",
    estimatedMinutes: 14,
    author: "RecallForge",
    coverImage: "/images/decks/data-structures-algorithms.svg",
    tags: ["Big-O", "Trees", "Graphs", "Hash Maps"],
    cards: [
      {
        id: "ds-1",
        question: "What is the average and worst-case lookup time complexity of a hash table?",
        answer:
          "Average case is O(1); worst case is O(n) when many keys collide into the same bucket.",
        hint: "Constant on average, linear on total collision.",
        tag: "Hash Tables",
      },
      {
        id: "ds-2",
        question: "Which traversal of a Binary Search Tree (BST) yields keys in sorted ascending order?",
        answer: "In-order traversal (Left → Root → Right).",
        hint: "Visit left subtree before current node.",
        tag: "Trees",
      },
      {
        id: "ds-3",
        question: "Which data structure powers Breadth-First Search (BFS) vs. Depth-First Search (DFS)?",
        answer:
          "BFS uses a Queue (FIFO) to explore level by level; DFS uses a Stack (LIFO) or recursion.",
        hint: "Level-order vs. deep branch exploration.",
        tag: "Graphs",
      },
      {
        id: "ds-4",
        question: "What is the time complexity of building a binary heap from an unsorted array of n elements?",
        answer: "O(n) using bottom-up heapify (Floyd's algorithm).",
        hint: "Faster than n insertions of O(log n).",
        tag: "Heaps",
      },
      {
        id: "ds-5",
        question: "Why can't Dijkstra's algorithm handle graphs with negative edge weights?",
        answer:
          "Dijkstra greedily finalizes the closest unvisited vertex assuming path costs never decrease later, which fails if a negative edge shortens a finalized path.",
        hint: "Greedy assumption breaks; use Bellman-Ford instead.",
        tag: "Shortest Path",
      },
      {
        id: "ds-6",
        question: "What is the space complexity of Merge Sort on an array of size n?",
        answer: "O(n) auxiliary space for the temporary merge arrays.",
        hint: "Not an in-place sort.",
        tag: "Sorting",
      },
    ],
  },
  {
    id: "operating-systems-core",
    title: "Operating Systems & Concurrency",
    description:
      "Processes vs. threads, CPU scheduling, deadlocks, virtual memory, and page replacement.",
    category: "Computer Science",
    difficulty: "Advanced",
    estimatedMinutes: 15,
    author: "RecallForge",
    coverImage: "/images/decks/operating-systems-core.svg",
    tags: ["Threads", "Deadlock", "Paging", "Scheduling"],
    cards: [
      {
        id: "os-1",
        question: "What is the main difference between a process and a thread?",
        answer:
          "Processes have isolated virtual address spaces, whereas threads within the same process share code, heap, and open files while keeping separate stacks and registers.",
        hint: "Memory isolation vs. shared address space.",
        tag: "Processes",
      },
      {
        id: "os-2",
        question: "State the four Coffman conditions required for a deadlock to occur.",
        answer:
          "Mutual exclusion, Hold and wait, No preemption, and Circular wait.",
        hint: "Breaking any one prevents deadlock.",
        tag: "Deadlock",
      },
      {
        id: "os-3",
        question: "What does the TLB (Translation Lookaside Buffer) accelerate?",
        answer:
          "Virtual-to-physical memory address translation by caching recent page table entries inside the MMU.",
        hint: "Hardware cache for page tables.",
        tag: "Virtual Memory",
      },
      {
        id: "os-4",
        question: "What is thrashing in virtual memory management?",
        answer:
          "A state where the system spends more time swapping pages between RAM and disk than executing instructions because active working sets exceed physical RAM.",
        hint: "Excessive page faults.",
        tag: "Paging",
      },
      {
        id: "os-5",
        question: "How does a mutex differ from a binary semaphore?",
        answer:
          "A mutex enforces ownership (only the locking thread can unlock it), whereas a semaphore is a signaling mechanism that any thread can increment/signal.",
        hint: "Lock ownership vs. signaling.",
        tag: "Synchronization",
      },
      {
        id: "os-6",
        question: "Why does Round-Robin scheduling prevent starvation?",
        answer:
          "Every ready process receives a fixed CPU time quantum in cyclic order, guaranteeing bounded wait time.",
        hint: "Time-sharing fairness.",
        tag: "Scheduling",
      },
    ],
  },
  {
    id: "computer-networks-tcpip",
    title: "Computer Networks & OSI Layers",
    description:
      "OSI 7-layer model, DNS resolution, ARP, HTTP/2 vs HTTP/3, and subnetting concepts.",
    category: "Computer Science",
    difficulty: "Beginner",
    estimatedMinutes: 11,
    author: "RecallForge",
    coverImage: "/images/decks/computer-networks-tcpip.svg",
    tags: ["OSI", "DNS", "ARP", "QUIC"],
    cards: [
      {
        id: "cn-1",
        question: "Which OSI layer handles logical IP addressing and packet routing?",
        answer: "Layer 3 — the Network Layer.",
        hint: "Routers operate primarily at this layer.",
        tag: "OSI Model",
      },
      {
        id: "cn-2",
        question: "What does ARP (Address Resolution Protocol) resolve?",
        answer: "It maps a known local IPv4 address to its corresponding Layer 2 MAC address.",
        hint: "IP → MAC on a local LAN.",
        tag: "Protocols",
      },
      {
        id: "cn-3",
        question: "How does HTTP/3 eliminate TCP head-of-line blocking?",
        answer:
          "HTTP/3 runs over QUIC (built on UDP), multiplexing independent streams so packet loss in one stream does not stall other streams.",
        hint: "Uses UDP + QUIC.",
        tag: "HTTP",
      },
      {
        id: "cn-4",
        question: "How many usable host IP addresses exist in a `/26` IPv4 subnet?",
        answer: "62 usable host addresses ($2^6 - 2 = 64 - 2$).",
        hint: "32 - 26 = 6 host bits; subtract network and broadcast.",
        tag: "Subnetting",
      },
      {
        id: "cn-5",
        question: "What is the role of a DNS recursive resolver?",
        answer:
          "It queries root, TLD, and authoritative nameservers on behalf of a client and caches the final IP answer.",
        hint: "Does the full lookup chain for your browser.",
        tag: "DNS",
      },
      {
        id: "cn-6",
        question: "Why does TCP use flow control (sliding window) separately from congestion control?",
        answer:
          "Flow control protects the receiver from buffer overflow (rwnd), whereas congestion control protects the intermediate network from overload (cwnd).",
        hint: "Receiver capacity vs. network capacity.",
        tag: "TCP",
      },
    ],
  },
  {
    id: "software-engineering-design",
    title: "Software Design & SOLID",
    description:
      "SOLID principles, design patterns, clean architecture, and automated testing pyramids.",
    category: "Computer Science",
    difficulty: "Intermediate",
    estimatedMinutes: 12,
    author: "RecallForge",
    coverImage: "/images/decks/software-engineering-design.svg",
    tags: ["SOLID", "Patterns", "Testing", "Clean Code"],
    cards: [
      {
        id: "se-1",
        question: "What does the Open/Closed Principle (OCP) state?",
        answer:
          "Software entities should be open for extension, but closed for modification — add new behavior via new implementations rather than altering tested code.",
        hint: "The 'O' in SOLID.",
        tag: "SOLID",
      },
      {
        id: "se-2",
        question: "Explain Dependency Inversion in one sentence.",
        answer:
          "High-level modules should depend on abstractions (interfaces) rather than concrete low-level implementations.",
        hint: "The 'D' in SOLID.",
        tag: "SOLID",
      },
      {
        id: "se-3",
        question: "When should you use the Strategy pattern?",
        answer:
          "When you need to swap among multiple interchangeable algorithms or behaviors at runtime without large conditional chains.",
        hint: "Encapsulate family of algorithms.",
        tag: "Patterns",
      },
      {
        id: "se-4",
        question: "What does the Testing Pyramid recommend about unit vs. end-to-end tests?",
        answer:
          "Write many fast, isolated unit tests at the base, a moderate layer of integration tests, and a focused set of slower end-to-end tests at the top.",
        hint: "Fast feedback at the bottom.",
        tag: "Testing",
      },
      {
        id: "se-5",
        question: "What is the difference between Coupling and Cohesion?",
        answer:
          "Cohesion measures how closely responsibilities inside a single module belong together (aim for high); coupling measures how tightly modules depend on each other (aim for low).",
        hint: "High cohesion, low coupling.",
        tag: "Architecture",
      },
      {
        id: "se-6",
        question: "What problem does the Adapter pattern solve?",
        answer:
          "It converts the interface of an existing class into another interface that client code expects, allowing incompatible components to work together.",
        hint: "Like a power plug converter.",
        tag: "Patterns",
      },
    ],
  },
  {
    id: "nextjs-app-router",
    title: "Next.js 16 & App Router",
    description:
      "Server vs. Client Components, dynamic routes, metadata, loading states, and Next.js rendering.",
    category: "Web Development",
    difficulty: "Intermediate",
    estimatedMinutes: 12,
    author: "RecallForge",
    coverImage: "/images/decks/nextjs-app-router.svg",
    tags: ["Next.js 16", "App Router", "RSC", "React 19"],
    cards: [
      {
        id: "nx-1",
        question: "By default, are components inside the Next.js `app/` directory Server or Client Components?",
        answer:
          "Server Components — they render on the server and ship zero component JavaScript to the browser unless `'use client'` is added.",
        hint: "Default behavior in App Router.",
        tag: "RSC",
      },
      {
        id: "nx-2",
        question: "When MUST you add the `'use client'` directive at the top of a file?",
        answer:
          "When the component uses React state/lifecycle hooks (`useState`, `useEffect`), browser-only APIs (`window`, `localStorage`), or interactive event handlers (`onClick`, `onChange`).",
        hint: "Interactivity and browser hooks.",
        tag: "Client Components",
      },
      {
        id: "nx-3",
        question: "How do you trigger a 404 page from a dynamic route like `app/decks/[id]/page.tsx`?",
        answer:
          "Call `notFound()` from `next/navigation`, which renders the nearest `not-found.tsx` boundary.",
        hint: "Function imported from `next/navigation`.",
        tag: "Routing",
      },
      {
        id: "nx-4",
        question: "Why should `next/image` be used instead of a plain HTML `<img>` tag?",
        answer:
          "`next/image` automatically prevents Cumulative Layout Shift (CLS) via explicit dimensions, optimizes formats/sizing, and supports lazy loading.",
        hint: "Performance and layout stability.",
        tag: "Optimization",
      },
      {
        id: "nx-5",
        question: "How do you set dynamic page titles for routes like `/decks/[id]`?",
        answer:
          "Export an async `generateMetadata` function from the Server Component `page.tsx` that reads `params` and returns a `Metadata` object.",
        hint: "Server-only metadata API.",
        tag: "Metadata",
      },
      {
        id: "nx-6",
        question: "What file creates an automatic Suspense fallback UI while a route segment loads?",
        answer: "`loading.tsx` inside the route segment folder.",
        hint: "Special App Router convention file.",
        tag: "Conventions",
      },
    ],
  },
  {
    id: "typescript-type-system",
    title: "TypeScript Type System",
    description:
      "Interfaces, union types, generics, type narrowing, utility types, and strict props typing.",
    category: "Web Development",
    difficulty: "Intermediate",
    estimatedMinutes: 11,
    author: "RecallForge",
    coverImage: "/images/decks/typescript-type-system.svg",
    tags: ["TypeScript", "Generics", "Narrowing", "Utility Types"],
    cards: [
      {
        id: "ts-1",
        question: "How does `unknown` differ from `any` in TypeScript?",
        answer:
          "`any` disables type checking completely, whereas `unknown` forces you to narrow or verify the type before accessing properties or calling methods.",
        hint: "Type-safe top type.",
        tag: "Primitives",
      },
      {
        id: "ts-2",
        question: "What does `Partial<Deck>` produce?",
        answer:
          "A new type where every property of `Deck` becomes optional (`?`), useful for update payloads or patch helpers.",
        hint: "Built-in utility type.",
        tag: "Utility Types",
      },
      {
        id: "ts-3",
        question: "What is a discriminated union in TypeScript?",
        answer:
          "A union of object types sharing a common literal property (like `status: 'loading' | 'success' | 'error'`) that lets TypeScript narrow fields reliably in `switch`/`if` blocks.",
        hint: "Tagged union pattern.",
        tag: "Narrowing",
      },
      {
        id: "ts-4",
        question: "What does `Record<string, number>` represent?",
        answer:
          "An object type whose property keys are `string` and whose values are `number`.",
        hint: "Key-value map utility type.",
        tag: "Utility Types",
      },
      {
        id: "ts-5",
        question: "Why are generics (`<T>`) useful in reusable React components or helpers?",
        answer:
          "Generics preserve the exact caller-supplied type across inputs and outputs without falling back to `any`.",
        hint: "Type parameters.",
        tag: "Generics",
      },
      {
        id: "ts-6",
        question: "What is the purpose of `as const` on an array or object literal?",
        answer:
          "It marks properties `readonly` and narrows literals to their exact constant values rather than widening to `string` or `number`.",
        hint: "Const assertion.",
        tag: "Inference",
      },
    ],
  },
  {
    id: "tailwind-responsive-ui",
    title: "Tailwind CSS & Responsive UI",
    description:
      "Mobile-first breakpoints, Flexbox vs. Grid layouts, accessibility, and design tokens.",
    category: "Web Development",
    difficulty: "Beginner",
    estimatedMinutes: 9,
    author: "RecallForge",
    coverImage: "/images/decks/tailwind-responsive-ui.svg",
    tags: ["Tailwind", "Responsive", "Flexbox", "Grid"],
    cards: [
      {
        id: "tw-1",
        question: "What width does Tailwind's `md:` breakpoint apply at?",
        answer: "768px and wider (`@media (min-width: 768px)`), following a mobile-first cascade.",
        hint: "Tablet breakpoint.",
        tag: "Breakpoints",
      },
      {
        id: "tw-2",
        question: "In `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, how many columns render on a 375px phone?",
        answer: "1 column (`grid-cols-1`), because 375px is below the `md` (768px) threshold.",
        hint: "Mobile-first default.",
        tag: "Grid",
      },
      {
        id: "tw-3",
        question: "What is the difference between `gap-4` and `space-y-4`?",
        answer:
          "`gap-4` adds spacing between Flex/Grid items in both rows and columns cleanly without margin collapse; `space-y-4` adds `margin-top` to every child except the first.",
        hint: "Flex/Grid gap vs. child margins.",
        tag: "Spacing",
      },
      {
        id: "tw-4",
        question: "Why use `focus-visible:ring-2` instead of `outline-none` alone on buttons?",
        answer:
          "`focus-visible` shows a clear keyboard focus ring for accessibility while keeping mouse clicks visually clean.",
        hint: "Keyboard accessibility.",
        tag: "A11y",
      },
      {
        id: "tw-5",
        question: "What does `line-clamp-2` do on a card description?",
        answer:
          "It truncates text after 2 lines with an ellipsis (`...`), keeping card grid heights uniform.",
        hint: "Multi-line truncation.",
        tag: "Typography",
      },
      {
        id: "tw-6",
        question: "How does `sr-only` help screen reader accessibility?",
        answer:
          "It hides an element visually while keeping it readable by assistive technologies like screen readers.",
        hint: "Screen-reader only.",
        tag: "A11y",
      },
    ],
  },
  {
    id: "react-19-state-patterns",
    title: "React 19 State & Hooks",
    description:
      "Controlled components, lifting state up, Context API, keys in lists, and immutable updates.",
    category: "Web Development",
    difficulty: "Beginner",
    estimatedMinutes: 10,
    author: "RecallForge",
    coverImage: "/images/decks/react-19-state-patterns.svg",
    tags: ["React 19", "useState", "Context", "Forms"],
    cards: [
      {
        id: "rc-1",
        question: "Why should you avoid using array index as `key` in dynamic `.map()` lists?",
        answer:
          "If items are filtered, reordered, or inserted, array indices shift and cause React to reuse wrong DOM/component state.",
        hint: "Identity stability across renders.",
        tag: "Lists",
      },
      {
        id: "rc-2",
        question: "What makes a form input a 'controlled component' in React?",
        answer:
          "Its displayed `value` is bound to React state and every change updates state via `onChange`, making React the single source of truth.",
        hint: "`value` + `onChange`.",
        tag: "Forms",
      },
      {
        id: "rc-3",
        question: "Why must state updates on arrays or objects be immutable (e.g., `[...arr, item]`)?",
        answer:
          "React compares object references (`Object.is`); mutating an array in place keeps the same reference and skips re-rendering.",
        hint: "Reference equality check.",
        tag: "State",
      },
      {
        id: "rc-4",
        question: "When should you lift state up to a parent component or Context?",
        answer:
          "When two or more sibling components or separate routes need to read and synchronize the same piece of state.",
        hint: "Shared single source of truth.",
        tag: "Architecture",
      },
      {
        id: "rc-5",
        question: "When is derived state better computed during render instead of stored in `useState`?",
        answer:
          "Whenever a value can be calculated directly from existing props or state (such as filtered lists or mastery percentage), avoiding out-of-sync bugs.",
        hint: "Compute `filteredDecks` inline instead of duplicating state.",
        tag: "Best Practices",
      },
      {
        id: "rc-6",
        question: "What happens if you call `setCount(count + 1)` twice in one event handler vs `setCount(c => c + 1)`?",
        answer:
          "`count + 1` reads the stale snapshot twice (+1 total), while updater functions `c => c + 1` queue sequentially (+2 total).",
        hint: "Functional state updater.",
        tag: "Hooks",
      },
    ],
  },
  {
    id: "discrete-mathematics",
    title: "Discrete Mathematics & Logic",
    description:
      "Propositional logic, De Morgan's laws, sets, relations, combinatorics, and modular arithmetic.",
    category: "Mathematics",
    difficulty: "Intermediate",
    estimatedMinutes: 13,
    author: "RecallForge",
    coverImage: "/images/decks/discrete-mathematics.svg",
    tags: ["Logic", "Sets", "Modulo", "Combinatorics"],
    cards: [
      {
        id: "dm-1",
        question: "State De Morgan's Laws for logical propositions P and Q.",
        answer: "¬(P ∧ Q) ≡ (¬P) ∨ (¬Q), and ¬(P ∨ Q) ≡ (¬P) ∧ (¬Q).",
        hint: "Flip AND/OR when distributing negation.",
        tag: "Logic",
      },
      {
        id: "dm-2",
        question: "When is the implication `P → Q` false?",
        answer: "Only when P is true and Q is false.",
        hint: "False hypothesis always makes implication true.",
        tag: "Logic",
      },
      {
        id: "dm-3",
        question: "What are the three properties of an equivalence relation?",
        answer: "Reflexive, Symmetric, and Transitive.",
        hint: "RST properties.",
        tag: "Relations",
      },
      {
        id: "dm-4",
        question: "How many subsets does a set with n elements have (the power set size)?",
        answer: "$2^n$ subsets (including the empty set and the set itself).",
        hint: "Each element is either in or out.",
        tag: "Sets",
      },
      {
        id: "dm-5",
        question: "What condition guarantees an integer `a` has a modular multiplicative inverse mod `m`?",
        answer: "`gcd(a, m) = 1` (they must be coprime).",
        hint: "Used heavily in RSA key generation.",
        tag: "Number Theory",
      },
      {
        id: "dm-6",
        question: "State the Pigeonhole Principle.",
        answer:
          "If n + 1 objects are placed into n boxes, at least one box must contain at least two objects.",
        hint: "Guarantees hash collisions exist.",
        tag: "Combinatorics",
      },
    ],
  },
  {
    id: "probability-statistics",
    title: "Probability & Bayes' Theorem",
    description:
      "Conditional probability, Bayes' rule, expected value, variance, and normal distributions.",
    category: "Mathematics",
    difficulty: "Intermediate",
    estimatedMinutes: 12,
    author: "RecallForge",
    coverImage: "/images/decks/probability-statistics.svg",
    tags: ["Bayes", "Variance", "Distributions", "Conditional"],
    cards: [
      {
        id: "ps-1",
        question: "Write Bayes' Theorem for P(A | B).",
        answer: "P(A | B) = [P(B | A) · P(A)] / P(B).",
        hint: "Updates prior probability with new evidence.",
        tag: "Bayes",
      },
      {
        id: "ps-2",
        question: "How do mutually exclusive events differ from independent events?",
        answer:
          "Mutually exclusive events cannot happen together (P(A ∩ B) = 0); independent events satisfy P(A ∩ B) = P(A)·P(B).",
        hint: "Non-zero probability mutually exclusive events are actually dependent!",
        tag: "Events",
      },
      {
        id: "ps-3",
        question: "What does Linearity of Expectation state?",
        answer:
          "E[X + Y] = E[X] + E[Y] ALWAYS holds, even when random variables X and Y are dependent.",
        hint: "No independence required for expectations.",
        tag: "Expectation",
      },
      {
        id: "ps-4",
        question: "What is the relationship between Variance and Standard Deviation?",
        answer:
          "Standard deviation σ is the square root of Variance (σ²), putting dispersion back into the original units.",
        hint: "Square root of average squared deviation.",
        tag: "Dispersion",
      },
      {
        id: "ps-5",
        question: "Roughly what percentage of values lie within ±2 standard deviations in a Normal distribution?",
        answer: "Approximately 95% (68–95–99.7 empirical rule).",
        hint: "Empirical rule middle figure.",
        tag: "Distributions",
      },
      {
        id: "ps-6",
        question: "What does a p-value represent in hypothesis testing?",
        answer:
          "The probability of observing data at least as extreme as the sample result assuming the null hypothesis is true.",
        hint: "Not the probability that the null hypothesis is true.",
        tag: "Inference",
      },
    ],
  },
  {
    id: "sql-relational-databases",
    title: "SQL & Relational Databases",
    description:
      "Joins, ACID transactions, normalization (1NF–3NF), B-tree indexes, and query tuning.",
    category: "Databases & Cloud",
    difficulty: "Beginner",
    estimatedMinutes: 11,
    author: "RecallForge",
    coverImage: "/images/decks/sql-relational-databases.svg",
    tags: ["SQL", "ACID", "Indexes", "Normalization"],
    cards: [
      {
        id: "db-1",
        question: "What do the four letters in ACID stand for?",
        answer: "Atomicity, Consistency, Isolation, and Durability.",
        hint: "Guarantees reliable database transactions.",
        tag: "Transactions",
      },
      {
        id: "db-2",
        question: "How does `INNER JOIN` differ from `LEFT JOIN`?",
        answer:
          "`INNER JOIN` returns only rows with matching keys in both tables; `LEFT JOIN` returns all rows from the left table and `NULL` for unmatched right-side columns.",
        hint: "Preserving unmatched left rows.",
        tag: "Joins",
      },
      {
        id: "db-3",
        question: "What is the trade-off of adding many indexes to a heavily written table?",
        answer:
          "Indexes speed up `SELECT` reads dramatically, but slow down `INSERT`, `UPDATE`, and `DELETE` operations because every index must also be updated.",
        hint: "Read speed vs. write overhead.",
        tag: "Indexing",
      },
      {
        id: "db-4",
        question: "What rule defines Third Normal Form (3NF)?",
        answer:
          "The table is in 2NF and has no transitive dependencies — every non-key attribute depends only on the primary key.",
        hint: "The key, the whole key, and nothing but the key.",
        tag: "Normalization",
      },
      {
        id: "db-5",
        question: "Why use `HAVING` instead of `WHERE` in an aggregate SQL query?",
        answer:
          "`WHERE` filters individual rows before grouping, whereas `HAVING` filters grouped results after `GROUP BY` and aggregate functions like `COUNT()`.",
        hint: "Pre-group vs. post-group filtering.",
        tag: "Queries",
      },
      {
        id: "db-6",
        question: "What is a foreign key constraint?",
        answer:
          "A column (or set of columns) referencing a primary/unique key in another table to enforce referential integrity.",
        hint: "Prevents orphaned child records.",
        tag: "Schema",
      },
    ],
  },
  {
    id: "cloud-devops-docker",
    title: "Cloud, Docker & CI/CD",
    description:
      "Containers vs. VMs, Dockerfiles, Kubernetes pods, CI/CD pipelines, and cloud security.",
    category: "Databases & Cloud",
    difficulty: "Intermediate",
    estimatedMinutes: 12,
    author: "RecallForge",
    coverImage: "/images/decks/cloud-devops-docker.svg",
    tags: ["Docker", "CI/CD", "Cloud", "IAM"],
    cards: [
      {
        id: "cd-1",
        question: "How do Docker containers differ from Virtual Machines (VMs)?",
        answer:
          "VMs virtualize full hardware and run separate guest OS kernels, whereas containers share the host OS kernel and isolate processes via namespaces and cgroups.",
        hint: "Shared kernel vs. guest OS per instance.",
        tag: "Containers",
      },
      {
        id: "cd-2",
        question: "What is the difference between a Docker `image` and a `container`?",
        answer:
          "An image is an immutable read-only blueprint/template; a container is a live, running (or stopped) instance created from that image.",
        hint: "Class vs. Object analogy.",
        tag: "Docker",
      },
      {
        id: "cd-3",
        question: "What does Continuous Integration (CI) automatically do on every Git push?",
        answer:
          "It checks out code, installs dependencies, and runs automated linting, unit tests, and production builds to catch regressions early.",
        hint: "Automated build + test verification.",
        tag: "CI/CD",
      },
      {
        id: "cd-4",
        question: "What is the Principle of Least Privilege in Cloud IAM?",
        answer:
          "Grant every user, role, or microservice only the minimal permissions and resources required to perform its intended task.",
        hint: "Minimize blast radius of compromised credentials.",
        tag: "Cloud Security",
      },
      {
        id: "cd-5",
        question: "Why should secrets like API keys never be baked into a Dockerfile or Git repository?",
        answer:
          "Image layers and Git history persist secrets forever; secrets should be injected at runtime via environment variables or a secret manager.",
        hint: "Runtime injection vs. build-time baking.",
        tag: "Secrets",
      },
      {
        id: "cd-6",
        question: "What is a Reverse Proxy (e.g., Nginx or Vercel Edge) used for in web deployments?",
        answer:
          "It terminates TLS/HTTPS, caches static assets, load-balances traffic, and forwards requests to backend application servers.",
        hint: "Sits in front of app servers.",
        tag: "Infrastructure",
      },
    ],
  },
];

export function getDeckById(id: string): Deck | undefined {
  return INITIAL_DECKS.find((deck) => deck.id === id);
}
