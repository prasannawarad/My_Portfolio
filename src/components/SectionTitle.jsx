import PropTypes from 'prop-types';
import useInView from '../utils/useInView';

/** Section heading, typed out the first time it's seen. */
function SectionTitle({ children }) {
  const [ref, seen] = useInView();
  return (
    <h2 ref={ref} className={`path-title ${seen ? 'is-seen' : ''}`} style={{ '--n': children.length + 2 }}>
      <span><i aria-hidden="true">~/</i>{children}</span>
    </h2>
  );
}
SectionTitle.propTypes = { children: PropTypes.string.isRequired };

export default SectionTitle;
