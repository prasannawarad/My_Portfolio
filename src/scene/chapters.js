import { candidate } from './candidate';
import { waves } from './pictures';
import { powerLines } from './powerLines';
import { storeMap } from './storeMap';

/** Four chapters of one story: power, then data, then AI, then all three. `start` is how far through the scroll each begins. */
export const chapters = [
  {
    label: 'Power',
    start: 0,
    when: '2018 to 2022, Pune',
    title: 'First, I learned how power moves.',
    text: 'I took a bachelor’s in electrical engineering at Savitribai Phule Pune University. These three waves are three-phase power, the way electricity travels across a grid.',
    picture: waves,
  },
  {
    label: 'Data',
    start: 0.22,
    when: '2023 to 2024, HCLTech',
    title: 'Then, how data moves.',
    text: 'I was a data engineer for Dollar General. This picture is exactly 19,000 characters, about one for every store our pipelines served.',
    picture: storeMap,
  },
  {
    label: 'AI',
    start: 0.45,
    when: '2025 to 2026, Cloud BC Labs',
    title: 'Then, how to put AI to work.',
    text: 'During my master’s I built the first version of a hiring system. A new job description becomes an emailed test in under two minutes. Then four AI services check who is answering, listen, watch and score.',
    picture: candidate,
  },
  {
    label: 'Now',
    start: 0.67,
    when: '2026 to now, FPL',
    title: 'Now, all three in one job.',
    text: 'I’m a software developer in the Power Delivery Diagnostic Center. I build new apps around a lot of electrical data, and use AI where it helps someone decide. It’s back to where I started: the grid.',
    picture: powerLines,
  },
];
