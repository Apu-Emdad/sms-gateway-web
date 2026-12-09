import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { StatusChange } from '../types';

export type StreamConnection = 'connecting' | 'live' | 'offline';

const MAX_EVENTS = 50;

interface StreamState {
  connection: StreamConnection;
  /** The latest change of each message, most recently updated first */
  events: StatusChange[];
}

const initialState: StreamState = { connection: 'connecting', events: [] };

/**
 * The live status stream: its connection state and the latest change of each
 * message. Not saved.
 */
const streamSlice = createSlice({
  name: 'stream',
  initialState,
  reducers: {
    setConnection: (state, action: PayloadAction<StreamConnection>) => {
      state.connection = action.payload;
    },
    // A new status replaces the message's row and moves it to the top
    addEvent: (state, action: PayloadAction<StatusChange>) => {
      state.events = state.events.filter(
        (event) => event.uid !== action.payload.uid,
      );
      state.events.unshift(action.payload);
      if (state.events.length > MAX_EVENTS) state.events.pop();
    },
    clearEvents: (state) => {
      state.events = [];
    },
  },
});

export const { setConnection, addEvent, clearEvents } = streamSlice.actions;
export default streamSlice.reducer;
