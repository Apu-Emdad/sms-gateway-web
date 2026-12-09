import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { AppLayout } from './layout/AppLayout';
import { QueryProvider } from './providers/QueryProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { persistor, store } from './store/store';

export const App = () => {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <QueryProvider>
          <ThemeProvider>
            <AppLayout />
          </ThemeProvider>
        </QueryProvider>
      </PersistGate>
    </Provider>
  );
};
