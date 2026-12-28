/**
 * What each step of a diagram hands to the next: one example, followed all the way through.
 * A list gives each branch of a fork its own. The examples come from the figures on the same page:
 * the China question, the late-delivery question, the AMD run in the project README, and the audit in the screenshot
 * (six files, two of them changed).
 */
export const PAYLOADS = {
  'SEC EDGAR': ['NVDA 10-K'],
  Parse: ['Risk factors'],
  Split: ['1 of 113'],
  Encode: ['384 numbers'],
  'Read the question': ['8 companies'],
  Route: ['8 searches'],
  Search: ['8 passages'],
  Write: ['the answer'],

  Upload: ['contract.pdf'],
  Chunk: ['2% per week'],
  Embed: ['0.02 -0.11'],
  Question: ['schedule B7?'],
  'Keyword rank': ['rank 2'],
  'Vector rank': ['rank 2'],
  Fuse: ['rank 1'],

  'Market API': ['AMD, down 7%'],
  Spark: ['strong move'],
  'Lakebase Postgres': ['strong move'],
  'MCP server': ['report'],

  API: ['audit job'],
  Queue: ['6 files', '2 files'],
  'Static metrics': ['1 score'],
  Gemini: ['4 scores'],
  Score: ['87 of 100'],
};
