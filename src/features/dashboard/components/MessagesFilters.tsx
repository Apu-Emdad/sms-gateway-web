import { ActionIcon, Group, Select, TextInput } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useDebouncedCallback } from '@mantine/hooks';
import { IconRefresh, IconSearch } from '@tabler/icons-react';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type Dispatch, type SetStateAction } from 'react';
import type { MessageStatus, MessagesFiltersState } from '../types';
import { MESSAGE_STATUSES } from '../utils/status';

interface Props {
  filters: MessagesFiltersState;
  setFilters: Dispatch<SetStateAction<MessagesFiltersState>>;
}

export const EMPTY_FILTERS: MessagesFiltersState = {
  status: '',
  client_ref: '',
  from: '',
  to: '',
  page: 1,
  limit: 20,
};

export const MessagesFilters = ({ filters, setFilters }: Props) => {
  const queryClient = useQueryClient();
  const [clientRefText, setClientRefText] = useState(filters.client_ref);

  const applyClientRef = useDebouncedCallback((client_ref: string) => {
    setFilters((prev) => ({ ...prev, client_ref, page: 1 }));
  }, 400);

  const handleClientRef = (value: string) => {
    setClientRefText(value);
    applyClientRef(value);
  };

  const handleStatus = (value: string | null) => {
    setFilters((prev) => ({
      ...prev,
      status: (value ?? '') as MessageStatus | '',
      page: 1,
    }));
  };

  const handleDates = ([from, to]: [string | null, string | null]) => {
    setFilters((prev) => ({
      ...prev,
      from: from ?? '',
      to: to ?? '',
      page: 1,
    }));
  };

  const handleRefresh = () => {
    // A client ref still waiting to apply would bring the old filter back
    applyClientRef.cancel();
    setClientRefText('');
    setFilters(EMPTY_FILTERS);
    // Refetches only when the filters were already empty; otherwise the new filters load the list.
    void queryClient.refetchQueries({
      queryKey: ['messages', EMPTY_FILTERS],
      exact: true,
    });
  };

  return (
    <Group gap="sm">
      <Select
        w={160}
        placeholder="All statuses"
        data={MESSAGE_STATUSES}
        value={filters.status || null}
        onChange={handleStatus}
        clearable
      />
      <TextInput
        w={170}
        placeholder="Client ref"
        leftSection={<IconSearch size={16} />}
        value={clientRefText}
        onChange={(event) => handleClientRef(event.currentTarget.value)}
      />
      <DatePickerInput
        type="range"
        w={240}
        placeholder="Created between"
        value={[filters.from || null, filters.to || null]}
        onChange={handleDates}
        allowSingleDateInRange
        clearable
      />
      <ActionIcon
        variant="default"
        size={36}
        aria-label="Refresh"
        onClick={handleRefresh}
      >
        <IconRefresh size={18} />
      </ActionIcon>
    </Group>
  );
};
