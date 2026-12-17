// All portfolio content lives here. Taken from thegoddo.me.
window.PORTFOLIO = {
  name: { first: "Biswajit", last: "Shaw" },
  role: "Software engineer building AI products with LLMs, RAG, agents and MCP",
  // Quiet line in the bottom-left corner (hidden on phones)
  location: "Python · TypeScript · LangGraph · Next.js · AWS",

  // Painted koi images. While this list is empty, the koi are drawn in code instead.
  // Each image: PNG, transparent background, fish perfectly straight, head pointing RIGHT,
  // cropped tight from tail tip to nose, body centerline at the vertical middle (about 2:1).
  // To add a fish: save Gemini's green-background image, then run
  //   py tools/make_sprite.py images/source/<file>.png images/koi-N.png   (add --flip if the head points left)
  // Then save it as WebP (quality 88, about 6x smaller), list that here, and preload it in index.html.
  koi: [
    { src: "images/koi-1.webp" },        // kohaku (top-down)
    { src: "images/koi-2-ogon.webp" },   // gold with red crown (side view)
    { src: "images/koi-3-showa.webp" },  // showa (side view)
  ],

  about: {
    paragraphs: [
      "I'm a software engineer on AI products at Figital Labs. I benchmarked alternative AI models for AI Guru (100K+ users) and helped change model selection, cutting AI costs by about 60%. I also built an MCP server that lets coding agents read and update tasks in our HRMS, and a WebRTC link for real-time AI voice sessions that survives network drops.",
      "Outside work I build AI systems, like an incident investigator that has to cite real log lines, train small models from scratch in PyTorch and publish them on Hugging Face, and contribute to open source: I have a merged fix in the React Compiler, and open PRs to React DevTools and CS50's check50. Before Figital I built REST APIs at Digidunia that generate media profile pages from YouTube and Google Maps data."
    ],
    facts: [
      { label: "Now", value: "Software Engineer (AI Products), Figital Labs, Jun 2026 – present" },
      { label: "Open source", value: "React Compiler (Meta), PR #38549 merged, Dec 2026, fixes a crash when a file shadows Symbol" },
      { label: "", value: "React Compiler, PR #38714 (open), the same fix for TypeScript and Flow enums" },
      { label: "", value: "React DevTools, PR #36897 (open), shared Canvas rendering engine" },
      { label: "", value: "CS50 check50, PR #398 (open), time and memory tracking, Jun 2026" },
      { label: "Before", value: "Software Engineering Intern, Digidunia, Jun – Dec 2025" },
      { label: "", value: "Data Annotator, RMSI, Feb – May 2024" },
      { label: "Education", value: "MCA, LNCT Bhopal, 2024 – 2026, CGPA 8.1" },
      { label: "", value: "BCA, BRABU Muzaffarpur, 2020 – 2023" }
    ]
  },

  // From github.com/thegoddo. Year = when the repo was created.
  works: [
    {
      title: "Conversella",
      year: "2026",
      type: "TypeScript, Next.js, Gemini Live, Web Audio, PixiJS, Live2D",
      summary: "Speaking practice with a character who talks back",
      details: "Practice English, job interviews and US pronunciation out loud with a Live2D character who answers and lip-syncs in real time. There is no backend: the browser streams audio straight to Gemini Live over a WebSocket. After 10 minutes you get a written report, and code drops any mistake whose quote isn't in the transcript or the coach's notes. Live at conversella.thegoddo.workers.dev.",
      link: "https://github.com/thegoddo/Conversella"
    },
    {
      title: "Shakespeare GPT",
      year: "2026",
      type: "PyTorch, TypeScript, Next.js, Web Workers, Neon Postgres",
      summary: "A GPT I built, trained and serve in the browser",
      details: "An 816K-parameter character-level GPT written from scratch in PyTorch and trained on Tiny Shakespeare (validation loss 1.657 nats/char). I ported the model to TypeScript so it runs in the visitor's browser in a Web Worker, with no GPU or Python server, behind a Next.js chat app that keeps history in Neon Postgres. The weights are on Hugging Face.",
      link: "https://github.com/thegoddo/shakespeare-gpt"
    },
    {
      title: "DocuTrace",
      year: "2026",
      type: "Python, FastAPI, SQLAlchemy, PostgreSQL, JWT, Docker",
      summary: "Answers payment terms with the exact source lines",
      details: "A service that answers \"What are the payment terms?\" for a supplier from a document feed that sends duplicates, arrives out of order and withdraws documents. Stale revisions never overwrite newer ones, Finance-only evidence stays hidden from Operations, tenants never see each other's data, and disagreeing documents return conflicting evidence instead of a guess. Deployed on Render with Neon Postgres.",
      link: "https://github.com/thegoddo/DocuTrace"
    },
    {
      title: "AI Incident Investigator",
      year: "2026",
      type: "Python, LangGraph, FastAPI, Kafka, PostgreSQL, Next.js",
      summary: "Finds the root cause in your logs",
      details: "Upload or stream logs; it spots a misbehaving service, groups related anomalies into one incident, and a LangGraph agent works out the root cause, citing real log lines as evidence. Replacing Isolation Forest with Mahalanobis distance caught 80% of subtle fault windows instead of 3%, at a 0.1% false-alarm rate.",
      link: "https://github.com/thegoddo/ai_incident_investigator"
    },
    {
      title: "AI Code Intelligence",
      year: "2026",
      type: "Python, FastAPI, Gemini, pgvector, Tree-sitter",
      summary: "Asks, bug-hunts and reviews PRs on a GitHub repo",
      details: "A RAG API that splits a repo by function with Tree-sitter, answers questions with sources, and lets Gemini look up more code through tool calls. For bugs and pull request reviews, a second LLM call tries to disprove each bug; it found 7 of 7 planted bugs with no false alarms.",
      link: "https://github.com/thegoddo/ai_code_intelligense"
    },
    {
      title: "AI Workflow Agent",
      year: "2026",
      type: "Python, LangChain, MCP, Groq",
      summary: "One agent across Gmail, to-dos and the web",
      details: "A LangChain agent running Llama 3.1 on Groq that routes requests across MCP servers for Gmail, a custom SQLite to-do server and live web search, with CLI and GUI frontends.",
      link: "https://github.com/thegoddo/Taskthon2"
    },
    {
      title: "Dispatch Load Balancer",
      year: "2026",
      type: "Java, Spring Boot, H2, Docker",
      summary: "Assigns delivery orders to a vehicle fleet",
      details: "A REST API that assigns high-priority orders first, never loads a vehicle past capacity, and picks the nearest vehicle by Haversine distance. Unit and integration tests, Swagger docs, deployed on Render.",
      link: "https://github.com/thegoddo/dispatch_load_balancer"
    },
    {
      title: "Reactive API Gateway",
      year: "2026",
      type: "Spring Cloud Gateway, WebFlux, Redis, Resilience4j",
      summary: "Non-blocking gateway in front of microservices",
      details: "An edge proxy for user and order services, with JWT authentication, distributed rate limiting in Redis, and circuit breakers that keep one failing service from taking down the rest.",
      link: "https://github.com/thegoddo/reactive_gateway"
    },
    {
      title: "Mocker",
      year: "2026",
      type: "Bash, Linux namespaces, cgroups, Btrfs",
      summary: "A tiny Docker-like container runtime",
      details: "Pulls images from Docker Hub and runs commands in isolated containers, built directly on Linux namespaces, chroot, Btrfs snapshots, cgroup CPU and memory limits, and veth networking. Inspired by Bocker.",
      link: "https://github.com/thegoddo/mocker"
    },
    {
      title: "Code Editor Online",
      year: "2026",
      type: "Next.js, Spring Boot, Docker, WebSockets, RAG",
      summary: "Browser IDE with sandboxed execution",
      details: "Compiles and runs Python, JavaScript, Java and C++ in sandboxed Docker containers, streams output live over WebSockets, and has an LLM-powered RAG assistant for debugging.",
      link: "https://github.com/thegoddo/code_editor_online"
    },
    {
      title: "Geospatial Pathfinding",
      year: "2026",
      type: "React, Leaflet, Turf.js, graph algorithms",
      summary: "Routing visualizer on real Bhopal roads",
      details: "Animates A*, Dijkstra and near-linear SSSP across the OpenStreetMap road network of Bhopal, for driving and walking, at about 60 FPS on 10,000+ road segments.",
      link: "https://github.com/thegoddo/pathfinding-visualizer"
    },
    {
      title: "clox",
      year: "2026",
      type: "C",
      summary: "Bytecode virtual machine for Lox",
      details: "The second half of Crafting Interpreters: a single-pass compiler that emits bytecode, and a stack-based virtual machine that runs it.",
      link: "https://github.com/thegoddo/clox"
    },
    {
      title: "JLox",
      year: "2026",
      type: "Java",
      summary: "Tree-walk interpreter for Lox",
      details: "Follows Part II of Crafting Interpreters by Robert Nystrom. Source is scanned into tokens, parsed into a syntax tree, and run by a tree-walk evaluator.",
      link: "https://github.com/thegoddo/jlox"
    },
    {
      title: "Java Download Manager",
      year: "2026",
      type: "Java, multithreading, SQLite",
      summary: "Concurrent downloads from the command line",
      details: "Downloads several files at once with live progress and cancellation, and resumes interrupted downloads from partial files using HTTP range requests. History lives in SQLite, so downloads survive a restart.",
      link: "https://github.com/thegoddo/java-download-man-cli"
    },
    {
      title: "BaatCheet",
      year: "2026",
      type: "MERN, Socket.io, Redis, Docker",
      summary: "Real-time messaging platform",
      details: "Built with Socket.io. Handled 500+ concurrent connections in load testing, and Redis caching cut repeated query latency by about 40%.",
      link: "https://github.com/thegoddo/backend"
    },
    {
      title: "Chip-8 Emulator",
      year: "2026",
      type: "C++, SDL2, CMake",
      summary: "Runs classic Chip-8 games",
      details: "Implements the full Chip-8 instruction set, with a scalable window, adjustable CPU speed and the hex keypad mapped to a modern keyboard. Plays Pong and other standard ROMs.",
      link: "https://github.com/thegoddo/chip_8"
    },
    {
      title: "NetWatch",
      year: "2025",
      type: "React, Three.js, Node.js, Socket.io",
      summary: "Live DDoS attacks on a 3D globe",
      details: "Streams Layer 3 DDoS attack data from Cloudflare Radar over WebSockets and draws each attack as an arc on an interactive WebGL globe, with a dashboard of top targets and bandwidth.",
      link: "https://github.com/thegoddo/NETWATCH"
    }
  ],

  contact: {
    note: "Got a mission? Write to me.",
    email: "biswajitshaw220@gmail.com",
    links: [
      { label: "GitHub", url: "https://github.com/thegoddo" },
      { label: "Hugging Face", url: "https://huggingface.co/thegoddo" },
      { label: "LinkedIn", url: "https://linkedin.com/in/thegoddo" },
      { label: "Resume", url: "https://drive.google.com/file/d/1x3zNMdIEmogcnZmKHmSLpkJfltGgu15m/view?usp=sharing" }
    ]
  }
};
