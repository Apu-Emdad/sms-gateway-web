import { Group } from '@mantine/core';
import { LiveBadge } from '@/features/dashboard/components/LiveBadge';
import { TenantPicker } from '@/features/tenant/components/TenantPicker';
import { ColorSchemeToggle } from '@/shared/components/ui/ColorSchemeToggle';
import { Logo } from '@/shared/components/ui/Logo';

export const Header = () => {
  return (
    <Group h="100%" px="md" justify="space-between" wrap="nowrap">
      <Group gap="md" wrap="nowrap">
        <Logo />
        <TenantPicker />
        <LiveBadge />
      </Group>
      <ColorSchemeToggle />
    </Group>
  );
};
