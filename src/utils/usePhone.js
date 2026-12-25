import useMediaQuery from './useMediaQuery';

/** Phones, upright or on their side. The stylesheets write out the same query. */
const PHONE = '(max-width: 37.5em), (max-height: 30em) and (pointer: coarse)';

/** Phones swipe through what a bigger screen lays out in full. */
export default function usePhone() {
  return useMediaQuery(PHONE);
}
