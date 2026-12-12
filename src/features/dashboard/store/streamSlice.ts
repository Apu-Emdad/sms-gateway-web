import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { StatusChange } from '../types';

export type StreamConnection = 'connecting' | 'live' | 'offline';

const MAX_EVENTS = 50;

interface StreamState {
  connection: StreamConnection;
  /** the latest change of each message, most recently updated first */
  events: StatusChange[];
}

const initialState: StreamState = { connection: 'connecting', events: [] };

const streamSlice = createSlice({
  name: 'stream',
  initialState,
  reducers: {
    setConnection: (state, action: PayloadAction<StreamConnection>) => {
      state.connection = action.payload;
    },
    addEvents: (state, action: PayloadAction<StatusChange[]>) => {
      const latest = new Map<string, StatusChange>();
      for (const change of [...action.payload].reverse()) {
        if (!latest.has(change.uid)) latest.set(change.uid, change);
      }
      const kept = state.events.filter((event) => !latest.has(event.uid));
      state.events = [...latest.values(), ...kept].slice(0, MAX_EVENTS);
    },
    clearEvents: (state) => {
      state.events = [];
    },
  },
});

export const { setConnection, addEvents, clearEvents } = streamSlice.actions;
export default streamSlice.reducer;
