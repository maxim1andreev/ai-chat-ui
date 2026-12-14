import { DropdownProvider, FontsVTBGroup, LIGHT_THEME } from '@admiral-ds/react-ui';
import { ThemeProvider } from 'styled-components';
import { ChatPage } from '../pages/chat';
import './styles/global.css';

export function App() {
  return (
    <ThemeProvider theme={LIGHT_THEME}>
      <DropdownProvider>
        <FontsVTBGroup />
        <ChatPage />
      </DropdownProvider>
    </ThemeProvider>
  );
}
