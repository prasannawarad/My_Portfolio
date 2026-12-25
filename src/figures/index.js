import './figures.css';
import RankFigure from './RankFigure';
import ScoreFigure from './ScoreFigure';
import TraceFigure from './TraceFigure';

/** Keyed by `demo` in src/data/caseStudies.js. */
export const FIGURES = { 'rank-fusion': RankFigure, 'agent-trace': TraceFigure, 'score-mixer': ScoreFigure };
