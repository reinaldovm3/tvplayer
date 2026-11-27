const mockAccess = jest.fn();
const mockCopy = jest.fn();
const mockRequest = jest.fn();
const mockDialog = jest.fn();
jest.mock('fs/promises', () => ({ access: mockAccess, cp: mockCopy }));
jest.mock('electron', () => ({ dialog: { showMessageBox: mockDialog } }));
jest.mock('./database-worker-client', () => ({
    databaseWorkerClient: { request: mockRequest },
}));
import { recoverLegacyProfile } from './legacy-profile-recovery';

describe('Cine Session legacy recovery boundary', () => {
    it('never inspects, copies, prompts or migrates upstream data, including repeated calls', async () => {
        await recoverLegacyProfile();
        await recoverLegacyProfile();
        expect(mockAccess).not.toHaveBeenCalled();
        expect(mockCopy).not.toHaveBeenCalled();
        expect(mockRequest).not.toHaveBeenCalled();
        expect(mockDialog).not.toHaveBeenCalled();
    });
});
