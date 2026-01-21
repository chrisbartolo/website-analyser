import { mkdir, access } from 'node:fs/promises';
import { constants } from 'node:fs';
export async function ensureDirectory(dirPath) {
    try {
        await access(dirPath, constants.W_OK);
    }
    catch {
        await mkdir(dirPath, { recursive: true });
    }
}
//# sourceMappingURL=fs.js.map