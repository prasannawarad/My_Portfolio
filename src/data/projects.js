export const projects = [
  {
    id: 'home-3',
    title: 'RAGBase',
    description:
      'Production-grade full-stack RAG on Next.js 15 and TypeScript: document ingest, server-side Gemini embeddings, pgvector persistence, hybrid BM25/vector retrieval with RRF, streamed Groq chat with Gemini fallback, source citations, and analytics. Live on Vercel.',
    icon: 'manage_search',
    tags: ['Next.js 15', 'React 19', 'Supabase pgvector', 'Hybrid search · RRF', 'Groq + Gemini'],
    projectUrl: 'https://github.com/prasannawarad/RAGbase',
    liveUrl: 'https://ragbase.prasannawarad.com',
  },
  {
    id: 'home-12',
    title: 'Market Research Copilot',
    description:
      'AI stock-research assistant on Databricks: a serverless Spark pipeline computes technical features and news-price signals, embeds article chunks via a distributed pandas UDF, and serves them from partitioned Delta plus Lakebase pgvector to a FastMCP agent.',
    icon: 'query_stats',
    tags: ['Databricks', 'PySpark', 'Delta + Unity Catalog', 'Lakebase pgvector', 'MCP'],
    projectUrl: 'https://github.com/prasannawarad/market-research-copilot',
  },
  {
    id: 'home-10',
    title: 'CodeLens AI',
    description:
      'AI code-audit platform fusing deterministic static metrics with Gemini analysis into a weighted 0–100 debt score. Async BullMQ audits, content-hash incremental re-audits, an audit-on-PR GitHub Action, and an eval harness scoring precision, recall, and F1 in CI.',
    icon: 'troubleshoot',
    tags: ['React', 'Node.js + Express', 'Gemini', 'BullMQ + Redis', 'Prisma + Postgres'],
    projectUrl: 'https://github.com/prasannawarad/codelens-ai',
    liveUrl: 'https://codelens-ai-olive.vercel.app',
  },
  {
    id: 'home-9',
    title: 'SEC_RAG_Intel',
    description:
      'RAG system for SEC 10-K/10-Q filings with grounded citations, local BGE embeddings, ChromaDB/Pinecone, MMR retrieval, LangChain LCEL, Groq, and RAGAS evaluation. Cost guardrails include daily budgets, throttling, caching, and retrieval-only degradation.',
    icon: 'account_balance',
    tags: ['Python', 'LangChain', 'Pinecone + ChromaDB', 'RAGAS', 'FastAPI'],
    projectUrl: 'https://github.com/prasannawarad/sec-rag-intel',
  },
  {
    id: 'home-14',
    title: 'Weather Prediction MCP Agent',
    description:
      'FastMCP server deployed as a Databricks App and registered as an external MCP tool source for an Agent Bricks supervisor agent — structured tool responses, explicit error handling, and Lakebase-backed request logging.',
    icon: 'hub',
    tags: ['MCP', 'FastMCP', 'Databricks Apps', 'Agent Bricks', 'Python'],
    projectUrl: 'https://github.com/prasannawarad/databricks-weather-prediction-mcp-agent',
  },
  {
    id: 'home-13',
    title: 'Weather Intelligence Retrieval',
    description:
      'Databricks App turning free-text National Weather Service alerts into a searchable corpus — normalized into Lakebase Postgres, chunked and embedded with all-MiniLM-L6-v2, then served from pgvector by cosine similarity behind a Flask REST API.',
    icon: 'thunderstorm',
    tags: ['Databricks', 'Lakebase', 'pgvector', 'Sentence Transformers', 'Flask'],
    projectUrl: 'https://github.com/prasannawarad/weather-intelligence-retrieval-service',
  },
  {
    id: 'home-8',
    title: 'InvestIQ',
    description:
      'AI portfolio co-pilot for beginner investors with a deterministic rebalance engine, Groq-powered chat, ElevenLabs voice, and a contextual-news Chrome extension. Built for the Goldman Sachs / UTD JSOM Hackathon — placed 5th overall.',
    icon: 'candlestick_chart',
    tags: ['Next.js', 'Groq AI', 'AI Agent', 'ElevenLabs', 'Chrome Extension'],
    award: '5th Place · Goldman Sachs Hackathon',
    projectUrl: 'https://github.com/prasannawarad/InvestIQ',
    liveUrl: 'https://invest-iq-kuber.netlify.app',
  },
  {
    id: 'home-1',
    title: 'PrepAI Pro',
    description:
      'Company research and mock interviews in one React app — a tabbed dossier with STAR stories generated from your resume, then five-question mocks that produce a scored feedback card. Gemini 2.5 Flash with Google Search grounding.',
    icon: 'smart_toy',
    tags: ['React 19', 'Vite', 'Gemini 2.5 Flash', 'Prompt engineering'],
    projectUrl: 'https://github.com/prasannawarad/prepai-pro',
    liveUrl: 'https://prepai.prasannawarad.com',
  },
  {
    id: 'home-2',
    title: 'DataDoc_AI',
    description:
      'AI data debugging workspace — upload a CSV to profile data quality, identify and explain issues, generate suggested SQL fixes, explore natural-language questions, and visualize results with Plotly.',
    icon: 'table_chart',
    tags: ['React', 'Gemini AI', 'SQL Engine', 'Plotly'],
    projectUrl: 'https://github.com/prasannawarad/DataDoc_AI',
    liveUrl: 'https://datadocai.netlify.app/',
  },
  {
    id: 'home-15',
    title: 'Lakebase Support Desk',
    description:
      'Ticketing app on Databricks Apps with all operational state in Lakebase Postgres. Status and priority are CHECK constraints in the database rather than app conventions, so a bad value is rejected even when the app has a bug.',
    icon: 'confirmation_number',
    tags: ['Databricks Apps', 'Lakebase Postgres', 'Flask', 'SQL Constraints'],
    projectUrl: 'https://github.com/prasannawarad/databricks-support-desk-prasanna',
  },
  {
    id: 'home-4',
    title: 'Credit_Risk_Modeling',
    description:
      'Credit default prediction across 255K+ lending records using SMOTE to correct a 1:7.6 class imbalance. XGBoost led at 88.57% accuracy, 0.7414 ROC-AUC, and 0.3077 PR-AUC under 5-fold cross-validation.',
    icon: 'paid',
    tags: ['Python', 'scikit-learn', 'XGBoost', 'SMOTE'],
    projectUrl: 'https://github.com/prasannawarad/credit-risk-default-prediction',
  },
  {
    id: 'home-7',
    title: 'CardioRisk',
    description:
      'Predictive health analytics pipeline in R benchmarking 5 classifiers on 319K+ CDC health records. Naive Bayes led at 91% accuracy and 0.81 AUC; Random Forest identified BMI, age category, sleep duration, and general health as the strongest predictors.',
    icon: 'favorite',
    tags: ['R', 'Statistical Modeling', 'ML Pipeline'],
    projectUrl: 'https://github.com/prasannawarad/CardioRisk',
  },
  {
    id: 'home-5',
    title: 'Scalable_Fleet_Risk_Analytics',
    description:
      'Distributed Hadoop HDFS and MapReduce ingestion pipeline for operational data across 300+ assets in 14 states, feeding Power BI dashboards for risk scoring and predictive maintenance flags.',
    icon: 'local_shipping',
    tags: ['Hadoop', 'HDFS', 'MapReduce', 'Power BI'],
  },
  {
    id: 'home-6',
    title: 'Instacart_Customer_Behavior',
    description:
      'Processed 3M+ grocery transactions through optimized SQL pipelines for segmentation, cohort retention, and demand forecasting, then surfaced product velocity and campaign ROI in Tableau dashboards.',
    icon: 'insights',
    tags: ['SQL', 'Tableau', 'Analytics'],
  },
];
