import type { SendMessageBody } from '../types';

export const MAX_BATCH_ROWS = 1000;

/** Splits one CSV line; a field in double quotes may hold commas, and "" is a quote. */
const splitCsvLine = (line: string): string[] => {
  const fields: string[] = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (quoted) {
      if (char === '"' && line[index + 1] === '"') {
        field += '"';
        index++;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      fields.push(field);
      field = '';
    } else field += char;
  }
  fields.push(field);
  return fields.map((value) => value.trim());
};

export interface ParsedBatch {
  messages: SendMessageBody[];
  errors: string[];
}

/**
 * Rows of to, from, text and an optional client_ref. A first row starting with
 * "to" is a header and is skipped. The API checks every field again.
 */
export const parseBatchCsv = (input: string): ParsedBatch => {
  const lines = input.split(/\r?\n/);
  const messages: SendMessageBody[] = [];
  const errors: string[] = [];

  lines.forEach((line, index) => {
    if (!line.trim()) return;
    const [to = '', from = '', text = '', clientRef = ''] = splitCsvLine(line);
    if (index === 0 && to.toLowerCase() === 'to') return;
    if (!to || !from || !text) {
      errors.push(`Line ${index + 1}: needs to, from and text`);
      return;
    }
    messages.push(
      clientRef
        ? { to, from, text, client_ref: clientRef }
        : { to, from, text },
    );
  });

  if (messages.length > MAX_BATCH_ROWS) {
    errors.push(
      `${messages.length} rows; a batch holds at most ${MAX_BATCH_ROWS}`,
    );
  }
  return { messages, errors };
};
