// All portfolio content lives here. Taken from thegoddo.me.
window.PORTFOLIO = {
  name: { first: "Biswajit", last: "Shaw" },
  role: "Full-stack developer building with React, Next.js, Node.js, Docker and AWS",
  // Quiet line in the bottom-left corner (hidden on phones)
  location: "React · Next.js · Node.js · Docker · AWS",

  // Painted koi images. While this list is empty, the koi are drawn in code instead.
  // Each image: PNG, transparent background, fish perfectly straight, head pointing RIGHT,
  // cropped tight from tail tip to nose, body centerline at the vertical middle (about 2:1).
  // To add a fish: save Gemini's green-background image, then run
  //   py tools/make_sprite.py images/source/<file>.png images/koi-N.png   (add --flip if the head points left)
  koi: [
    { src: "images/koi-1.png" },        // kohaku (top-down)
    { src: "images/koi-2-ogon.png" },   // gold with red crown (side view)
    { src: "images/koi-3-showa.png" },  // showa (side view)
  ],

  about: {
    paragraphs: [
      "I'm a software engineering intern at Figital Labs, building features for AI Guru, which serves 300K+ users, and internal HRMS products. I also researched alternative AI models and helped change model selection, cutting AI costs by about 56–64%.",
      "On the side I contribute to React DevTools at Meta, where I proposed a shared Canvas rendering engine for the Highlighter and TraceUpdates. Before that I built a mentor–student scheduling workflow at Digiidunia / Digipath, on a mentorship platform used by 2,000+ students and mentors."
    ],
    facts: [
      { label: "Now", value: "Software Engineering Intern, Figital Labs, Aug 2026 – present" },
      { label: "Open source", value: "React DevTools (Meta), PR #36897, Apr 2026 – present" },
      { label: "Before", value: "Software Engineering Intern, Digiidunia / Digipath, Jun – Dec 2025" },
      { label: "", value: "Data Annotator, RMSI, Feb – May 2024" },
      { label: "Education", value: "MCA, LNCT Bhopal, 2024 – 2026" },
      { label: "", value: "BCA, BRABU Muzaffarpur, 2020 – 2023" }
    ]
  },

  // From github.com/thegoddo. Year = when the repo was created.
  works: [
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
      { label: "LinkedIn", url: "https://linkedin.com/in/thegoddo" },
      { label: "Resume", url: "https://drive.google.com/file/d/1x3zNMdIEmogcnZmKHmSLpkJfltGgu15m/view?usp=sharing" }
    ]
  }
};
