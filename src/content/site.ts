export interface ProductStatCell {
  value: string;
  unit?: string;
  label: string;
}

export interface Product {
  codename: string;
  name: string;
  vertical: string;
  body: string;
  status: string;
  version: string;
  year: string;
  url?: string;
  panel: 'stats' | 'coverage' | 'animated' | 'image';
  image?: { src: string; alt: string; label: string; meta: string };
  stats?: {
    label: string;
    cells: ProductStatCell[];
    caseStudy: { label: string; href: string };
  };
  coverage?: {
    label: string;
    items: string[];
  };
}

export const site = {
  brand: {
    wordmark: 'BASETHESIS',
    suffix: 'LABS',
    year: '2026',
    coords: '37.7749° N / 122.4194° W',
    location: 'San Francisco · Remote',
    email: 'engg@basethesis.com',
  },

  announcement: {
    tag: 'New from the lab',
    title: 'Pebble: collective intelligence for humans and agents',
    short: 'New: Pebble, for humans and agents',
    cta: 'See it',
    href: '/pebble/',
  },

  nav: [
    { label: 'Research', href: '/#research' },
    { label: 'Products', href: '/#products' },
    { label: 'Essays', href: '/essays' },
    { label: 'Fund', href: '/#fund' },
    { label: 'Contact', href: '/#contact' },
  ],

  hero: {
    eyebrow: 'Est. 2026 · Frontier Research',
    headline: 'A frontier lab that transforms\nprofessional services firms\nwith intelligence.',
    sub: 'We partner with professional services firms and transform them end to end with frontier intelligence. We build the AI systems ourselves, deploy them inside the firm, and stay until it works. The results are either measurable or the intelligence is worthless.',
    cta: { label: 'Talk to Us', href: 'https://calendar.app.google/HkL3MsDrBJUKhf8h7' },
    secondary: { label: 'Read the thesis', href: '#manifesto' },
  },

  manifesto: {
    paragraphs: [
      'Most research labs optimize for legibility: papers, benchmarks, citations. Most product companies optimize for distribution: users, revenue, retention. Neither system produces the kind of work that reshapes what is possible.',
      'BaseThesis Labs exists in the gap. We take a handful of first-principles bets, give them patient capital and hard deadlines, and ship the ones that survive contact with reality.',
    ],
    pullquote: 'Taste is the scarce input. Everything else is tractable.',
  },

  research: {
    label: '02 / Research',
    intro: 'Four active programs. Each led by a principal investigator, each with a 24-month horizon, each resourced to produce one thing the field did not believe was possible.',
    areas: [
      {
        id: 'R.01',
        title: 'World Models',
        body: 'Learned simulators of physical and economic environments. We believe simulation, not text, is the training substrate of the next decade.',
      },
      {
        id: 'R.02',
        title: 'Post-Transformer Architectures',
        body: 'State-space models, hybrid attention, and recurrent depth. Better scaling laws, cheaper inference, longer memory — pick three.',
      },
      {
        id: 'R.03',
        title: 'Neural Interfaces',
        body: 'Non-invasive read and write channels between silicon and cortex. We ship firmware, not white papers.',
      },
      {
        id: 'R.04',
        title: 'Swarm Intelligence',
        body: 'Decentralized agents that coordinate without a center. Emergence, robustness, scale — intelligence as a property of the collective, not the individual.',
      },
    ],
  },

  products: {
    label: '01 / Products',
    intro: 'When research clears the bar, we spin it into a product with a small, obsessive team. Five are underway — two are live.',
    items: [
      {
        codename: 'P.01',
        name: 'Synth',
        vertical: 'Financial Services',
        body: 'We started building Synth because we could not accept intelligence that still needed a human babysitter. Synth is our AI product for financial services firms — an agent embedded inside the tools a firm already runs, with domain-specific financial intelligence built in, not inferred.',
        status: 'Live · Private Beta',
        version: 'V1.0',
        year: '2026',
        url: 'https://getsynth.io',
        panel: 'stats',
        stats: {
          label: 'North Bound · 2 months live',
          cells: [
            { value: '70%', label: 'Task-time reduction — invoice extraction + Zoho entry' },
            { value: '63', label: 'Active users across CFO, DD & tax functions' },
            { value: '35', unit: 'min', label: 'Schedule III financial statements (was 2 hrs)' },
            { value: '3–5', unit: 'hrs', label: 'DD data room IRL mapping (was 2 days)' },
          ],
          caseStudy: { label: 'Read the North Bound case study', href: '#' },
        },
      },
      {
        codename: 'P.02',
        name: 'Prime',
        vertical: 'Legal Services',
        body: 'We built Prime because legal work drowns in documentation — and almost none of that documentation requires a lawyer. Prime is our AI product for legal services firms, handling the full documentation layer with domain-specific legal intelligence built in, not inferred from general text.',
        status: 'Now Live',
        version: 'V1.0',
        year: '2026',
        panel: 'coverage',
        coverage: {
          label: 'Coverage · Legal Workstreams',
          items: [
            'M&A Drafting',
            'Litigation Support',
            'Legal Research',
            'Contract Review & Drafting',
            'Due Diligence Documentation',
          ],
        },
      },
      {
        codename: 'P.03',
        name: 'KoeCode',
        vertical: 'Developer Tools',
        body: 'Voice-native coding environment. Build, edit, and ship software by speaking to it.',
        status: 'Research Preview',
        version: 'V2.0',
        year: '2025',
        url: 'https://koecode.io',
        panel: 'animated',
      },
      {
        codename: 'P.04',
        name: 'MoltCode',
        vertical: 'Codebase Intelligence',
        body: 'Codebase transformation at repo scale. Migrate, refactor, and modernize legacy systems.',
        status: 'In Development',
        version: 'V3.0',
        year: '2024',
        url: 'https://moltcode.io',
        panel: 'animated',
      },
      {
        codename: 'P.05',
        name: 'Pebble',
        vertical: 'Humans and Agents',
        body: 'Infrastructure and products that bring the work of people and AI agents together. The first is Pebble Swarm, an open-source team of coding agents for your project.',
        status: 'Open Source',
        version: 'V0.2',
        year: '2026',
        url: '/pebble/',
        panel: 'image',
        image: {
          src: '/products/pebble.webp',
          alt: 'Pebbles, crabs and starfish on a beach with shallow water',
          label: 'pebble · beach',
          meta: 'humans + agents',
        },
      },
    ] satisfies Product[],
  },

  openSource: {
    label: 'Open Source',
    title: 'Released for everyone.',
    intro: 'Some of what we build belongs to everyone. We release it openly, with the code, the tests and the known limits in the open too.',
    items: [
      {
        codename: 'OSS.01',
        name: 'Pebble Swarm',
        vertical: 'Swarm Intelligence',
        tagline: 'Open Decentral Swarm Intelligence for Humankind',
        body: 'Pebble Swarm lets several coding agents (Claude Code, Codex, or a free model on your own computer) work on the same bug or slow program. They share what they tried and what failed, and only a fix that passes hidden tests, which the agents never see, is accepted. Every job ends with a signed result: the patch, the checks and the bill.',
        note: 'Today it runs on one computer. The aim is a decentral network where anyone can add compute.',
        license: 'Apache 2.0',
        version: 'v0.1.0',
        year: '2026',
        repo: undefined as string | undefined,
        video: {
          src: '/oss/pebble-swarm-world.mp4',
          poster: '/oss/pebble-swarm-world.jpg',
          label: 'pebble-swarm · world',
          meta: '20 s',
          alt: 'Agents at work on an island, their patches being tested, then thousands of islands',
        },
      },
    ],
  },

  whyNotLLM: {
    eyebrow: 'The Real Question',
    title: "Why can't you just use an LLM for this?",
    intro:
      "You can. Until you try to run it across 10+ integrated systems, hold it to regulatory standards, make it verifiable, and get 60 employees to actually use it every day. That's when the gap between a general-purpose model and a purpose-built intelligence system becomes a business problem.",
    cards: [
      {
        num: '01',
        title: 'Integration at scale',
        body: "A general LLM doesn't connect to Tally Prime, Zoho Books, Microsoft 365, Google Drive, GSTN portals, and your client's WhatsApp-delivered PDF bank statements simultaneously. We do. Synth and Prime are embedded inside the tools your firm already runs — not a new interface your team has to adopt.",
      },
      {
        num: '02',
        title: 'One unified system for your whole firm',
        body: "Every analyst using a different ChatGPT prompt is not a system — it's organised chaos. Our products give every employee access to the same intelligence layer, with shared memory, shared context, and shared institutional knowledge that compounds over time instead of resetting with every conversation.",
      },
      {
        num: '03',
        title: 'Prompt and orchestration engineering',
        body: "Getting an LLM to produce a Schedule III-compliant balance sheet, or a litigation-ready contract clause, isn't a matter of asking nicely. It requires deeply engineered prompt architecture, explicit domain knowledge, and multi-stage orchestration pipelines that know what to do when the model is uncertain.",
      },
      {
        num: '04',
        title: 'Verifiability of results',
        body: "In financial services and law, a wrong number or an inaccurate clause is a compliance event. Generic LLMs hallucinate and don't tell you when they're uncertain. Our systems label every output — Verified, Extracted, or Estimated — so your team knows exactly what has been confirmed. Human approval gates are built in by design.",
      },
      {
        num: '05',
        title: 'Domain intelligence built in',
        body: "Indian GST reconciliation logic, Schedule III accounting standards, AS-3, TDS section mapping, M&A documentation conventions — none of this is reliably inferred from general text. We model it explicitly. Every regulatory change and India-specific compliance requirement is built into the system's memory and compounds.",
      },
      {
        num: '06',
        title: 'Scale without breaking',
        body: "Financial workbooks with 150,000+ line items. Data rooms with hundreds of documents. Monthly reconciliation across 100+ clients. General LLMs aren't built for this — they fail at context limits and produce inconsistent results at volume. Our architecture is designed for the actual scale of a professional services firm's operations.",
      },
    ],
    footer: {
      text: 'The difference between intelligence and a useful intelligence system is everything in between.',
      stat: '10+ systems integrated · Built for 60-person firms and above',
    },
  },

  fund: {
    label: '03 / Fund',
    headline: 'Invest. Transform. Scale.',
    pitch:
      'BaseThesis is an AI-driven value creation company. We invest in profitable, cash-flow generating businesses — often in traditional or under-digitized sectors — and transform them end-to-end using frontier AI.',
    sub: 'While most AI innovation is concentrated in tech-native companies, the biggest value creation opportunity lies in transforming existing businesses. BaseThesis is positioned at this intersection.',
    model: {
      title: 'Our Model',
      steps: [
        { label: 'Identify', body: 'Target profitable mid-sized businesses with strong fundamentals, steady cash flows, and low technological adoption.' },
        { label: 'Invest', body: 'Take a strategic ownership stake and work closely with leadership teams to align on transformation goals.' },
        { label: 'Transform', body: 'Deploy AI operating systems across the business — re-architect workflows, decision-making, and execution.' },
        { label: 'Scale', body: 'Unlock new growth and efficiency levers. Build long-term operating leverage through compounding AI advantage.' },
      ],
    },
    lab: {
      title: 'The Core: AI Research & Labs',
      body: 'At the heart of BaseThesis is a dedicated AI Research & Labs team that tracks frontier AI developments, experiments with new models and architectures, builds reusable AI infrastructure, and designs systems that transform real-world operations.',
      purpose: 'To translate cutting-edge AI into practical, deployable systems that unlock value in businesses we partner with.',
    },
    traction: {
      title: 'Current Traction',
      items: [
        'Built and launched Synth — an AI employee for small businesses, our first expression of AI product capability',
        'Actively investing in a company in the financial services space (accounting and legal)',
        'Deploying AI workflows and systems to unlock operational efficiency and growth',
      ],
    },
    vision:
      'A portfolio of AI-transformed businesses, a shared AI infrastructure layer across companies, and a compounding advantage driven by our Research & Labs engine. AI is not just a tool — it is the core driver of value creation.',
    cta: { label: 'Talk to Us', href: 'https://calendar.app.google/HkL3MsDrBJUKhf8h7' },
  },

  workWithUs: {
    label: '04 / Join',
    headline: 'Work with us.',
    intro:
      'We sit at the boundary of frontier research and complex systems engineering. The problems we work on require people who can think across both — and who care about shipping the result.',
    pitch:
      'We are assembling a small, world-class team with the expertise needed to build groundbreaking, scalable systems. Our team includes leading researchers, infrastructure engineers, and product builders.',
    cta: 'If you have aligned expertise and are excited by our mission, please get in touch.',
    applyHref: 'https://binary.so/YBa7Dak',
    applyLabel: 'Get in touch',
    pillars: [
      {
        title: 'Frontier Research',
        body: 'World models, post-transformer architectures, neural interfaces, swarm intelligence. Publish or ship — preferably both.',
      },
      {
        title: 'Systems Engineering',
        body: 'Distributed training infrastructure, real-time inference, compiler-level optimization, custom silicon integration.',
      },
      {
        title: 'Product & Design',
        body: 'Voice interfaces, developer tools, codebase intelligence. End-to-end ownership from research prototype to production.',
      },
      {
        title: 'Infrastructure',
        body: 'Multi-cloud orchestration, petabyte-scale data pipelines, low-latency serving, security and compliance.',
      },
    ],
    team: [
      ['Raveen Sastry', 'Dhimant Parekh'],
      ['Sarthak Kapil', 'Siddhant Saxena'],
      ['Ria Picardo', 'Manoj Abrahm'],
    ],
    hiring: {
      statement:
        'We need researchers and engineers with depth in: ML systems, distributed computing, compilers, HCI, and applied mathematics.',
      note: 'Bangalore, India',
    },
  },

  footer: {
    columns: [
      {
        title: 'Lab',
        links: [
          { label: 'Research', href: '#research' },
          { label: 'Products', href: '#products' },
          { label: 'Fund', href: '#fund' },
        ],
      },
      {
        title: 'Org',
        links: [
          { label: 'Careers', href: 'mailto:careers@basethesis.xyz' },
          { label: 'Press', href: 'mailto:press@basethesis.xyz' },
          { label: 'Residency', href: 'mailto:founders@basethesis.xyz' },
        ],
      },
      {
        title: 'Elsewhere',
        links: [
          { label: 'X', href: 'https://x.com/Basethesislabs' },
          { label: 'LinkedIn', href: 'https://www.linkedin.com/company/basethesis-labs/' },
        ],
      },
      {
        title: 'Legal',
        links: [
          { label: 'Privacy', href: '/privacy' },
          { label: 'Terms', href: '/terms' },
        ],
      },
    ],
  },
};
