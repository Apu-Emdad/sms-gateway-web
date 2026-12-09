import { Badge } from '@mantine/core';
import { useAppSelector } from '@/app/store/hooks';
import type { StreamConnection } from '../store/streamSlice';

const BADGE: Record<StreamConnection, { color: string; label: string }> = {
  live: { color: 'green', label: 'Live' },
  connecting: { color: 'orange', label: 'Connecting' },
  offline: { color: 'red', label: 'Offline' },
};

// The live stream's state, shown in the header
export const LiveBadge = () => {
  const connection = useAppSelector((state) => state.stream.connection);
  const { color, label } = BADGE[connection];

  return (
    <Badge variant="light" color={color} leftSection="●">
      {label}
    </Badge>
  );
};
