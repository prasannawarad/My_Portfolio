import PropTypes from 'prop-types';
import { useChatbot } from './context';

/** Anything tappable in a reply: it asks something, goes somewhere on this site, or opens another one. */
function ChatLink({ link, className = '', children }) {
  const { follow, send } = useChatbot();
  if (link.href) {
    const isWeb = link.href.startsWith('http');
    return <a className={className} href={link.href} target={isWeb ? '_blank' : undefined} rel="noopener noreferrer">{children}</a>;
  }
  return <button type="button" className={className} onClick={() => (link.say ? send(link.say) : follow(link))}>{children}</button>;
}

ChatLink.propTypes = {
  link: PropTypes.shape({
    label: PropTypes.string,
    say: PropTypes.string,
    to: PropTypes.string,
    target: PropTypes.string,
    href: PropTypes.string,
  }).isRequired,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
};

export default ChatLink;
