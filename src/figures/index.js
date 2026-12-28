import './figures.css';
import RankFigure from './RankFigure';
import ScoreFigure from './ScoreFigure';
import SearchFigure from './SearchFigure';
import TraceFigure from './TraceFigure';

/** Keyed by `demo` in src/data/caseStudies.js. */
export const FIGURES = { 'filing-search': SearchFigure, 'rank-fusion': RankFigure, 'agent-trace': TraceFigure, 'score-mixer': ScoreFigure };
