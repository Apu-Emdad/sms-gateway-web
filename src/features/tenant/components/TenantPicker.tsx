import { Select } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { TENANTS, type TenantApiKey } from '@/shared/constants/tenants';
import { setTenant } from '../store/tenantSlice';

const OPTIONS = TENANTS.map((tenant) => ({
  value: tenant.apiKey,
  label: `${tenant.name} · ${tenant.apiKey}`,
}));

/**
 * Chooses whose API key is sent. The API only shows the caller's own data,
 * so this is also the dashboard's tenant filter.
 */
export const TenantPicker = () => {
  const apiKey = useAppSelector((state) => state.tenant.apiKey);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const handleChange = (value: string | null) => {
    if (!value || value === apiKey) return;
    dispatch(setTenant(value as TenantApiKey));
    // Cached data belongs to the old tenant
    queryClient.removeQueries();
  };

  return (
    <Select
      w={290}
      aria-label="Tenant"
      data={OPTIONS}
      value={apiKey}
      onChange={handleChange}
      allowDeselect={false}
      comboboxProps={{ withinPortal: true }}
    />
  );
};
