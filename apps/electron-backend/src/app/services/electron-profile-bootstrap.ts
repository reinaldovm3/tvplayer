import { activateSourceServerProfile } from './source-server-config';

// main.entry.ts established the fork root before any persistence imports.
// Never select the upstream electron-backend profile or recover it implicitly.
activateSourceServerProfile();
