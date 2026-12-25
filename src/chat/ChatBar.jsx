import PropTypes from 'prop-types';

/** Title bar with three working buttons. Same look as components/Window.jsx, but the chat decides what they do. */
function ChatBar({ title, red, yellow, green, children = null }) {
  return (
    <header className="window__bar">
      <span className="dots">
        <button type="button" className="is-red" aria-label={red.label} title={red.label} onClick={red.onClick} />
        <button type="button" className="is-yellow" aria-label={yellow.label} title={yellow.label} onClick={yellow.onClick} />
        <button type="button" className="is-green" aria-label={green.label} title={green.label} onClick={green.onClick} />
      </span>
      <span className="window__title">{title}</span>
      {children}
    </header>
  );
}

const action = PropTypes.shape({ label: PropTypes.string.isRequired, onClick: PropTypes.func.isRequired }).isRequired;
ChatBar.propTypes = { title: PropTypes.node.isRequired, red: action, yellow: action, green: action, children: PropTypes.node };

export default ChatBar;
