import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(cleanup);

// Browser features jsdom does not have.
globalThis.CSS ??= {};
globalThis.CSS.escape ??= (value) => String(value).replace(/[^\w-]/g, (ch) => `\\${ch}`);
document.queryCommandState ??= () => false;
document.execCommand ??= () => false;
