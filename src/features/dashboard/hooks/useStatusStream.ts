import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import type { StatusChange } from '../types';
import { API_KEY_HEADER, API_URL } from '@/shared/api/interceptor';
import { refreshBalanceAndMessages } from '../api/dashboardApi';
import { addEvents, clearEvents, setConnection } from '../store/streamSlice';

const RECONNECT_MS = 5000;
// At most one refetch of the counts and the list per second, even during a load run
const REFRESH_MS = 1000;

/**
 * Live status changes
 *
 * Reads GET /v1/stream (Server-Sent Events) with fetch, since EventSource can't send
 * the X-API-Key header. Each change goes to the live feed and refreshes the counts,
 * the message list and an open message's detail. Reconnects after 5 s when the stream
 * drops, and starts again when the tenant changes. Used once, in the layout.
 */
export const useStatusStream = () => {
  const apiKey = useAppSelector((state) => state.tenant.apiKey);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  useEffect(() => {
    const controller = new AbortController();
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let flushFrame: number | undefined;
    let pending: StatusChange[] = [];

    // Counts, list and the open message refetch at most once a second
    const refreshLists = () => {
      if (refreshTimer) return;
      refreshTimer = setTimeout(() => {
        refreshTimer = undefined;
        refreshBalanceAndMessages(queryClient);
        void queryClient.invalidateQueries({ queryKey: ['message'] });
      }, REFRESH_MS);
    };

    // One store update per frame, not one per event, during a big batch
    const queueChange = (change: StatusChange) => {
      pending.push(change);
      if (flushFrame !== undefined) return;
      flushFrame = requestAnimationFrame(() => {
        flushFrame = undefined;
        dispatch(addEvents(pending));
        pending = [];
      });
    };

    // One SSE block: "event: status\ndata: {...}"
    const handleBlock = (block: string) => {
      let type = 'message';
      let data = '';
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) type = line.slice(6).trim();
        else if (line.startsWith('data:')) data += line.slice(5).trim();
      }
      if (type === 'ready') {
        dispatch(setConnection('live'));
        // Sent once per connection: reload what changed while the stream was down
        refreshLists();
      }
      if (type !== 'status' || !data) return;

      queueChange(JSON.parse(data) as StatusChange);
      refreshLists();
    };

    const connect = async () => {
      dispatch(setConnection('connecting'));
      try {
        const res = await fetch(`${API_URL}/v1/stream`, {
          headers: { [API_KEY_HEADER]: apiKey },
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

        const reader = res.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value.replace(/\r/g, '');
          let end = buffer.indexOf('\n\n');
          while (end >= 0) {
            handleBlock(buffer.slice(0, end));
            buffer = buffer.slice(end + 2);
            end = buffer.indexOf('\n\n');
          }
        }
        throw new Error('Stream closed');
      } catch {
        if (controller.signal.aborted) return;
        dispatch(setConnection('offline'));
        reconnectTimer = setTimeout(() => void connect(), RECONNECT_MS);
      }
    };

    dispatch(clearEvents());
    void connect();

    return () => {
      controller.abort();
      clearTimeout(reconnectTimer);
      clearTimeout(refreshTimer);
      if (flushFrame !== undefined) cancelAnimationFrame(flushFrame);
    };
  }, [apiKey, dispatch, queryClient]);
};
