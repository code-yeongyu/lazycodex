export interface EvidenceRetentionOptions {
    readonly retentionDays: number;
    readonly now: number;
    /** The user's home directories; defaults to `HOME`, `USERPROFILE` and the OS home. */
    readonly homeDirs?: readonly string[];
}
export interface EvidenceRetentionResult {
    readonly removed: string[];
    readonly failed: {
        readonly path: string;
        readonly message: string;
    }[];
}
export declare function sweepExpiredEvidence(repoRoot: string, options: EvidenceRetentionOptions): EvidenceRetentionResult;
