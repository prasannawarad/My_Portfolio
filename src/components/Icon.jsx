import PropTypes from 'prop-types';

/** Inline SVGs, sized by the surrounding text. Add new icons here instead of loading a webfont. */
const PATHS = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  external: 'M8 16 17 7M9 7h8v8',
  down: 'M12 5v14M6 13l6 6 6-6',
  send: 'M12 19V5M5 12l7-7 7 7',
  chat: 'M4.9 16.4A8.6 8.6 0 1 1 8.3 19.6L3.4 20.8z',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
};

function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
Icon.propTypes = { name: PropTypes.oneOf(Object.keys(PATHS)).isRequired };

export default Icon;
