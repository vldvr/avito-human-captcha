export type StageId =
  | 'checkbox'
  | 'newyear-grid'
  | 'avito-haggle'
  | 'ugly-tree'
  | 'mayo-squeeze'
  | 'certificate';

export interface RunStats {
  startedAt: number;
  finishedAt?: number;
  botAlerts: number;
  humanityScore: number;
  treeDataUrl: string | null;
  treeCritique: string;
  haggleReply: string;
  mayoClicks: number;
}

export interface LogEntry {
  id: number;
  time: string;
  text: string;
  tone: 'info' | 'warn' | 'ok';
}
