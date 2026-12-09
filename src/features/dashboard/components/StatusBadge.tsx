import { Badge } from '@mantine/core';
import type { MessageStatus } from '../types';
import { STATUS_COLOR } from '../utils/status';

export const StatusBadge = ({ status }: { status: MessageStatus }) => {
  return (
    <Badge variant="light" color={STATUS_COLOR[status]}>
      {status}
    </Badge>
  );
};
