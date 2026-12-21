export interface LockHandle {
    release(): void;
}
export interface LockDependencies {
    beforeWrite?: (lockPath: string) => void;
    afterReapRename?: (lockPath: string) => void;
    now?: () => number;
}
export declare function isProcessAlive(pid: number): boolean;
export declare function readLockPid(lockPath: string): number | null;
export declare function tryAcquireLock(lockPath: string, ownerPid?: number, dependencies?: LockDependencies): LockHandle | null;
export declare function unlinkQuietly(path: string): void;
