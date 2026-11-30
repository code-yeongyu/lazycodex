import type { DaemonPaths } from "./paths.js";
export declare const LEASE_METHOD = "omo/attach";
export declare function holdDaemonLease(paths: DaemonPaths, token: string): Promise<void>;
