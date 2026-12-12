import { Alert, List } from '@mantine/core';
import { getErrorDetails, getErrorMessage } from '@/shared/api/interceptor';

// a batch can fail on hundreds of rows; the first few are enough to fix it
const MAX_DETAILS = 5;

/** a failed request: the API's message, with its first validation errors listed under it. */
export const ApiErrorAlert = ({ error }: { error: unknown }) => {
  if (!error) return null;
  const details = getErrorDetails(error).slice(0, MAX_DETAILS);

  return (
    <Alert color="red" mb="sm" title={getErrorMessage(error)}>
      {details.length > 0 && (
        <List size="sm">
          {details.map((detail) => (
            <List.Item key={detail}>{detail}</List.Item>
          ))}
        </List>
      )}
    </Alert>
  );
};
