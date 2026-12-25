import { createContext, useContext } from 'react';

export const ChatContext = createContext(null);

/** The one conversation on the site, shared by the hero window and the dock. */
export const useChatbot = () => useContext(ChatContext);
