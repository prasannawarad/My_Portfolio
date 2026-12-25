import PropTypes from 'prop-types';
import Picture from './Picture';
import { SHAPE_GRIDS, shapes } from './shapes';
import './shape-field.css';

/** Characters that rearrange into whatever `shape` names. */
function ShapeField({ shape }) {
  const { label, picture } = shapes[shape];
  return (
    <div className="shape-field" role="img" aria-label={`${label}, drawn in text characters`}>
      <Picture grids={SHAPE_GRIDS} picture={picture} />
    </div>
  );
}
ShapeField.propTypes = { shape: PropTypes.string.isRequired };

export default ShapeField;
