import { AppProvider } from './context/AppContext';
import MenuPage from './components/Menu/MenuPage';

function App() {
  return (
    <AppProvider>
      <MenuPage />
    </AppProvider>
  );
}

export default App;
