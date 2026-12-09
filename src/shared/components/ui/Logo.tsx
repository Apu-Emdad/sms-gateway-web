import { Group, Text } from '@mantine/core';
import { IconMessage } from '@tabler/icons-react';

export const APP_NAME = 'SMS Gateway';

export const Logo = ({ color }: { color?: string }) => {
  return (
    <Group gap={8} wrap="nowrap">
      <Group
        justify="center"
        w={28}
        h={28}
        style={{
          borderRadius: 8,
          background: 'var(--app-gradient)',
          color: '#fff',
        }}
      >
        <IconMessage size={16} />
      </Group>
      <Text fw={500} fz={16} c={color}>
        {APP_NAME}
      </Text>
    </Group>
  );
};
