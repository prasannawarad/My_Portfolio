import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';
import { drawStill } from './block';
import { loadFonts } from './gl';

/** A picture made of characters that doesn't move. */
function StillPicture({ grids, picture }) {
  const canvas = useRef(null);
  useEffect(() => {
    let current = true;
    const draw = () => current && drawStill(canvas.current, { grids, picture });
    loadFonts().then(draw);
    window.addEventListener('resize', draw);
    window.addEventListener('accentchange', draw);
    return () => {
      current = false;
      window.removeEventListener('resize', draw);
      window.removeEventListener('accentchange', draw);
    };
  }, [grids, picture]);
  return <canvas ref={canvas} aria-hidden="true" />;
}
StillPicture.propTypes = {
  grids: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)).isRequired,
  picture: PropTypes.func.isRequired,
};

export default StillPicture;
