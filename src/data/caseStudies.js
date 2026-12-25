/**
 * The three featured projects. Shown as windows on the homepage and as full pages at /work/:slug.
 * `tab` is the short name on the phone's tabs.
 * Every fact here comes from the project's own repo — do not add claims the repo can't back.
 *
 * `demoOffline: true` hides the "Live demo" button without losing the URL. Flip it back to
 * false once the demo works again (checked 2026-12-24: RAGBase's database and CodeLens's API
 * were both unreachable).
 */
export const caseStudies = [
  {
    slug: 'ragbase',
    title: 'RAGBase',
    tab: 'RAGBase',
    summary: 'Ask questions across your own documents and get answers that link back to the exact passage.',
    teaser:
      'Keyword search finds the right words and misses the meaning. Vector search does the opposite. RAGBase runs both and merges the two rankings.',
    stack: ['Next.js 15', 'TypeScript', 'Supabase pgvector', 'Gemini embeddings', 'Groq'],
    codeUrl: 'https://github.com/prasannawarad/RAGbase',
    liveUrl: 'https://ragbase.prasannawarad.com',
    demoOffline: true,
    demo: 'rank-fusion',
    demoTitle: 'How two rankings become one',
    demoIntro:
      'The passage that answers this question is second in both lists. Pick any passage to see where merging puts it.',
    lanes: [
      {
        label: 'Adding a document',
        steps: [
          { name: 'Upload', note: 'PDF, TXT, MD or CSV' },
          { name: 'Chunk', note: 'by sentence, about 500 characters' },
          { name: 'Embed', note: 'Gemini, 768 dimensions' },
          { name: 'Store', note: 'Postgres with pgvector' },
        ],
      },
      {
        label: 'Asking a question',
        steps: [
          { name: 'Question', note: 'embedded on the server' },
          [
            { name: 'Keyword rank', note: 'BM25' },
            { name: 'Vector rank', note: 'pgvector distance' },
          ],
          { name: 'Fuse', note: 'reciprocal rank fusion' },
          { name: 'Answer', note: 'streamed, with clickable sources' },
        ],
      },
    ],
    sections: [
      {
        heading: 'The tradeoff',
        body: [
          'A keyword score and a vector distance are on different scales, so adding them together means picking a weight and hoping it holds. I fused the positions instead. A passage earns credit for ranking well in either list, and the most credit for ranking well in both.',
          'The cost is that a passage which wins one list by a mile gets no more credit than one that barely wins it.',
        ],
      },
      {
        heading: 'When a provider goes down',
        body: [
          'Free-tier models run out of quota. If Groq fails, the chat route tries Gemini, first streaming and then as plain text, so the reader gets an answer instead of an error.',
          'Embeddings don’t have a real backup yet. If Gemini fails while a document is being added, the released version stores placeholder vectors without saying so, and vector search can’t find that document until it is embedded again. If Gemini fails on a question, that question’s vector ranking is noise too.',
        ],
      },
      {
        heading: 'Where it falls short',
        body: [
          'To score keywords, the released version pulls every chunk’s text to the API server on every question. That is fine for a handful of documents and wrong for a real library.',
          'It also drops single characters, so a search for “clause 7.2” loses its number. Exact references are what keyword search is for.',
          'A rewrite is in progress on a public branch. It moves both rankings into Postgres indexes, keeps numbers like 7.2 whole, and adds sign-in with row-level security, so one user’s query can’t return another user’s documents.',
        ],
      },
    ],
  },
  {
    slug: 'market-research-copilot',
    title: 'Market Research Copilot',
    tab: 'Market Research',
    summary: 'A stock-research agent on Databricks that saves its conclusions where people will see them.',
    teaser:
      'Most agent demos only read, and the answer disappears with the chat window. This one writes its report back to the same tables the app reads.',
    stack: ['Databricks', 'PySpark', 'Delta + Unity Catalog', 'Lakebase pgvector', 'FastMCP'],
    codeUrl: 'https://github.com/prasannawarad/market-research-copilot',
    demo: 'agent-trace',
    demoTitle: 'One question, start to finish',
    demoIntro: 'A documented run from the deployed app, replayed one tool call at a time.',
    lanes: [
      {
        label: 'From raw data to a saved report',
        steps: [
          { name: 'Market API', note: 'daily prices and news' },
          { name: 'Spark', note: 'signals, news join, embeddings' },
          [
            { name: 'Delta tables', note: 'for analysis' },
            { name: 'Lakebase Postgres', note: 'for serving, with pgvector' },
          ],
          [
            { name: 'Web app', note: 'for people' },
            { name: 'MCP server', note: '11 tools for the agent' },
          ],
        ],
        loop: 'The agent’s reports are written back to Lakebase',
      },
    ],
    sections: [
      {
        heading: 'What Spark computes',
        body: [
          'For each ticker: daily returns, 5- and 20-day averages, annualized volatility, how unusual the day’s volume was, and the drop from the running high. Those are joined to same-day news, and each move is labeled by size: strong from 6%, material from 3%, routine below that.',
        ],
      },
      {
        heading: 'The workaround',
        body: [
          'Databricks’ free edition only offers serverless compute, which blocks direct writes to Lakebase. So the pipeline writes its updates as a SQL file, and I run that file in the database’s editor.',
          'It’s a manual step, and a workaround rather than a design I’d choose. I made it safe to repeat: every statement is an upsert, so running the load twice does no harm.',
        ],
      },
      {
        heading: 'Where it falls short',
        body: [
          'The data is end-of-day only. A five-ticker run takes 8 to 12 minutes, partly because the free API tier allows five requests a minute. There is no automated test suite yet. I verified it with a manual runbook.',
          'I built this as the capstone for DataExpert.io’s AI Data Engineer bootcamp.',
        ],
      },
    ],
  },
  {
    slug: 'codelens-ai',
    title: 'CodeLens AI',
    tab: 'CodeLens',
    summary: 'Scores a codebase from 0 to 100, lists what’s wrong, and tracks what gets fixed.',
    teaser:
      'AI reviewers sound sure of themselves whether or not they’re right. So I built a test from 13 defects I labeled by hand. The demo mode, which uses no AI, finds 4 of them. I haven’t published a score for the AI yet.',
    stack: ['React', 'Node.js + Express', 'BullMQ + Redis', 'Prisma + Postgres', 'Gemini'],
    codeUrl: 'https://github.com/prasannawarad/codelens-ai',
    liveUrl: 'https://codelens-ai-olive.vercel.app',
    demoOffline: true,
    demo: 'score-mixer',
    demoTitle: 'How the score is built',
    demoIntro: 'These are the real weights, starting from the demo data in the screenshot. In a real audit, the AI sets the first four scores and complexity is calculated. Drag a meter.',
    image: {
      src: '/work/codelens-report.webp',
      width: 1280,
      height: 800,
      alt: 'CodeLens audit report with demo data for a sample payments API: overall score 87, with security 90, performance 82, maintainability 80, debt 78 and complexity 100.',
    },
    lanes: [
      {
        label: 'Running an audit',
        steps: [
          { name: 'API', note: 'replies at once, never blocks' },
          { name: 'Queue', note: 'BullMQ on Redis' },
          [
            { name: 'Static metrics', note: 'every file' },
            { name: 'Gemini', note: 'changed files only' },
          ],
          { name: 'Score', note: 'five weighted parts' },
          { name: 'Postgres', note: 'saved in one transaction' },
        ],
      },
    ],
    sections: [
      {
        heading: 'Testing the reviewer',
        body: [
          'I hand-labeled 13 defects across 14 files, two of them clean on purpose. So far the test has only scored demo mode: four text patterns that stand in for the AI when its API key is set to “demo”. They raised no false alarms, but found only 4 of the 13. They catch leaked secrets and miss logic bugs.',
          'That’s the score the language model has to beat. The same labels can measure whether it does, but I haven’t published a Gemini run yet, so I won’t claim it.',
          'The test runs on every push, but it only reports: a worse score doesn’t fail the build yet. The code itself has 131 unit tests and one that drives a real browser.',
        ],
      },
      {
        heading: 'The tradeoff',
        body: [
          'Sending every file to a model on every audit is slow and burns quota. CodeLens hashes each file and re-analyzes only what changed, carrying earlier findings forward. If nothing changed, it skips the model entirely.',
          'The cost is in the score. After a partial audit, the AI’s four scores describe only the files that changed, so two totals aren’t strictly comparable. Fixed and new issues are matched by title, so one the AI rewords can show up as both.',
        ],
      },
      {
        heading: 'Where it falls short',
        body: [
          'The static metrics count tokens and line windows instead of parsing the code. That is good enough to compare files and follow a trend, but it isn’t a compiler.',
        ],
      },
    ],
  },
];

/** Why there is no button to open the app, for the ones without it. */
export function demoNote({ liveUrl, demoOffline }) {
  if (!liveUrl) return 'It runs inside Databricks, so there’s no public demo to open.';
  return demoOffline ? 'The live demo is offline for now. All the code is on GitHub.' : null;
}

export const getCaseStudy = (slug) => caseStudies.find((item) => item.slug === slug);
