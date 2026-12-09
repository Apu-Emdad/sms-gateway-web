import { Badge } from '@mantine/core';
import type { MessageStatus } from '../types';
import { STATUS_COLOR } from '../utils/status';

export const StatusBadge = ({ status }: { status: MessageStatus }) => {
  return (
    // max-content: a narrow table column must not cut the status to "DELIVER…"
    <Badge variant="light" color={STATUS_COLOR[status]} miw="max-content">
      {status}
    </Badge>
  );
};
