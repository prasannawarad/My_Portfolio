import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { canAnimate, startBlock } from './block';
import { shapes } from './shapes';
import StillPicture from './StillPicture';
import './shape-field.css';

const GRIDS = [[96, 60]];

function MovingShape({ picture }) {
  const canvas = useRef(null);
  const block = useRef(null);
  useEffect(() => {
    block.current = startBlock(canvas.current, { grids: GRIDS });
    return () => block.current.stop();
  }, []);
  useEffect(() => block.current.show(picture), [picture]);
  return <canvas ref={canvas} />;
}
MovingShape.propTypes = { picture: PropTypes.func.isRequired };

/** Characters that rearrange into whatever `shape` names. */
function ShapeField({ shape }) {
  const [animated] = useState(canAnimate);
  const { label, picture } = shapes[shape];
  return (
    <div className="shape-field" role="img" aria-label={`${label}, drawn in text characters`}>
      {animated ? <MovingShape picture={picture} /> : <StillPicture grids={GRIDS} picture={picture} />}
    </div>
  );
}
ShapeField.propTypes = { shape: PropTypes.string.isRequired };

export default ShapeField;
