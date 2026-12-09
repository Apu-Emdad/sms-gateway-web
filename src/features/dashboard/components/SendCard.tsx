import { Card, SegmentedControl, Title } from '@mantine/core';
import { useState } from 'react';
import { BatchSendForm } from './BatchSendForm';
import { SingleSendForm } from './SingleSendForm';

type Mode = 'single' | 'batch';

const MODES = [
  { value: 'single', label: 'Single' },
  { value: 'batch', label: 'Batch (CSV)' },
];

export const SendCard = () => {
  const [mode, setMode] = useState<Mode>('single');

  return (
    <Card withBorder padding="lg">
      <Title order={3} fz={16} mb="sm">
        Send SMS
      </Title>
      <SegmentedControl
        data={MODES}
        value={mode}
        onChange={(value) => setMode(value as Mode)}
        mb="md"
        size="sm"
      />
      {mode === 'single' ? <SingleSendForm /> : <BatchSendForm />}
    </Card>
  );
};
