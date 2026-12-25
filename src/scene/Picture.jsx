import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { canAnimate, startBlock } from './block';
import StillPicture from './StillPicture';

function MovingPicture({ grids, picture }) {
  const canvas = useRef(null);
  const block = useRef(null);
  useEffect(() => {
    block.current = startBlock(canvas.current, { grids });
    return () => block.current.stop();
  }, [grids]);
  useEffect(() => block.current.show(picture), [grids, picture]);
  return <canvas ref={canvas} aria-hidden="true" />;
}

/** Characters that rearrange into whatever `picture` draws, or hold still where they can't move. */
function Picture(props) {
  const [animated] = useState(canAnimate);
  return animated ? <MovingPicture {...props} /> : <StillPicture {...props} />;
}

const shape = {
  grids: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)).isRequired,
  picture: PropTypes.func.isRequired,
};
MovingPicture.propTypes = shape;
Picture.propTypes = shape;

export default Picture;
