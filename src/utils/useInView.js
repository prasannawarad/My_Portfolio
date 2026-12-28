import { useEffect, useRef, useState } from 'react';

/** True once the element has come this far up from the bottom of the screen, however tall it is. */
export default function useInView(fromBottom = '10%') {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), { rootMargin: `0px 0px -${fromBottom}` });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [fromBottom]);
  return [ref, seen];
}
