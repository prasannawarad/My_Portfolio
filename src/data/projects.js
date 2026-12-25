/**
 * Everything outside the three case studies (those live in caseStudies.js).
 * Ranked strongest first. Keep worker/src/prompt.js in sync: the chatbot's AI only knows that copy.
 */
export const projects = [
  {
    id: 'home-9',
    title: 'SEC Filing Intelligence',
    description:
      'Cited answers from the annual reports of eight companies. My own test showed it was reliable on one company (0.92 faithfulness) and shaky on several (0.52), so each company now gets its own search.',
    tags: ['LangChain', 'Pinecone + ChromaDB', 'RAGAS', 'FastAPI'],
    projectUrl: 'https://github.com/prasannawarad/sec-rag-intel',
  },
  {
    id: 'incident-room',
    title: 'Incident Room',
    description:
      'A live timeline everyone in an outage writes to together. Afterwards it drafts the postmortem, and any source the AI made up is thrown out before it’s saved.',
    tags: ['TypeScript', 'React', 'DeepSpace SDK', 'Claude Code'],
    projectUrl: 'https://github.com/prasannawarad/incident-room',
    liveUrl: 'https://incident-room-pw.app.space',
  },
  {
    id: 'home-8',
    title: 'InvestIQ',
    description:
      'A portfolio co-pilot for beginner investors, built with a hackathon team. A deterministic engine does the rebalancing math, and an AI called Kuber only explains it. I built the Chrome extension, and helped plan the features and how Kuber talks to people.',
    tags: ['Next.js', 'Groq', 'ElevenLabs', 'Chrome extension'],
    award: '5th place, Goldman Sachs / UTD hackathon',
    projectUrl: 'https://github.com/prasannawarad/InvestIQ',
    liveUrl: 'https://invest-iq-kuber.netlify.app',
    demoOffline: true, // sign-in needs its Supabase project, which was unreachable on 2026-12-24
  },
  {
    id: 'home-14',
    title: 'Weather Prediction MCP Agent',
    description:
      'Forecast tools an AI agent can call directly, with structured replies and explicit handling for bad inputs and failed requests.',
    tags: ['FastMCP', 'Databricks Apps', 'Agent Bricks'],
    projectUrl: 'https://github.com/prasannawarad/databricks-weather-prediction-mcp-agent',
  },
  {
    id: 'home-13',
    title: 'Weather Intelligence Retrieval',
    description: 'Turns free-text National Weather Service alerts into something you can search by meaning.',
    tags: ['Databricks', 'Lakebase pgvector', 'Sentence Transformers', 'Flask'],
    projectUrl: 'https://github.com/prasannawarad/weather-intelligence-retrieval-service',
  },
  {
    id: 'home-1',
    title: 'PrepAI Pro',
    description: 'Company research, interview stories built from your resume, and five-question mock interviews with a scorecard.',
    tags: ['React 19', 'Gemini', 'Groq web search'],
    projectUrl: 'https://github.com/prasannawarad/prepai-pro',
    liveUrl: 'https://prepai.prasannawarad.com',
  },
  {
    id: 'home-2',
    title: 'DataDoc AI',
    description: 'Upload a CSV, ask questions in plain English, and get data-quality issues, SQL fixes and charts.',
    tags: ['React', 'Gemini', 'In-browser SQL', 'Plotly'],
    projectUrl: 'https://github.com/prasannawarad/DataDoc_AI',
    liveUrl: 'https://datadocai.netlify.app/',
  },
  {
    id: 'home-15',
    title: 'Lakebase Support Desk',
    description: 'A ticketing app whose rules live in the database, so a bad status is rejected even when the app has a bug.',
    tags: ['Databricks Apps', 'Lakebase Postgres', 'Flask'],
    projectUrl: 'https://github.com/prasannawarad/databricks-support-desk-prasanna',
  },
  {
    id: 'home-4',
    title: 'Credit Risk Modeling',
    description:
      'Predicting defaults on 255K+ loans. Always guessing “no default” is already 88% accurate, so I judged models on ROC-AUC instead. XGBoost led at 0.74.',
    tags: ['Python', 'XGBoost', 'scikit-learn', 'SMOTE'],
    projectUrl: 'https://github.com/prasannawarad/credit-risk-default-prediction',
  },
  {
    id: 'home-7',
    title: 'CardioRisk',
    description:
      'Predicting heart disease from 319K+ CDC health records. Naive Bayes did best at 0.79 AUC. A decision tree had higher accuracy at 0.50 AUC, which means it had learned nothing.',
    tags: ['R', 'Statistical modeling'],
    projectUrl: 'https://github.com/prasannawarad/CardioRisk',
  },
];
