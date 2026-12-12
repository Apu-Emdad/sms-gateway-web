import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import storage from 'redux-persist/es/storage';
import streamReducer from '@/features/dashboard/store/streamSlice';
import tenantReducer from '@/features/tenant/store/tenantSlice';
import { configureInterceptor } from '@/shared/api/interceptor';

const rootReducer = combineReducers({
  tenant: tenantReducer,
  stream: streamReducer,
});

/** saves the chosen tenant in localStorage, so a page reload keeps it. */
const persistedReducer = persistReducer(
  { key: 'root', storage, whitelist: ['tenant'] },
  rootReducer,
);

export type RootState = ReturnType<typeof rootReducer>;

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});
export const persistor = persistStore(store);

export type AppStore = typeof store;
export type AppDispatch = AppStore['dispatch'];

configureInterceptor(() => store.getState().tenant.apiKey);
