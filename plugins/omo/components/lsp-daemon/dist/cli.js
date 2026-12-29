#!/usr/bin/env node

// src/cli.ts
import { argv, stderr } from "node:process";

// src/ownership.ts
import { randomUUID as randomUUID2 } from "node:crypto";
import { existsSync, lstatSync as lstatSync2, readFileSync as readFileSync3, statSync as statSync2, unlinkSync as unlinkSync3 } from "node:fs";
import { dirname as dirname3 } from "node:path";

// src/lock.ts
import { randomUUID } from "node:crypto";
import {
  closeSync,
  linkSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeSync
} from "node:fs";
import { dirname } from "node:path";
var STALE_LOCK_GRACE_MS = 5000;
function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0)
    return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error instanceof Error)
      return errorCode(error) === "EPERM";
    throw error;
  }
}
function readLockRecord(lockPath) {
  try {
    return parseLockRecord(readFileSync(lockPath, "utf8"));
  } catch {
    return null;
  }
}
function readLockPid(lockPath) {
  const record = readLockRecord(lockPath);
  if (record)
    return record.pid;
  try {
    const pid = Number.parseInt(readFileSync(lockPath, "utf8").trim(), 10);
    return Number.isInteger(pid) ? pid : null;
  } catch {
    return null;
  }
}
function tryAcquireLock(lockPath, ownerPid = process.pid, dependencies = {}) {
  mkdirSync(dirname(lockPath), { recursive: true });
  const guard = acquireMutationGuard(lockPath, dependencies);
  if (!guard)
    return null;
  try {
    for (let attempt = 0;attempt < 2; attempt += 1) {
      const handle = writeLockFile(lockPath, ownerPid, dependencies);
      if (handle)
        return handle;
      if (!reapStaleLock(lockPath, dependencies))
        return null;
    }
    return null;
  } finally {
    guard.release();
  }
}
function acquireMutationGuard(lockPath, dependencies) {
  const guardPath = lockPath + ".mutation";
  for (let attempt = 0;attempt < 2; attempt += 1) {
    const record = { pid: process.pid, nonce: randomUUID(), createdAt: (dependencies.now ?? Date.now)() };
    try {
      const fd = openSync(guardPath, "wx", 384);
      try {
        writeSync(fd, JSON.stringify(record) + `
`);
      } finally {
        closeSync(fd);
      }
      return { release: () => unlinkQuietly(guardPath) };
    } catch (error) {
      if (errorCode(error) !== "EEXIST")
        throw error;
      const snapshot = readLockSnapshot(guardPath);
      if (!snapshot)
        return null;
      if (snapshot.pid === null && (dependencies.now ?? Date.now)() - snapshot.mtimeMs < STALE_LOCK_GRACE_MS)
        return null;
      if (snapshot.pid !== null && isProcessAlive(snapshot.pid))
        return null;
      if (!removePathMatching(guardPath, snapshot, undefined))
        return null;
    }
  }
  return null;
}
function writeLockFile(lockPath, ownerPid, dependencies) {
  const nonce = randomUUID();
  const temporaryPath = lockPath + "." + process.pid + "." + nonce + ".tmp";
  const record = { pid: ownerPid, nonce, createdAt: (dependencies.now ?? Date.now)() };
  try {
    const fd = openSync(temporaryPath, "wx", 384);
    try {
      writeSync(fd, JSON.stringify(record) + `
`);
    } finally {
      closeSync(fd);
    }
    dependencies.beforeWrite?.(lockPath);
    linkSync(temporaryPath, lockPath);
    unlinkSync(temporaryPath);
    const snapshot = readLockSnapshot(lockPath);
    if (!snapshot || snapshot.record?.nonce !== nonce) {
      unlinkQuietly(lockPath);
      return null;
    }
    return { release: () => releaseLock(lockPath, snapshot.identity, nonce, dependencies) };
  } catch (error) {
    if (errorCode(error) === "EEXIST")
      return null;
    throw error;
  } finally {
    unlinkQuietly(temporaryPath);
  }
}
function reapStaleLock(lockPath, dependencies) {
  const snapshot = readLockSnapshot(lockPath);
  if (!snapshot)
    return true;
  if (snapshot.pid === null && (dependencies.now ?? Date.now)() - snapshot.mtimeMs < STALE_LOCK_GRACE_MS)
    return false;
  if (snapshot.pid !== null && isProcessAlive(snapshot.pid))
    return false;
  return removePathMatching(lockPath, snapshot, undefined, dependencies.afterReapRename);
}
function releaseLock(lockPath, identity, nonce, dependencies) {
  const guard = acquireMutationGuard(lockPath, dependencies);
  if (!guard)
    return;
  try {
    const snapshot = readLockSnapshot(lockPath);
    if (!snapshot || !sameIdentity(snapshot.identity, identity) || snapshot.record?.nonce !== nonce)
      return;
    removePathMatching(lockPath, snapshot, nonce);
  } finally {
    guard.release();
  }
}
function removePathMatching(path, expected, nonce, afterRename) {
  const tombstone = path + "." + process.pid + "." + randomUUID() + ".releasing";
  try {
    renameSync(path, tombstone);
  } catch (error) {
    if (errorCode(error) === "ENOENT")
      return true;
    throw error;
  }
  afterRename?.(path);
  try {
    const current = readLockSnapshot(tombstone);
    const matches = current !== null && sameIdentity(current.identity, expected.identity) && current.content === expected.content && (nonce === undefined || current.record?.nonce === nonce);
    if (matches) {
      unlinkSync(tombstone);
      return true;
    }
    if (!exists(path))
      restoreTombstone(tombstone, path);
    else
      unlinkQuietly(tombstone);
    return false;
  } catch (error) {
    if (errorCode(error) === "ENOENT")
      return true;
    throw error;
  }
}
function restoreTombstone(tombstone, path) {
  try {
    linkSync(tombstone, path);
  } catch (error) {
    if (errorCode(error) !== "EEXIST")
      throw error;
  } finally {
    unlinkQuietly(tombstone);
  }
}
function readLockSnapshot(lockPath) {
  try {
    const stat = statSync(lockPath);
    const content = readFileSync(lockPath, "utf8");
    const record = parseLockRecord(content);
    return {
      identity: { dev: stat.dev, ino: stat.ino },
      content,
      record,
      pid: record?.pid ?? parseLegacyPid(content),
      mtimeMs: stat.mtimeMs
    };
  } catch {
    return null;
  }
}
function parseLockRecord(content) {
  try {
    const value = JSON.parse(content);
    if (!value || typeof value !== "object" || !isRecord(value))
      return null;
    if (typeof value["pid"] !== "number" || !Number.isInteger(value["pid"]) || typeof value["nonce"] !== "string" || typeof value["createdAt"] !== "number")
      return null;
    return { pid: value["pid"], nonce: value["nonce"], createdAt: value["createdAt"] };
  } catch {
    return null;
  }
}
function parseLegacyPid(content) {
  const pid = Number.parseInt(content.trim(), 10);
  return Number.isInteger(pid) ? pid : null;
}
function isRecord(value) {
  return Object.getPrototypeOf(value) === Object.prototype;
}
function sameIdentity(left, right) {
  return left.dev === right.dev && left.ino === right.ino;
}
function exists(path) {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}
function unlinkQuietly(path) {
  try {
    unlinkSync(path);
  } catch (error) {
    if (error instanceof Error)
      return;
    throw error;
  }
}
function errorCode(error) {
  if (!error || typeof error !== "object" || !("code" in error))
    return;
  const code = Reflect.get(error, "code");
  return typeof code === "string" ? code : undefined;
}

// src/ipc-protocol.ts
import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  chmodSync,
  closeSync as closeSync2,
  constants,
  fchmodSync,
  fstatSync,
  lstatSync,
  mkdirSync as mkdirSync2,
  openSync as openSync2,
  readFileSync as readFileSync2,
  unlinkSync as unlinkSync2,
  writeSync as writeSync2
} from "node:fs";
import { dirname as dirname2 } from "node:path";

// ../mcp-stdio-core/src/record.ts
function isPlainRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// src/ipc-protocol.ts
var OMO_DAEMON_PROTOCOL_VERSION = 1;
var AUTH_ERROR_CODE = -32001;
var PROTOCOL_ERROR_CODE = -32002;
var AUTH_TOKEN_BYTES = 32;

class UnsafePrivateDirectoryError extends Error {
  constructor(path, reason) {
    super(`unsafe private directory ${path}: ${reason}`);
    this.path = path;
    this.reason = reason;
    this.name = "UnsafePrivateDirectoryError";
    this.code = "unsafe_private_directory";
  }
}
function authEnvelope(token) {
  return { protocolVersion: OMO_DAEMON_PROTOCOL_VERSION, token };
}
function readAuthToken(paths) {
  try {
    const token = readFileSync2(paths.auth, "utf8").trim();
    return token.length > 0 ? token : null;
  } catch (error) {
    if (error instanceof Error)
      return null;
    throw error;
  }
}
function readOrCreateAuthToken(paths) {
  const existing = readAuthToken(paths);
  if (existing)
    return existing;
  return createAuthToken(paths);
}
function rotateAuthToken(paths) {
  try {
    unlinkSync2(paths.auth);
  } catch (error) {
    if (!(error instanceof Error))
      throw error;
  }
  return createAuthToken(paths);
}
function authenticateMessage(raw, expectedToken) {
  const id = jsonRpcId(raw);
  if (!isPlainRecord(raw))
    return authError(id);
  const params = raw["params"];
  if (!isPlainRecord(params))
    return authError(id);
  const envelope = params["_omo"];
  if (!isPlainRecord(envelope))
    return authError(id);
  const protocolVersion = envelope["protocolVersion"];
  if (protocolVersion !== OMO_DAEMON_PROTOCOL_VERSION)
    return protocolError(id);
  const token = envelope["token"];
  if (typeof token !== "string" || !tokenMatches(token, expectedToken))
    return authError(id);
  const cleanParams = { ...params };
  delete cleanParams["_omo"];
  return {
    input: { ...raw, params: cleanParams },
    id,
    method: typeof raw["method"] === "string" ? raw["method"] : undefined
  };
}
function isAuthErrorResponse(message) {
  if (!isPlainRecord(message))
    return false;
  const error = message["error"];
  if (!isPlainRecord(error))
    return false;
  const data = error["data"];
  return error["code"] === AUTH_ERROR_CODE && isPlainRecord(data) && data["code"] === "daemon_authentication_failed";
}
function writePrivateFile(path, data) {
  const fd = openSync2(path, "w", 384);
  try {
    writeSync2(fd, data);
  } finally {
    closeSync2(fd);
  }
  setPrivateFileMode(path);
}
function ensurePrivateDirectory(path, options = {}) {
  try {
    mkdirSync2(path, { recursive: true, mode: 448 });
  } catch (error) {
    if (errorCode2(error) !== "EEXIST")
      throw error;
  }
  if (process.platform === "win32")
    return;
  const before = validatePrivateDirectory(path, options);
  const fd = openSync2(path, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
  try {
    fchmodSync(fd, 448);
    const after = validatePrivateDirectory(path, options);
    const openStats = fstatSync(fd);
    if (!sameDirectory(before, after) || !sameDirectory(before, openStats)) {
      throw new UnsafePrivateDirectoryError(path, "changed_during_chmod");
    }
  } finally {
    closeSync2(fd);
  }
}
function setPrivateFileMode(path) {
  if (process.platform !== "win32")
    chmodSync(path, 384);
}
function createAuthToken(paths) {
  ensurePrivateDirectory(dirname2(paths.auth));
  const token = randomBytes(AUTH_TOKEN_BYTES).toString("base64url");
  let fd;
  try {
    fd = openSync2(paths.auth, "wx", 384);
  } catch (error) {
    if (errorCode2(error) === "EEXIST") {
      const existing = readAuthToken(paths);
      if (existing)
        return existing;
    }
    throw error;
  }
  try {
    writeSync2(fd, `${token}
`);
  } finally {
    closeSync2(fd);
  }
  setPrivateFileMode(paths.auth);
  return token;
}
function errorCode2(error) {
  if (!error || typeof error !== "object" || !("code" in error))
    return;
  const code = Reflect.get(error, "code");
  return typeof code === "string" ? code : undefined;
}
function validatePrivateDirectory(path, options) {
  const stats = options.lstat ? options.lstat(path) : lstatPrivateDirectory(path);
  if (stats.isSymbolicLink())
    throw new UnsafePrivateDirectoryError(path, "symlink");
  if (!stats.isDirectory())
    throw new UnsafePrivateDirectoryError(path, "not_directory");
  const currentUid = options.currentUid ? options.currentUid() : process.getuid?.();
  if (currentUid !== undefined && stats.uid !== currentUid) {
    throw new UnsafePrivateDirectoryError(path, "wrong_owner");
  }
  return stats;
}
function lstatPrivateDirectory(path) {
  return lstatSync(path);
}
function sameDirectory(a, b) {
  return a.dev === b.dev && a.ino === b.ino;
}
function tokenMatches(candidate, expected) {
  const candidateBytes = Buffer.from(candidate);
  const expectedBytes = Buffer.from(expected);
  return candidateBytes.length === expectedBytes.length && timingSafeEqual(candidateBytes, expectedBytes);
}
function jsonRpcId(raw) {
  if (!isPlainRecord(raw))
    return null;
  const id = raw["id"];
  return typeof id === "string" || typeof id === "number" || id === null ? id : null;
}
function authError(id) {
  return {
    jsonrpc: "2.0",
    id,
    error: {
      code: AUTH_ERROR_CODE,
      message: "daemon authentication failed",
      data: { code: "daemon_authentication_failed" }
    }
  };
}
function protocolError(id) {
  return {
    jsonrpc: "2.0",
    id,
    error: {
      code: PROTOCOL_ERROR_CODE,
      message: "daemon protocol mismatch",
      data: { code: "daemon_protocol_mismatch" }
    }
  };
}

// src/ownership.ts
class DaemonAlreadyRunningError extends Error {
  constructor() {
    super(...arguments);
    this.name = "DaemonAlreadyRunningError";
    this.code = "daemon_already_running";
  }
}

class DaemonStartupDeferredError extends Error {
  constructor(reason) {
    super(`LSP daemon startup deferred: ${reason}`);
    this.reason = reason;
    this.name = "DaemonStartupDeferredError";
    this.code = "daemon_startup_deferred";
  }
}
async function acquireStartupLease(paths, pingOwner) {
  ensureDaemonDirectories(paths);
  const lock = tryAcquireLock(paths.lock);
  if (!lock) {
    const token = readAuthToken(paths);
    if (token && await pingOwner(token))
      throw new DaemonAlreadyRunningError("LSP daemon already running");
    throw new DaemonStartupDeferredError("startup_lock_busy");
  }
  try {
    const token = await validateExistingOwner(paths, pingOwner);
    return { lock, token, owner: newOwner(paths) };
  } catch (error) {
    lock.release();
    throw error;
  }
}
function ensureDaemonDirectories(paths) {
  ensurePrivateDirectory(paths.dir);
  if (process.platform !== "win32")
    ensurePrivateDirectory(dirname3(paths.socket));
}
function readDaemonOwner(paths) {
  try {
    return parseOwner(JSON.parse(readFileSync3(paths.owner, "utf8")));
  } catch (error) {
    if (error instanceof Error)
      return null;
    throw error;
  }
}
function writeDaemonOwner(paths, owner) {
  writePrivateFile(paths.pid, `${owner.pid}
`);
  writePrivateFile(paths.endpoint, owner.endpoint.path);
  writePrivateFile(paths.owner, `${JSON.stringify(owner)}
`);
}
function removeDaemonMetadataForOwner(paths, owner) {
  const current = readDaemonOwner(paths);
  if (!current || !sameOwner(current, owner))
    return;
  unlinkQuietly(paths.socket);
  unlinkQuietly(paths.pid);
  unlinkQuietly(paths.endpoint);
  unlinkQuietly(paths.owner);
}
function endpointIdentity(endpointPath) {
  if (process.platform === "win32")
    return { kind: "windows", path: endpointPath };
  try {
    const stats = statSync2(endpointPath);
    return { kind: "unix", path: endpointPath, dev: stats.dev, ino: stats.ino };
  } catch (error) {
    if (error instanceof Error)
      return { kind: "missing", path: endpointPath };
    throw error;
  }
}
function sameEndpoint(a, b) {
  if (a.kind !== b.kind || a.path !== b.path)
    return false;
  switch (a.kind) {
    case "unix":
      return b.kind === "unix" && a.dev === b.dev && a.ino === b.ino;
    case "windows":
      return true;
    case "missing":
      return true;
  }
}
function sameOwner(a, b) {
  return a.pid === b.pid && a.nonce === b.nonce && sameEndpoint(a.endpoint, b.endpoint);
}
async function validateExistingOwner(paths, pingOwner) {
  let token = readOrCreateAuthToken(paths);
  for (let attempt = 0;attempt < 2; attempt += 1) {
    const owner = readDaemonOwner(paths);
    if (!owner)
      return token;
    const ping = await pingOwner(token);
    if (ping && owner.nonce === ping.nonce && sameEndpoint(owner.endpoint, ping.endpoint)) {
      throw new DaemonAlreadyRunningError("LSP daemon already running");
    }
    if (ping)
      continue;
    if (isProcessAlive(owner.pid))
      throw new DaemonStartupDeferredError("owner_pid_live_unreachable");
    const reread = readDaemonOwner(paths);
    if (!reread || !sameOwner(reread, owner)) {
      throw new DaemonStartupDeferredError("owner_changed_during_cleanup");
    }
    cleanupDeadOwner(paths, owner);
    token = rotateAuthToken(paths);
    return token;
  }
  throw new DaemonStartupDeferredError("reachable_owner_mismatch");
}
function cleanupDeadOwner(paths, owner) {
  if (process.platform !== "win32" && existsSync(owner.endpoint.path)) {
    const stat = lstatSync2(owner.endpoint.path);
    if (stat.isSocket())
      unlinkSync3(owner.endpoint.path);
  }
  unlinkQuietly(paths.pid);
  unlinkQuietly(paths.endpoint);
  unlinkQuietly(paths.owner);
}
function newOwner(paths) {
  return {
    pid: process.pid,
    nonce: randomUUID2(),
    startedAt: new Date().toISOString(),
    endpoint: endpointIdentity(paths.socket)
  };
}
function parseOwner(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return null;
  const pid = Reflect.get(value, "pid");
  const nonce = Reflect.get(value, "nonce");
  const startedAt = Reflect.get(value, "startedAt");
  const endpoint = parseEndpoint(Reflect.get(value, "endpoint"));
  if (typeof pid !== "number" || typeof nonce !== "string" || typeof startedAt !== "string" || !endpoint)
    return null;
  return { pid, nonce, startedAt, endpoint };
}
function parseEndpoint(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return null;
  const kind = Reflect.get(value, "kind");
  const path = Reflect.get(value, "path");
  if (typeof path !== "string")
    return null;
  if (kind === undefined)
    return endpointIdentity(path);
  if (kind === "windows")
    return { kind, path };
  if (kind === "missing")
    return { kind, path };
  const dev = Reflect.get(value, "dev");
  const ino = Reflect.get(value, "ino");
  if (kind === "unix" && typeof dev === "number" && typeof ino === "number")
    return { kind, path, dev, ino };
  return null;
}

// src/proxy.ts
import { existsSync as existsSync16, realpathSync as realpathSync8 } from "node:fs";
import { basename as basename4, delimiter as delimiter4, dirname as dirname16, isAbsolute as isAbsolute6 } from "node:path";
// ../mcp-stdio-core/src/responses.ts
function successResponse(id, result) {
  return { jsonrpc: "2.0", id, result };
}
function errorResponse(id, code, message, data) {
  return { jsonrpc: "2.0", id, error: data === undefined ? { code, message } : { code, message, data } };
}
function jsonRpcId2(value) {
  return typeof value === "string" || typeof value === "number" || value === null ? value : null;
}
function messageFromError(error) {
  return error instanceof Error ? error.message : String(error);
}
// ../mcp-stdio-core/src/transport.ts
var HEADER_SEPARATOR = Buffer.from(`\r
\r
`);
async function* readStdioJsonRpcMessages(input) {
  let buffer = Buffer.alloc(0);
  for await (const chunk of input) {
    buffer = Buffer.concat([buffer, bufferFromChunk(chunk)]);
    while (true) {
      const result = readNextMessage(buffer);
      if (result.kind === "incomplete")
        break;
      buffer = result.remaining;
      if (result.message)
        yield result.message;
    }
  }
  const trailing = buffer.toString("utf8").trim();
  if (trailing.length > 0) {
    yield parseJsonPayload(trailing, "line");
  }
}
async function writeStdioJsonRpcResponse(output, response, responseMode) {
  const body = JSON.stringify(response);
  const payload = responseMode === "framed" ? `Content-Length: ${Buffer.byteLength(body, "utf8")}\r
\r
${body}` : `${body}
`;
  await writeChunk(output, payload);
}
function writeChunk(output, chunk) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const onError = (error) => {
      if (settled)
        return;
      settled = true;
      reject(error);
    };
    output.once("error", onError);
    try {
      output.write(chunk, (error) => {
        if (settled)
          return;
        settled = true;
        if (error) {
          queueMicrotask(() => output.removeListener("error", onError));
          reject(error);
          return;
        }
        output.removeListener("error", onError);
        resolve();
      });
    } catch (error) {
      output.removeListener("error", onError);
      if (settled)
        return;
      settled = true;
      reject(error);
    }
  });
}
function readNextMessage(buffer) {
  if (buffer.length === 0)
    return { kind: "incomplete" };
  return startsWithContentLength(buffer) ? readFramedMessage(buffer) : readLineMessage(buffer);
}
function readLineMessage(buffer) {
  const newlineIndex = buffer.indexOf(10);
  if (newlineIndex === -1)
    return { kind: "incomplete" };
  const line = buffer.subarray(0, newlineIndex).toString("utf8").replace(/\r$/, "");
  if (line.trim().length === 0) {
    return { kind: "complete", remaining: buffer.subarray(newlineIndex + 1) };
  }
  return {
    kind: "complete",
    message: parseJsonPayload(line, "line"),
    remaining: buffer.subarray(newlineIndex + 1)
  };
}
function readFramedMessage(buffer) {
  const separatorIndex = buffer.indexOf(HEADER_SEPARATOR);
  if (separatorIndex === -1)
    return { kind: "incomplete" };
  const headers = buffer.subarray(0, separatorIndex).toString("ascii");
  const contentLength = parseContentLength(headers);
  const bodyStart = separatorIndex + HEADER_SEPARATOR.length;
  if (contentLength === undefined) {
    return {
      kind: "complete",
      message: {
        kind: "parse_error",
        message: "Missing or invalid Content-Length header",
        responseMode: "framed"
      },
      remaining: buffer.subarray(bodyStart)
    };
  }
  const bodyEnd = bodyStart + contentLength;
  if (buffer.length < bodyEnd)
    return { kind: "incomplete" };
  const body = buffer.subarray(bodyStart, bodyEnd).toString("utf8");
  return {
    kind: "complete",
    message: parseJsonPayload(body, "framed"),
    remaining: buffer.subarray(bodyEnd)
  };
}
function startsWithContentLength(buffer) {
  const prefix = buffer.subarray(0, "content-length:".length).toString("ascii").toLowerCase();
  return prefix === "content-length:";
}
function parseContentLength(headers) {
  for (const line of headers.split(`\r
`)) {
    const match = /^content-length:\s*(\d+)$/i.exec(line);
    if (match === null)
      continue;
    const value = match[1];
    if (value === undefined)
      return;
    return Number(value);
  }
  return;
}
function parseJsonPayload(payload, responseMode) {
  try {
    return { kind: "request", payload: JSON.parse(payload), responseMode };
  } catch (error) {
    return { kind: "parse_error", message: error instanceof Error ? error.message : String(error), responseMode };
  }
}
function bufferFromChunk(chunk) {
  if (Buffer.isBuffer(chunk))
    return chunk;
  if (typeof chunk === "string")
    return Buffer.from(chunk);
  throw new TypeError(`Unsupported stdio chunk type: ${typeof chunk}`);
}

// ../mcp-stdio-core/src/server.ts
var DEFAULT_IDLE_TIMEOUT_MS = 10 * 60000;
var DEFAULT_PARENT_POLL_INTERVAL_MS = 30000;
var noopLog = () => {};
function isProcessAlive2(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return !hasErrorCode(error, "ESRCH");
  }
}
async function runJsonRpcStdioServer(config) {
  const log = config.log ?? noopLog;
  const idleTimeoutMs = config.idleTimeoutMs ?? DEFAULT_IDLE_TIMEOUT_MS;
  let isClosed = false;
  const idleTimer = createIdleTimer(idleTimeoutMs, log, () => {
    isClosed = true;
    config.onIdleTimeout?.();
    config.input.destroy();
  });
  const watchdog = createParentWatchdog(config.parentWatchdog, (parentPid, pollIntervalMs) => {
    isClosed = true;
    log("parent_exit", { parent_pid: parentPid, poll_interval_ms: pollIntervalMs });
    config.onParentExit?.();
    config.input.destroy();
  });
  log("stdio_started", { cwd: process.cwd(), idle_timeout_ms: idleTimeoutMs });
  idleTimer.arm();
  try {
    for await (const message of readStdioJsonRpcMessages(config.input)) {
      if (isClosed)
        break;
      idleTimer.arm();
      if (message.kind === "parse_error") {
        if (!await handleParseError(message, config, log))
          break;
        continue;
      }
      if (!await handleRequest(message, config, log))
        break;
    }
  } catch (error) {
    if (!(isClosed && hasErrorCode(error, "ERR_STREAM_PREMATURE_CLOSE")))
      throw error;
  } finally {
    idleTimer.clear();
    watchdog.clear();
    log("stdio_stopped");
  }
}
async function handleParseError(message, config, log) {
  log("parse_error", { message: message.message });
  const response = config.parseErrorResponse?.(message.message) ?? errorResponse(null, -32700, "Parse error", message.message);
  if (response === undefined)
    return true;
  return writeResponse(response, {
    output: config.output,
    responseMode: message.responseMode,
    log
  });
}
async function handleRequest(message, config, log) {
  const parsed = message.payload;
  const id = isPlainRecord(parsed) ? jsonRpcId2(parsed["id"]) : null;
  const method = isPlainRecord(parsed) && typeof parsed["method"] === "string" ? parsed["method"] : null;
  log("request", { id: id === null ? null : String(id), method });
  let response;
  try {
    response = await config.handler(parsed, config.handlerOptions);
  } catch (error) {
    if (config.onHandlerError === undefined)
      throw error;
    config.onHandlerError(error);
    return true;
  }
  if (response === undefined)
    return true;
  if (!await writeResponse(response, {
    output: config.output,
    responseMode: message.responseMode,
    log
  }))
    return false;
  log("response", { id: String(response.id), method, is_error: response.error !== undefined });
  return true;
}
async function writeResponse(response, context) {
  try {
    await writeStdioJsonRpcResponse(context.output, response, context.responseMode);
    return true;
  } catch (error) {
    if (!isTerminalOutputError(error))
      throw error;
    context.log("output_error", { message: messageFromError(error) });
    return false;
  }
}
function isTerminalOutputError(error) {
  if (!(error instanceof Error) || !("code" in error))
    return false;
  return error.code === "EPIPE" || error.code === "ERR_STREAM_DESTROYED" || error.code === "ERR_STREAM_WRITE_AFTER_END";
}
function hasErrorCode(error, code) {
  return error instanceof Error && "code" in error && error.code === code;
}
function createParentWatchdog(config, onDeadParent) {
  if (config === undefined)
    return { clear: () => {} };
  const pollIntervalMs = config.pollIntervalMs ?? DEFAULT_PARENT_POLL_INTERVAL_MS;
  if (pollIntervalMs <= 0)
    return { clear: () => {} };
  const parentPid = config.parentPid ?? process.ppid;
  const probeAlive = config.probeAlive ?? isProcessAlive2;
  let fired = false;
  const timer = setInterval(() => {
    if (fired)
      return;
    const alive = probeAlive(parentPid);
    config.onPoll?.(alive);
    if (alive)
      return;
    fired = true;
    onDeadParent(parentPid, pollIntervalMs);
  }, pollIntervalMs);
  timer.unref();
  return {
    clear: () => {
      clearInterval(timer);
    }
  };
}
function createIdleTimer(idleTimeoutMs, log, onTimeout) {
  let timer = null;
  return {
    arm: () => {
      if (timer !== null)
        clearTimeout(timer);
      if (idleTimeoutMs <= 0)
        return;
      timer = setTimeout(() => {
        log("idle_timeout", { idle_timeout_ms: idleTimeoutMs });
        onTimeout();
      }, idleTimeoutMs);
      timer.unref();
    },
    clear: () => {
      if (timer === null)
        return;
      clearTimeout(timer);
      timer = null;
    }
  };
}
// ../lsp-core/src/lsp/client-wrapper.ts
import { existsSync as existsSync12, realpathSync as realpathSync7, statSync as statSync6 } from "node:fs";
import { basename as basename3, dirname as dirname12, join as join6, resolve as resolve10 } from "node:path";

// ../lsp-core/src/request-context.ts
import { AsyncLocalStorage } from "node:async_hooks";
import { existsSync as existsSync2, realpathSync, statSync as statSync3 } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, dirname as dirname4, isAbsolute, join, relative, resolve } from "node:path";

class LspRequestContextParseError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "LspRequestContextParseError";
  }
}

class LspRequestContextUnavailableError extends Error {
  constructor() {
    super("LSP request context is required. Standalone MCP startup must install one with runWithRequestContext(createStandaloneMcpRequestContext()).");
    this.name = "LspRequestContextUnavailableError";
  }
}
var storage = new AsyncLocalStorage;
var CONTEXT_FIELDS = new Set(["cwd", "projectConfigPaths", "userConfigPath", "installDecisionsPath", "capabilities"]);
var CAPABILITY_FIELDS = new Set(["installDecisionTool"]);
function runWithRequestContext(context, fn) {
  return storage.run(context, fn);
}
function lspRequestContext() {
  const context = storage.getStore();
  if (!context)
    throw new LspRequestContextUnavailableError;
  return context;
}
function contextCwd() {
  return lspRequestContext().cwd;
}
function createStandaloneMcpRequestContext(input = {}) {
  const env = input.env ?? process.env;
  const cwd = canonicalCwd(input.cwd ?? env["LSP_TOOLS_MCP_CWD"] ?? process.cwd());
  const home = input.homeDir ?? homedir();
  const projectConfigPaths = translateProjectConfigEnv(env["LSP_TOOLS_MCP_PROJECT_CONFIG"], cwd);
  const userConfigPath = translateHomeConfigEnv(env["LSP_TOOLS_MCP_USER_CONFIG"], home, ".codex/lsp-client.json");
  const installDecisionsPath = translateHomeConfigEnv(env["LSP_TOOLS_MCP_INSTALL_DECISIONS"], home, ".codex/lsp-install-decisions.json");
  return parseLspRequestContext({
    cwd,
    projectConfigPaths,
    userConfigPath,
    installDecisionsPath,
    capabilities: { installDecisionTool: true }
  });
}
function parseLspRequestContext(value) {
  if (!isRecord2(value)) {
    throw new LspRequestContextParseError("invalid_context", "LSP request context must be an object.");
  }
  rejectUnknownFields(value, CONTEXT_FIELDS, "context");
  const cwd = stringField(value, "cwd");
  const projectConfigPaths = stringArrayField(value, "projectConfigPaths");
  const userConfigPath = stringField(value, "userConfigPath");
  const installDecisionsPath = stringField(value, "installDecisionsPath");
  const capabilities = capabilitiesField(value["capabilities"]);
  const canonical = canonicalCwd(cwd);
  for (const path of projectConfigPaths) {
    requireAbsolutePath(path, "projectConfigPaths");
    const projectPath = canonicalizeExistingOrNearestAncestor(path);
    if (!isPathInside(canonical, projectPath)) {
      throw new LspRequestContextParseError("project_config_outside_cwd", `Project LSP config path must be inside cwd: ${path}`);
    }
  }
  requireAbsolutePath(userConfigPath, "userConfigPath");
  requireAbsolutePath(installDecisionsPath, "installDecisionsPath");
  return {
    cwd: canonical,
    projectConfigPaths: projectConfigPaths.map((path) => canonicalizeExistingOrNearestAncestor(path)),
    userConfigPath,
    installDecisionsPath,
    capabilities
  };
}
function translateProjectConfigEnv(value, cwd) {
  if (value === undefined || value.length === 0)
    return [join(cwd, ".codex", "lsp-client.json")];
  return value.split(delimiter).filter((entry) => entry.length > 0).map((entry) => isAbsolute(entry) ? entry : join(cwd, entry));
}
function translateHomeConfigEnv(value, home, fallback) {
  if (value === undefined || value.length === 0)
    return join(home, fallback);
  return isAbsolute(value) ? value : join(home, value);
}
function canonicalCwd(cwd) {
  const resolved = resolve(cwd);
  if (!existsSync2(resolved) || !statSync3(resolved).isDirectory()) {
    throw new LspRequestContextParseError("invalid_cwd", `LSP request cwd must be an existing directory: ${cwd}`);
  }
  return realpathSync(resolved);
}
function canonicalizeExistingOrNearestAncestor(path) {
  let current = resolve(path);
  const suffix = [];
  while (true) {
    try {
      const existing = realpathSync(current);
      return suffix.length === 0 ? existing : join(existing, ...suffix);
    } catch (error) {
      if (!isMissingPathError(error))
        throw error;
      const parent = dirname4(current);
      if (parent === current)
        throw error;
      suffix.unshift(basename(current));
      current = parent;
    }
  }
}
function capabilitiesField(value) {
  if (!isRecord2(value)) {
    throw new LspRequestContextParseError("invalid_capabilities", "LSP request capabilities must be an object.");
  }
  rejectUnknownFields(value, CAPABILITY_FIELDS, "capabilities");
  const installDecisionTool = value["installDecisionTool"];
  if (typeof installDecisionTool !== "boolean") {
    throw new LspRequestContextParseError("invalid_install_decision_capability", "LSP request capabilities.installDecisionTool must be a boolean.");
  }
  return { installDecisionTool };
}
function stringField(value, field) {
  const fieldValue = value[field];
  if (typeof fieldValue !== "string" || fieldValue.length === 0) {
    throw new LspRequestContextParseError("invalid_field", `LSP request context.${field} must be a non-empty string.`);
  }
  return fieldValue;
}
function stringArrayField(value, field) {
  const fieldValue = value[field];
  if (!Array.isArray(fieldValue) || !fieldValue.every((item) => typeof item === "string" && item.length > 0)) {
    throw new LspRequestContextParseError("invalid_field", `LSP request context.${field} must be a non-empty string array.`);
  }
  return fieldValue;
}
function requireAbsolutePath(path, field) {
  if (!isAbsolute(path)) {
    throw new LspRequestContextParseError("relative_path", `LSP request context.${field} must be absolute: ${path}`);
  }
}
function isPathInside(parent, child) {
  const childPath = resolve(child);
  const relativePath = relative(parent, childPath);
  return relativePath === "" || !relativePath.startsWith("..") && !isAbsolute(relativePath);
}
function isMissingPathError(error) {
  const code = errorCode3(error);
  return code === "ENOENT" || code === "ENOTDIR";
}
function rejectUnknownFields(value, allowed, scope) {
  const unknown = Object.keys(value).filter((key) => !allowed.has(key));
  if (unknown.length > 0) {
    throw new LspRequestContextParseError("unknown_field", `Unknown LSP request ${scope} field: ${unknown.join(", ")}`);
  }
}
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function errorCode3(error) {
  if (!error || typeof error !== "object" || !("code" in error))
    return;
  const code = Reflect.get(error, "code");
  return typeof code === "string" ? code : undefined;
}

// ../lsp-core/src/lsp/effective-extension.ts
import { basename as basename2, extname } from "node:path";
var BASENAME_EXTENSIONS = {
  Dockerfile: ".dockerfile",
  Containerfile: ".dockerfile"
};
function effectiveExtension(filePath) {
  return BASENAME_EXTENSIONS[basename2(filePath)] ?? extname(filePath);
}

// ../lsp-core/src/lsp/errors.ts
class LspConnectionClosedError extends Error {
  constructor(serverId, root, message) {
    super(message ?? `LSP connection closed for ${serverId} at ${root}`);
    this.serverId = serverId;
    this.root = root;
    this.name = "LspConnectionClosedError";
  }
}

class LspProcessExitedError extends Error {
  constructor(serverId, root, exitCode, stderrTail) {
    const stderrSuffix = stderrTail ? `
stderr tail: ${stderrTail}` : "";
    super(`LSP server ${serverId} at ${root} exited with code ${exitCode ?? "null"}${stderrSuffix}`);
    this.serverId = serverId;
    this.root = root;
    this.exitCode = exitCode;
    this.stderrTail = stderrTail;
    this.name = "LspProcessExitedError";
  }
}

class LspRequestTimeoutError extends Error {
  constructor(method, stderrTail) {
    const stderrSuffix = stderrTail ? `
recent stderr: ${stderrTail}` : "";
    super(`LSP request timeout (method: ${method})${stderrSuffix}`);
    this.method = method;
    this.stderrTail = stderrTail;
    this.name = "LspRequestTimeoutError";
  }
}

class LspInvalidPathError extends Error {
  constructor() {
    super(...arguments);
    this.name = "LspInvalidPathError";
  }
}

class LspServerLookupError extends Error {
  constructor(message, lookup) {
    super(message);
    this.lookup = lookup;
    this.name = "LspServerLookupError";
  }
}

class LspServerInitializingError extends Error {
  constructor(originalError) {
    super(`LSP server is still initializing. Please retry in a few seconds. Original error: ${originalError.message}`);
    this.originalError = originalError;
    this.name = "LspServerInitializingError";
  }
}

class LspProcessSpawnError extends Error {
  constructor() {
    super(...arguments);
    this.name = "LspProcessSpawnError";
  }
}

class LspClientRespawnBudgetExceededError extends Error {
  constructor(serverId, root, retryLimit) {
    super(`LSP server ${serverId} at ${root} failed to stay alive; respawn budget exhausted ` + `(${retryLimit} consecutive dead generations). Retrying after the cooldown may succeed.`);
    this.serverId = serverId;
    this.root = root;
    this.retryLimit = retryLimit;
    this.name = "LspClientRespawnBudgetExceededError";
  }
}
function isLspDeadConnectionError(err) {
  return err instanceof LspConnectionClosedError || err instanceof LspProcessExitedError;
}

// ../lsp-core/src/lsp/cleanup-errors.ts
function writeCleanupError(message) {
  process.stderr.write(`${message}
`);
}
function reportBestEffortCleanupError(operation, error, logger = writeCleanupError) {
  const message = error instanceof Error ? error.message : String(error);
  logger(`[lsp] ignored ${operation} failure during cleanup: ${message}`);
}

// ../lsp-core/src/lsp/client.ts
import { resolve as resolve7 } from "node:path";
import { pathToFileURL as pathToFileURL4 } from "node:url";

// ../lsp-core/src/lsp/client-diagnostics.ts
import { resolve as resolve3 } from "node:path";

// ../lsp-core/src/lsp/connection.ts
import { pathToFileURL as pathToFileURL2 } from "node:url";

// ../lsp-core/src/lsp/server-requests.ts
import { pathToFileURL } from "node:url";
var CLIENT_SETTINGS = { json: { validate: { enable: true } } };
function workspaceFoldersFor(root) {
  return [{ uri: pathToFileURL(root).href, name: "workspace" }];
}
function isRecord3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function resolveConfigurationSection(settings, section) {
  if (typeof section !== "string" || section === "")
    return settings;
  let current = settings;
  for (const key of section.split(".")) {
    if (!isRecord3(current) || !Object.hasOwn(current, key))
      return null;
    current = current[key];
  }
  return current ?? null;
}
function configurationItems(params) {
  return isRecord3(params) && Array.isArray(params["items"]) ? params["items"] : [];
}
function registerServerRequestHandlers(connection, root) {
  connection.onRequest("workspace/configuration", (params) => configurationItems(params).map((item) => resolveConfigurationSection(CLIENT_SETTINGS, isRecord3(item) ? item["section"] : undefined)));
  connection.onRequest("workspace/workspaceFolders", () => workspaceFoldersFor(root));
  connection.onRequest("client/registerCapability", () => null);
  connection.onRequest("client/unregisterCapability", () => null);
  connection.onRequest("window/workDoneProgress/create", () => null);
  connection.onRequest("window/showMessageRequest", () => null);
}

// ../lsp-core/src/lsp/timer-provider.ts
var realTimerProvider = {
  now: () => Date.now(),
  setTimeout: (callback, delayMs) => setTimeout(callback, delayMs),
  clearTimeout: (handle) => clearTimeout(handle)
};
function repeatEvery(timers, intervalMs, tick) {
  let handle = null;
  const arm = () => {
    handle = timers.setTimeout(() => {
      tick();
      if (handle !== null)
        arm();
    }, intervalMs);
    if (typeof handle.unref === "function")
      handle.unref();
  };
  arm();
  return () => {
    if (handle !== null)
      timers.clearTimeout(handle);
    handle = null;
  };
}

// ../lsp-core/src/lsp/constants.ts
var DEFAULT_MAX_REFERENCES = 200;
var DEFAULT_MAX_SYMBOLS = 200;
var DEFAULT_MAX_DIAGNOSTICS = 200;
var DEFAULT_MAX_DIRECTORY_FILES = 50;
var REQUEST_TIMEOUT_MS = 15000;
var INIT_TIMEOUT_MS = 60000;
var IDLE_TIMEOUT_MS = 5 * 60000;
var MAX_RESIDENT_CLIENTS = 6;
var REAPER_INTERVAL_MS = 60000;
var STOP_HARD_KILL_TIMEOUT_MS = 5000;
var STOP_SIGKILL_GRACE_MS = 1000;
var CLIENT_RESPAWN_RETRY_LIMIT = 2;
var CLIENT_RESPAWN_COOLDOWN_MS = 60000;

// ../lsp-core/src/lsp/json-rpc-connection.ts
var HEADER_SEPARATOR2 = `\r
\r
`;
var PARSE_ERROR = -32700;
var INVALID_REQUEST = -32600;
var METHOD_NOT_FOUND = -32601;
var INTERNAL_ERROR = -32603;

class JsonRpcConnection {
  constructor(reader, writer) {
    this.reader = reader;
    this.writer = writer;
    this.pendingRequests = new Map;
    this.notificationHandlers = new Map;
    this.requestHandlers = new Map;
    this.closeHandlers = [];
    this.errorHandlers = [];
    this.inputBuffer = Buffer.alloc(0);
    this.nextRequestId = 1;
    this.listening = false;
    this.disposed = false;
    this.handleData = (chunk) => {
      const chunkBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, "utf8");
      this.inputBuffer = Buffer.concat([this.inputBuffer, chunkBuffer]);
      this.drainInputBuffer();
    };
    this.handleClose = () => {
      for (const handler of this.closeHandlers) {
        handler();
      }
    };
    this.handleStreamError = (error) => {
      this.emitError(error);
    };
  }
  listen() {
    if (this.listening)
      return;
    this.listening = true;
    this.reader.on("data", this.handleData);
    this.reader.on("close", this.handleClose);
    this.reader.on("end", this.handleClose);
    this.reader.on("error", this.handleStreamError);
    this.writer.on("error", this.handleStreamError);
  }
  onNotification(method, handler) {
    this.notificationHandlers.set(method, handler);
  }
  onRequest(method, handler) {
    this.requestHandlers.set(method, handler);
  }
  onClose(handler) {
    this.closeHandlers.push(handler);
  }
  onError(handler) {
    this.errorHandlers.push(handler);
  }
  async sendRequest(method, params, options = {}) {
    if (this.disposed)
      throw new Error("JSON-RPC connection is disposed");
    const id = this.nextRequestId;
    this.nextRequestId += 1;
    const key = String(id);
    const message = params === undefined ? { jsonrpc: "2.0", id, method } : { jsonrpc: "2.0", id, method, params };
    let requestWritten = false;
    let cancelAfterWrite = false;
    let settled = false;
    const writeCancel = () => this.writeMessage({ jsonrpc: "2.0", method: "$/cancelRequest", params: { id } });
    let rejectAfterCancelWrite;
    const responsePromise = new Promise((resolve, reject) => {
      const cleanup = () => {
        options.signal?.removeEventListener("abort", onAbort);
      };
      const settleCancel = () => {
        if (settled)
          return;
        settled = true;
        this.pendingRequests.delete(key);
        cleanup();
        const rejectCancelled = () => reject(abortError(options.signal));
        rejectAfterCancelWrite = async () => {
          try {
            await writeCancel();
          } catch (error) {
            this.emitError(toError(error));
          }
          rejectCancelled();
        };
        if (!requestWritten) {
          cancelAfterWrite = true;
          return;
        }
        rejectAfterCancelWrite();
      };
      const onAbort = () => settleCancel();
      this.pendingRequests.set(key, {
        resolve(result) {
          settled = true;
          cleanup();
          resolve(result);
        },
        reject(error) {
          settled = true;
          cleanup();
          reject(error);
        },
        cleanup
      });
      if (options.signal?.aborted) {
        settleCancel();
        return;
      }
      options.signal?.addEventListener("abort", onAbort, { once: true });
    });
    if (settled)
      return responsePromise;
    try {
      await this.writeMessage(message);
      requestWritten = true;
      if (cancelAfterWrite)
        await rejectAfterCancelWrite?.();
    } catch (error) {
      if (settled)
        return responsePromise;
      const pending = this.pendingRequests.get(key);
      if (pending) {
        pending.cleanup();
        this.pendingRequests.delete(key);
      }
      throw error;
    }
    return responsePromise;
  }
  pendingRequestCount() {
    return this.pendingRequests.size;
  }
  async sendNotification(method, params) {
    if (this.disposed)
      return;
    const message = params === undefined ? { jsonrpc: "2.0", method } : { jsonrpc: "2.0", method, params };
    await this.writeMessage(message);
  }
  dispose() {
    if (this.disposed)
      return;
    this.disposed = true;
    this.reader.off("data", this.handleData);
    this.reader.off("close", this.handleClose);
    this.reader.off("end", this.handleClose);
    this.reader.off("error", this.handleStreamError);
    this.writer.off("error", this.handleStreamError);
    for (const pending of this.pendingRequests.values()) {
      pending.cleanup();
      pending.reject(new Error("JSON-RPC connection disposed"));
    }
    this.pendingRequests.clear();
    this.notificationHandlers.clear();
    this.requestHandlers.clear();
  }
  drainInputBuffer() {
    while (true) {
      const headerEnd = this.inputBuffer.indexOf(HEADER_SEPARATOR2);
      if (headerEnd === -1)
        return;
      const headers = this.inputBuffer.subarray(0, headerEnd).toString("ascii");
      const contentLength = parseContentLength2(headers);
      if (contentLength === null) {
        this.inputBuffer = Buffer.alloc(0);
        this.emitError(new Error("JSON-RPC message is missing Content-Length header"));
        return;
      }
      const bodyStart = headerEnd + Buffer.byteLength(HEADER_SEPARATOR2);
      const bodyEnd = bodyStart + contentLength;
      if (this.inputBuffer.length < bodyEnd)
        return;
      const body = this.inputBuffer.subarray(bodyStart, bodyEnd).toString("utf8");
      this.inputBuffer = this.inputBuffer.subarray(bodyEnd);
      this.dispatchBody(body);
    }
  }
  dispatchBody(body) {
    let parsed;
    try {
      parsed = JSON.parse(body);
    } catch (error) {
      this.writeError(null, PARSE_ERROR, error instanceof Error ? error.message : "Parse error").catch((writeError) => this.emitError(toError(writeError)));
      return;
    }
    if (!isJsonRpcObject(parsed)) {
      this.writeError(null, INVALID_REQUEST, "Invalid JSON-RPC message").catch((error) => this.emitError(toError(error)));
      return;
    }
    if ("id" in parsed && (("result" in parsed) || ("error" in parsed))) {
      this.handleResponse(parsed);
      return;
    }
    if (typeof parsed["method"] !== "string") {
      const id = getMessageId(parsed) ?? null;
      this.writeError(id, INVALID_REQUEST, "Invalid JSON-RPC method").catch((error) => this.emitError(toError(error)));
      return;
    }
    if ("id" in parsed) {
      this.handleRequest(parsed);
      return;
    }
    this.handleNotification(parsed["method"], parsed["params"]);
  }
  handleResponse(message) {
    const id = getMessageId(message);
    if (id === undefined)
      return;
    const pending = this.pendingRequests.get(String(id));
    if (!pending)
      return;
    this.pendingRequests.delete(String(id));
    pending.cleanup();
    if ("error" in message) {
      pending.reject(jsonRpcErrorToError(message["error"]));
      return;
    }
    pending.resolve(message["result"]);
  }
  handleNotification(method, params) {
    const handler = this.notificationHandlers.get(method);
    if (!handler)
      return;
    try {
      handler(params);
    } catch (error) {
      if (error instanceof Error) {
        this.emitError(error);
        return;
      }
      this.emitError(new Error(String(error)));
    }
  }
  handleRequest(message) {
    const id = getMessageId(message);
    if (id === undefined) {
      this.writeError(null, INVALID_REQUEST, "Invalid JSON-RPC id").catch((error) => this.emitError(toError(error)));
      return;
    }
    const method = typeof message["method"] === "string" ? message["method"] : "";
    const handler = this.requestHandlers.get(method);
    if (!handler) {
      this.writeError(id, METHOD_NOT_FOUND, `Method not found: ${method}`).catch((error) => this.emitError(toError(error)));
      return;
    }
    Promise.resolve().then(() => handler(message["params"])).then((result) => this.writeMessage({ jsonrpc: "2.0", id, result }), (error) => this.writeError(id, INTERNAL_ERROR, toError(error).message)).catch((error) => this.emitError(toError(error)));
  }
  async writeError(id, code, message) {
    await this.writeMessage({ jsonrpc: "2.0", id, error: { code, message } });
  }
  writeMessage(message) {
    const body = JSON.stringify(message);
    const payload = `Content-Length: ${Buffer.byteLength(body, "utf8")}\r
\r
${body}`;
    return new Promise((resolve, reject) => {
      this.writer.write(payload, (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
  emitError(error) {
    for (const handler of this.errorHandlers) {
      handler(error);
    }
  }
}
function abortError(signal) {
  const reason = signal?.reason;
  if (reason instanceof Error)
    return reason;
  const error = new Error(typeof reason === "string" ? reason : "LSP request cancelled");
  error.name = "AbortError";
  return error;
}
function parseContentLength2(headers) {
  for (const line of headers.split(`\r
`)) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1)
      continue;
    const name = line.slice(0, separatorIndex).trim().toLowerCase();
    if (name !== "content-length")
      continue;
    const value = Number.parseInt(line.slice(separatorIndex + 1).trim(), 10);
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  return null;
}
function isJsonRpcObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function getMessageId(message) {
  const id = message["id"];
  if (typeof id === "number" || typeof id === "string" || id === null)
    return id;
  return;
}
function jsonRpcErrorToError(value) {
  if (!isJsonRpcObject(value))
    return new Error("JSON-RPC request failed");
  const message = typeof value["message"] === "string" ? value["message"] : "JSON-RPC request failed";
  const error = new Error(message);
  if (typeof value["code"] === "number") {
    error.name = `JsonRpcError(${value["code"]})`;
  }
  return error;
}
function toError(error) {
  return error instanceof Error ? error : new Error(String(error));
}

// ../lsp-core/src/lsp/process.ts
import { spawn, spawnSync } from "node:child_process";
import { existsSync as existsSync3, statSync as statSync4 } from "node:fs";
import { delimiter as delimiter2, join as join2 } from "node:path";
function isMissingProcessError(error) {
  if (!(error instanceof Error) || !("code" in error))
    return false;
  return error.code === "ESRCH";
}
function reportKillError(context, error) {
  if (!isMissingProcessError(error)) {
    reportBestEffortCleanupError(context, error);
  }
}
function validateCwd(cwd) {
  try {
    if (!existsSync3(cwd)) {
      return { valid: false, error: `Working directory does not exist: ${cwd}` };
    }
    const stats = statSync4(cwd);
    if (!stats.isDirectory()) {
      return { valid: false, error: `Path is not a directory: ${cwd}` };
    }
    return { valid: true };
  } catch (err) {
    return {
      valid: false,
      error: `Cannot access working directory: ${cwd} (${err instanceof Error ? err.message : String(err)})`
    };
  }
}
function guardPipeErrors(stream, pipe) {
  stream.on("error", (error) => {
    if (stream.listenerCount("error") > 1)
      return;
    reportBestEffortCleanupError(`server ${pipe}`, error);
  });
}
function wrap(proc) {
  const exitedPromise = new Promise((resolve) => {
    proc.once("close", (code) => resolve(code ?? 0));
    proc.once("error", () => resolve(1));
  });
  if (!proc.stdin || !proc.stdout || !proc.stderr) {
    throw new LspProcessSpawnError("Spawned process is missing one of stdin/stdout/stderr pipes");
  }
  guardPipeErrors(proc.stdin, "stdin");
  guardPipeErrors(proc.stdout, "stdout");
  guardPipeErrors(proc.stderr, "stderr");
  return {
    stdin: proc.stdin,
    stdout: proc.stdout,
    stderr: proc.stderr,
    get pid() {
      return proc.pid ?? undefined;
    },
    get exitCode() {
      return proc.exitCode;
    },
    get killed() {
      return proc.killed;
    },
    exited: exitedPromise,
    kill(signal) {
      killProcessTree(proc, signal ?? "SIGTERM");
    }
  };
}
function killProcessTree(proc, signal) {
  if (proc.pid === undefined)
    return;
  if (process.platform === "win32") {
    const result = spawnSync("taskkill", ["/pid", String(proc.pid), "/f", "/t"], {
      stdio: "ignore",
      windowsHide: true
    });
    if (!result.error && result.status === 0)
      return;
    if (result.error)
      reportKillError("windows process tree kill", result.error);
  }
  if (process.platform !== "win32") {
    try {
      process.kill(-proc.pid, signal);
      return;
    } catch (error) {
      reportKillError("process group kill", error);
    }
  }
  try {
    proc.kill(signal);
  } catch (error) {
    reportKillError("process kill", error);
  }
}
function isWindowsShellShim(command) {
  const lowerCommand = command.toLowerCase();
  return lowerCommand.endsWith(".cmd") || lowerCommand.endsWith(".bat");
}
function splitPath(pathValue, platform) {
  const separator = platform === "win32" ? ";" : delimiter2;
  return pathValue.split(separator).filter(Boolean);
}
function getWindowsPathExtensions(env) {
  const rawExtensions = env["PATHEXT"] ?? ".COM;.EXE;.BAT;.CMD";
  const extensions = rawExtensions.split(";").map((extension) => extension.trim()).filter(Boolean).map((extension) => extension.startsWith(".") ? extension : `.${extension}`);
  return [...new Set([...extensions, ".exe", ".cmd", ".bat", ""])];
}
function resolveWindowsCommand(command, env) {
  const hasPathSeparator = command.includes("/") || command.includes("\\");
  const pathValue = env["PATH"] ?? env["Path"] ?? "";
  const baseDirectories = hasPathSeparator ? [""] : splitPath(pathValue, "win32");
  const extensions = getWindowsPathExtensions(env);
  for (const baseDirectory of baseDirectories) {
    for (const extension of extensions) {
      const candidate = baseDirectory ? join2(baseDirectory, `${command}${extension}`) : `${command}${extension}`;
      if (existsSync3(candidate))
        return candidate;
    }
  }
  return command;
}
function createSpawnCommand(command, platform = process.platform, commandProcessor = process.env["ComSpec"] ?? "cmd.exe", env = process.env) {
  const [cmd, ...args] = command;
  if (!cmd) {
    throw new LspProcessSpawnError("[lsp] empty command");
  }
  if (platform !== "win32") {
    return { command: cmd, args, shell: false };
  }
  const resolvedCommand = resolveWindowsCommand(cmd, env);
  if (!isWindowsShellShim(resolvedCommand)) {
    return { command: resolvedCommand, args, shell: false };
  }
  return {
    command: commandProcessor,
    args: ["/d", "/s", "/c", resolvedCommand, ...args],
    shell: false
  };
}
function spawnProcess(command, options) {
  const cwdValidation = validateCwd(options.cwd);
  if (!cwdValidation.valid) {
    throw new LspInvalidPathError(`[lsp] ${cwdValidation.error}`);
  }
  const [cmd] = command;
  if (!cmd) {
    throw new LspProcessSpawnError("[lsp] empty command");
  }
  const preparedCommand = createSpawnCommand(command, process.platform, process.env["ComSpec"] ?? "cmd.exe", options.env);
  const proc = spawn(preparedCommand.command, preparedCommand.args, {
    cwd: options.cwd,
    env: options.env,
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true,
    shell: preparedCommand.shell,
    detached: process.platform !== "win32"
  });
  return wrap(proc);
}

// ../lsp-core/src/lsp/transport-protocol.ts
function isRecord4(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseDiagnosticsParams(params) {
  if (!isRecord4(params) || typeof params["uri"] !== "string")
    return null;
  const diagnostics = Array.isArray(params["diagnostics"]) ? params["diagnostics"].filter(isDiagnostic) : [];
  const version = typeof params["version"] === "number" ? params["version"] : undefined;
  return { uri: params["uri"], diagnostics, ...version === undefined ? {} : { version } };
}
function createLspSpawnEnv(_root, input) {
  return { ...input };
}
function isDiagnostic(value) {
  return isRecord4(value) && isRange(value["range"]) && typeof value["message"] === "string";
}
function isRange(value) {
  return isRecord4(value) && isPosition(value["start"]) && isPosition(value["end"]);
}
function isPosition(value) {
  return isRecord4(value) && typeof value["line"] === "number" && typeof value["character"] === "number";
}

// ../lsp-core/src/lsp/transport.ts
class LspClientNotStartedError extends Error {
  constructor(serverId, root) {
    super("LSP client not started");
    this.serverId = serverId;
    this.root = root;
    this.name = "LspClientNotStartedError";
  }
}

class LspClientTransport {
  constructor(root, server, timeouts = {}) {
    this.root = root;
    this.server = server;
    this.proc = null;
    this.connection = null;
    this.stderrBuffer = [];
    this.processExited = false;
    this.diagnosticsStore = new Map;
    this.workspaceApplyEditHandler = null;
    this.diagnosticPullSupported = false;
    this.documentFormattingSupported = false;
    this.requestTimeoutMs = timeouts.requestTimeoutMs ?? REQUEST_TIMEOUT_MS;
    this.initializeTimeoutMs = timeouts.initializeTimeoutMs ?? INIT_TIMEOUT_MS;
    this.timerProvider = timeouts.timerProvider ?? realTimerProvider;
  }
  pid() {
    return this.proc?.pid;
  }
  command() {
    return [...this.server.command];
  }
  setWorkspaceApplyEditHandler(handler) {
    this.workspaceApplyEditHandler = handler;
  }
  hasWorkspaceApplyEditHandler() {
    return this.workspaceApplyEditHandler !== null;
  }
  setDiagnosticPullSupported(supported) {
    this.diagnosticPullSupported = supported;
  }
  isDiagnosticPullSupported() {
    return this.diagnosticPullSupported;
  }
  setDocumentFormattingSupported(supported) {
    this.documentFormattingSupported = supported;
  }
  isDocumentFormattingSupported() {
    return this.documentFormattingSupported;
  }
  handlePublishDiagnostics(params) {
    this.diagnosticsStore.set(params.uri, [...params.diagnostics]);
  }
  async start() {
    const env = createLspSpawnEnv(this.root, {
      ...process.env,
      ...this.server.env
    });
    this.proc = spawnProcess(this.server.command, {
      cwd: this.root,
      env
    });
    this.startStderrReading();
    if (this.proc.exitCode !== null) {
      const stderr = this.stderrBuffer.join(`
`);
      throw new LspProcessExitedError(this.server.id, this.root, this.proc.exitCode, stderr.slice(-2000));
    }
    this.connection = new JsonRpcConnection(this.proc.stdout, this.proc.stdin);
    this.connection.onNotification("textDocument/publishDiagnostics", (params) => {
      const diagnosticsParams = parseDiagnosticsParams(params);
      if (diagnosticsParams?.uri) {
        this.handlePublishDiagnostics(diagnosticsParams);
      }
    });
    registerServerRequestHandlers(this.connection, this.root);
    if (this.workspaceApplyEditHandler) {
      this.connection.onRequest("workspace/applyEdit", this.workspaceApplyEditHandler);
    }
    this.connection.onClose(() => {
      this.processExited = true;
    });
    this.connection.onError((error) => {
      reportBestEffortCleanupError("connection error notification", error);
    });
    this.connection.listen();
  }
  startStderrReading() {
    if (!this.proc)
      return;
    this.proc.stderr.setEncoding("utf-8");
    this.proc.stderr.on("data", (chunk) => {
      this.stderrBuffer.push(chunk);
      if (this.stderrBuffer.length > 100) {
        this.stderrBuffer.shift();
      }
    });
  }
  isConnectionClosedError(error) {
    if (!(error instanceof Error)) {
      return false;
    }
    const code = "code" in error && typeof error.code === "string" ? error.code : undefined;
    return code === "ERR_STREAM_DESTROYED" || /connection closed|connection is disposed|stream was destroyed/i.test(error.message);
  }
  async sendRequest(method, ...args) {
    if (!this.connection)
      throw new LspClientNotStartedError(this.server.id, this.root);
    if (this.processExited || this.proc && this.proc.exitCode !== null) {
      const stderrTail = this.stderrBuffer.slice(-10).join(`
`);
      throw new LspProcessExitedError(this.server.id, this.root, this.proc?.exitCode ?? null, stderrTail || undefined);
    }
    const options = args[1];
    const timeoutMs = options?.timeoutMs ?? this.requestTimeoutMs;
    const timeoutController = new AbortController;
    const timeoutHandle = this.timerProvider.setTimeout(() => {
      const stderrTail = this.stderrBuffer.slice(-5).join(`
`);
      timeoutController.abort(new LspRequestTimeoutError(method, stderrTail || undefined));
    }, timeoutMs);
    const combinedSignal = combineAbortSignals(options?.signal, timeoutController.signal);
    try {
      const result = args.length === 0 ? await this.connection.sendRequest(method, undefined, { signal: combinedSignal.signal }) : await this.connection.sendRequest(method, args[0], { signal: combinedSignal.signal });
      return result;
    } catch (error) {
      if (this.processExited || this.proc && this.proc.exitCode !== null) {
        throw new LspProcessExitedError(this.server.id, this.root, this.proc?.exitCode ?? null, this.stderrBuffer.slice(-10).join(`
`) || undefined);
      }
      if (this.isConnectionClosedError(error)) {
        throw new LspConnectionClosedError(this.server.id, this.root, error.message);
      }
      throw error;
    } finally {
      this.timerProvider.clearTimeout(timeoutHandle);
      combinedSignal.dispose();
    }
  }
  async sendNotification(method, ...args) {
    if (!this.connection)
      return;
    if (this.processExited || this.proc && this.proc.exitCode !== null)
      return;
    try {
      if (args.length === 0) {
        await this.connection.sendNotification(method);
      } else {
        await this.connection.sendNotification(method, args[0]);
      }
    } catch (error) {
      if (this.isConnectionClosedError(error)) {
        throw new LspConnectionClosedError(this.server.id, this.root, error.message);
      }
      throw error;
    }
  }
  isAlive() {
    return this.proc !== null && !this.processExited && this.proc.exitCode === null;
  }
  async stop() {
    if (this.connection) {
      try {
        await this.sendRequest("shutdown");
      } catch (error) {
        reportBestEffortCleanupError("shutdown request", error instanceof Error ? error : String(error));
      }
      try {
        await this.sendNotification("exit");
      } catch (error) {
        reportBestEffortCleanupError("exit notification", error instanceof Error ? error : String(error));
      }
      try {
        this.connection.dispose();
      } catch (error) {
        reportBestEffortCleanupError("connection dispose", error instanceof Error ? error : String(error));
      }
      this.connection = null;
    }
    const proc = this.proc;
    if (proc) {
      this.proc = null;
      let exitedBeforeTimeout = false;
      try {
        proc.kill();
        let timeoutId;
        const timeoutPromise = new Promise((resolve) => {
          timeoutId = setTimeout(resolve, STOP_HARD_KILL_TIMEOUT_MS);
        });
        await Promise.race([
          proc.exited.then(() => {
            exitedBeforeTimeout = true;
          }).finally(() => {
            if (timeoutId)
              clearTimeout(timeoutId);
          }),
          timeoutPromise
        ]);
        if (!exitedBeforeTimeout) {
          try {
            proc.kill("SIGKILL");
            await Promise.race([
              proc.exited,
              new Promise((resolve) => setTimeout(resolve, STOP_SIGKILL_GRACE_MS))
            ]);
          } catch (error) {
            reportBestEffortCleanupError("hard process kill", error instanceof Error ? error : String(error));
          }
        }
      } catch (error) {
        reportBestEffortCleanupError("process stop", error instanceof Error ? error : String(error));
      }
    }
    this.processExited = true;
    this.diagnosticsStore.clear();
  }
  getStoredDiagnostics(uri) {
    return this.diagnosticsStore.get(uri) ?? [];
  }
}
function combineAbortSignals(primary, secondary) {
  const controller = new AbortController;
  const abortFrom = (signal) => {
    if (!controller.signal.aborted)
      controller.abort(signal.reason);
  };
  const onPrimaryAbort = () => {
    if (primary)
      abortFrom(primary);
  };
  const onSecondaryAbort = () => abortFrom(secondary);
  if (primary?.aborted)
    abortFrom(primary);
  else
    primary?.addEventListener("abort", onPrimaryAbort, { once: true });
  if (secondary.aborted)
    abortFrom(secondary);
  else
    secondary.addEventListener("abort", onSecondaryAbort, { once: true });
  return {
    signal: controller.signal,
    dispose: () => {
      primary?.removeEventListener("abort", onPrimaryAbort);
      secondary.removeEventListener("abort", onSecondaryAbort);
    }
  };
}

// ../lsp-core/src/lsp/connection.ts
var TYPESCRIPT_TSSERVER_REQUEST = "typescript.tsserverRequest";
function supportsDiagnosticPull(capabilities) {
  if (capabilities === undefined)
    return false;
  return Object.hasOwn(capabilities, "diagnosticProvider");
}
function supportsDocumentFormatting(capabilities) {
  if (capabilities === undefined)
    return false;
  const provider = capabilities.documentFormattingProvider;
  if (provider === undefined || provider === null || provider === false)
    return false;
  return provider === true || typeof provider === "object";
}

class LspClientConnection extends LspClientTransport {
  constructor() {
    super(...arguments);
    this.supportsTypeScriptServerRequests = false;
  }
  async initialize() {
    const rootUri = pathToFileURL2(this.root).href;
    const result = await this.sendRequest("initialize", {
      processId: process.pid,
      rootUri,
      rootPath: this.root,
      workspaceFolders: workspaceFoldersFor(this.root),
      capabilities: {
        textDocument: {
          hover: { contentFormat: ["markdown", "plaintext"] },
          definition: { linkSupport: true },
          references: {},
          documentSymbol: { hierarchicalDocumentSymbolSupport: true },
          publishDiagnostics: {},
          formatting: { dynamicRegistration: false },
          rename: {
            prepareSupport: true,
            prepareSupportDefaultBehavior: 1
          },
          codeAction: {
            codeActionLiteralSupport: {
              codeActionKind: {
                valueSet: [
                  "quickfix",
                  "refactor",
                  "refactor.extract",
                  "refactor.inline",
                  "refactor.rewrite",
                  "source",
                  "source.organizeImports",
                  "source.fixAll"
                ]
              }
            },
            isPreferredSupport: true,
            disabledSupport: true,
            dataSupport: true,
            resolveSupport: {
              properties: ["edit", "command"]
            }
          }
        },
        workspace: {
          symbol: {},
          workspaceFolders: true,
          configuration: true,
          ...this.hasWorkspaceApplyEditHandler() ? { applyEdit: true } : {},
          workspaceEdit: {
            documentChanges: true,
            resourceOperations: ["create", "rename", "delete"]
          }
        }
      },
      initializationOptions: this.server.initialization
    }, { timeoutMs: this.initializeTimeoutMs });
    this.setDiagnosticPullSupported(supportsDiagnosticPull(result?.capabilities));
    this.setDocumentFormattingSupported(supportsDocumentFormatting(result?.capabilities));
    const commands = result?.capabilities?.executeCommandProvider?.commands;
    this.supportsTypeScriptServerRequests = Array.isArray(commands) && commands.includes(TYPESCRIPT_TSSERVER_REQUEST);
    await this.sendNotification("initialized", {});
    await this.sendNotification("workspace/didChangeConfiguration", {
      settings: CLIENT_SETTINGS
    });
  }
}

// ../lsp-core/src/lsp/workspace-document-state.ts
import { readFileSync as readFileSync4, realpathSync as realpathSync2 } from "node:fs";
import { relative as relative2, resolve as resolve2 } from "node:path";
import { pathToFileURL as pathToFileURL3 } from "node:url";

// ../lsp-core/src/lsp/language-mappings.ts
var SYMBOL_KIND_MAP = {
  1: "File",
  2: "Module",
  3: "Namespace",
  4: "Package",
  5: "Class",
  6: "Method",
  7: "Property",
  8: "Field",
  9: "Constructor",
  10: "Enum",
  11: "Interface",
  12: "Function",
  13: "Variable",
  14: "Constant",
  15: "String",
  16: "Number",
  17: "Boolean",
  18: "Array",
  19: "Object",
  20: "Key",
  21: "Null",
  22: "EnumMember",
  23: "Struct",
  24: "Event",
  25: "Operator",
  26: "TypeParameter"
};
var SEVERITY_MAP = {
  1: "error",
  2: "warning",
  3: "information",
  4: "hint"
};
var EXT_TO_LANG = {
  ".abap": "abap",
  ".bat": "bat",
  ".bib": "bibtex",
  ".bibtex": "bibtex",
  ".clj": "clojure",
  ".cljs": "clojure",
  ".cljc": "clojure",
  ".edn": "clojure",
  ".coffee": "coffeescript",
  ".c": "c",
  ".cpp": "cpp",
  ".cxx": "cpp",
  ".cc": "cpp",
  ".c++": "cpp",
  ".cs": "csharp",
  ".css": "css",
  ".d": "d",
  ".pas": "pascal",
  ".pascal": "pascal",
  ".diff": "diff",
  ".patch": "diff",
  ".dart": "dart",
  ".dockerfile": "dockerfile",
  ".ex": "elixir",
  ".exs": "elixir",
  ".erl": "erlang",
  ".hrl": "erlang",
  ".fs": "fsharp",
  ".fsi": "fsharp",
  ".fsx": "fsharp",
  ".fsscript": "fsharp",
  ".gitcommit": "git-commit",
  ".gitrebase": "git-rebase",
  ".go": "go",
  ".groovy": "groovy",
  ".gleam": "gleam",
  ".hbs": "handlebars",
  ".handlebars": "handlebars",
  ".hs": "haskell",
  ".html": "html",
  ".htm": "html",
  ".ini": "ini",
  ".java": "java",
  ".jl": "julia",
  ".js": "javascript",
  ".jsx": "javascriptreact",
  ".json": "json",
  ".jsonc": "jsonc",
  ".tex": "latex",
  ".latex": "latex",
  ".less": "less",
  ".lua": "lua",
  ".makefile": "makefile",
  makefile: "makefile",
  ".md": "markdown",
  ".markdown": "markdown",
  ".m": "objective-c",
  ".mm": "objective-cpp",
  ".pl": "perl",
  ".pm": "perl",
  ".pm6": "perl6",
  ".php": "php",
  ".ps1": "powershell",
  ".psm1": "powershell",
  ".pug": "jade",
  ".jade": "jade",
  ".py": "python",
  ".pyi": "python",
  ".r": "r",
  ".cshtml": "razor",
  ".razor": "razor",
  ".rb": "ruby",
  ".rake": "ruby",
  ".gemspec": "ruby",
  ".ru": "ruby",
  ".erb": "erb",
  ".html.erb": "erb",
  ".js.erb": "erb",
  ".css.erb": "erb",
  ".json.erb": "erb",
  ".rs": "rust",
  ".scss": "scss",
  ".sass": "sass",
  ".scala": "scala",
  ".shader": "shaderlab",
  ".sh": "shellscript",
  ".bash": "shellscript",
  ".zsh": "shellscript",
  ".ksh": "shellscript",
  ".sql": "sql",
  ".svelte": "svelte",
  ".swift": "swift",
  ".ts": "typescript",
  ".tsx": "typescriptreact",
  ".mts": "typescript",
  ".cts": "typescript",
  ".mtsx": "typescriptreact",
  ".ctsx": "typescriptreact",
  ".xml": "xml",
  ".xsl": "xsl",
  ".yaml": "yaml",
  ".yml": "yaml",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".vue": "vue",
  ".zig": "zig",
  ".zon": "zig",
  ".astro": "astro",
  ".ml": "ocaml",
  ".mli": "ocaml",
  ".tf": "terraform",
  ".tfvars": "terraform-vars",
  ".hcl": "hcl",
  ".nix": "nix",
  ".typ": "typst",
  ".typc": "typst",
  ".ets": "typescript",
  ".lhs": "haskell",
  ".kt": "kotlin",
  ".kts": "kotlin",
  ".prisma": "prisma",
  ".h": "c",
  ".hpp": "cpp",
  ".hh": "cpp",
  ".hxx": "cpp",
  ".h++": "cpp",
  ".objc": "objective-c",
  ".objcpp": "objective-cpp",
  ".fish": "fish",
  ".graphql": "graphql",
  ".gql": "graphql"
};
function getLanguageId(ext) {
  return EXT_TO_LANG[ext] ?? "plaintext";
}

// ../lsp-core/src/lsp/workspace-diagnostics-state.ts
class WorkspaceDiagnosticsState {
  constructor(findDocument, findByUri, options) {
    this.findDocument = findDocument;
    this.findByUri = findByUri;
    this.options = options;
  }
  getStoredDiagnostics(uri) {
    const state = this.findByUri(uri);
    return state?.lastPublish?.diagnostics ?? state?.pullCache?.diagnostics ?? [];
  }
  captureDiagnosticSnapshot(filePath) {
    const document = this.findDocument(filePath);
    if (!document)
      return null;
    return {
      document,
      uri: document.uri,
      version: document.version,
      documentGeneration: document.generation,
      publishGeneration: document.publishGeneration
    };
  }
  isCurrentSnapshot(snapshot) {
    const document = snapshot.document;
    return this.findByUri(snapshot.uri) === document && document.version === snapshot.version && document.generation === snapshot.documentGeneration;
  }
  getPullCache(snapshot) {
    const cache = snapshot.document.pullCache;
    return cache?.documentVersion === snapshot.version ? cache : null;
  }
  recordPullDiagnostics(snapshot, report) {
    snapshot.document.pullCache = {
      documentVersion: snapshot.version,
      diagnostics: [...report.diagnostics],
      ...report.resultId === undefined ? {} : { resultId: report.resultId }
    };
  }
  recordPublishedDiagnostics(params) {
    const document = this.findByUri(params.uri);
    if (!document)
      return;
    document.publishGeneration += 1;
    document.lastPublish = {
      diagnostics: [...params.diagnostics],
      documentGenerationAtArrival: document.generation,
      arrivedAt: this.options.timer.now(),
      ...params.version === undefined ? {} : { version: params.version }
    };
    this.notifyWaiters(document);
  }
  resolvePushDiagnostics(snapshot) {
    const publish = snapshot.document.lastPublish;
    if (!publish)
      return { status: "missing" };
    if (publish.version !== undefined) {
      return publish.version === snapshot.version ? { status: "ready", diagnostics: publish.diagnostics } : { status: "missing" };
    }
    if (publish.documentGenerationAtArrival < snapshot.documentGeneration)
      return { status: "missing" };
    const readyAt = publish.arrivedAt + this.options.versionlessPublishQuiescenceMs;
    const waitMs = Math.max(0, readyAt - this.options.timer.now());
    return waitMs === 0 ? { status: "ready", diagnostics: publish.diagnostics } : { status: "wait", waitMs };
  }
  previousPublish(snapshot) {
    const publish = snapshot.document.lastPublish;
    if (!publish)
      return;
    const earlier = publish.version === undefined ? publish.documentGenerationAtArrival < snapshot.documentGeneration : publish.version < snapshot.version;
    return earlier ? publish : undefined;
  }
  hasEarlierVersionlessCleanPublish(snapshot) {
    const publish = snapshot.document.lastPublish;
    return publish !== undefined && publish.version === undefined && publish.documentGenerationAtArrival < snapshot.documentGeneration && publish.diagnostics.length === 0;
  }
  waitForDiagnosticsActivity(snapshot, timeoutMs, signal) {
    if (signal?.aborted)
      return Promise.reject(diagnosticsAbortError(signal.reason));
    const document = snapshot.document;
    if (timeoutMs <= 0 || !this.isCurrentSnapshot(snapshot))
      return Promise.resolve();
    if (document.publishGeneration !== snapshot.publishGeneration)
      return Promise.resolve();
    const timers = this.options.timer;
    return new Promise((resolve, reject) => {
      const dispose = () => {
        timers.clearTimeout(timer);
        document.waiters.delete(finish);
        signal?.removeEventListener("abort", abort);
      };
      const finish = () => {
        dispose();
        resolve();
      };
      const abort = () => {
        dispose();
        reject(diagnosticsAbortError(signal?.reason));
      };
      const timer = timers.setTimeout(finish, timeoutMs);
      if (typeof timer.unref === "function")
        timer.unref();
      document.waiters.add(finish);
      signal?.addEventListener("abort", abort, { once: true });
    });
  }
  notifyWaiters(document) {
    for (const waiter of [...document.waiters])
      waiter();
  }
}
function diagnosticsAbortError(reason) {
  if (reason instanceof Error)
    return reason;
  const error = new Error(typeof reason === "string" ? reason : "operation cancelled");
  error.name = "AbortError";
  return error;
}

// ../lsp-core/src/lsp/workspace-document-state.ts
var WATCHED_FILE_BATCH_SIZE = 128;
var DEFAULT_VERSIONLESS_PUBLISH_QUIESCENCE_MS = 250;
function canonicalPath(filePath) {
  const absolute = resolve2(filePath);
  try {
    return realpathSync2(absolute);
  } catch {
    return absolute;
  }
}
function normalizeDocumentUri(uri) {
  let decoded = uri;
  try {
    decoded = decodeURIComponent(uri);
  } catch {
    decoded = uri;
  }
  if (process.platform !== "win32")
    return decoded;
  return decoded.replace(/^(file:\/\/\/)([a-z]):/, (_match, prefix, drive) => `${prefix}${drive.toUpperCase()}:`);
}
function isSameOrDescendant(candidate, parent) {
  const suffix = relative2(parent, candidate);
  return suffix === "" || !suffix.startsWith("..") && suffix !== "..";
}
function movedPath(candidate, oldPath, newPath) {
  const suffix = relative2(oldPath, candidate);
  return suffix === "" ? newPath : resolve2(newPath, suffix);
}

class WorkspaceDocumentState {
  constructor(sendNotification, clearDiagnostics, options = {}) {
    this.sendNotification = sendNotification;
    this.clearDiagnostics = clearDiagnostics;
    this.openDocuments = new Map;
    this.openByUri = new Map;
    this.openPromises = new Map;
    const timer = options.timerProvider ?? {
      now: options.now ?? (() => Date.now()),
      setTimeout: (callback, delayMs) => setTimeout(callback, delayMs),
      clearTimeout: (handle) => clearTimeout(handle)
    };
    this.diagnostics = new WorkspaceDiagnosticsState((path) => this.openDocuments.get(canonicalPath(path)), (uri) => this.openByUri.get(normalizeDocumentUri(uri)), {
      timer,
      versionlessPublishQuiescenceMs: options.versionlessPublishQuiescenceMs ?? DEFAULT_VERSIONLESS_PUBLISH_QUIESCENCE_MS
    });
  }
  async openFile(filePath) {
    const path = canonicalPath(filePath);
    const existingOpen = this.openPromises.get(path);
    if (existingOpen) {
      await existingOpen;
      return this.openFile(path);
    }
    const text = readFileSync4(path, "utf-8");
    const existing = this.openDocuments.get(path);
    if (!existing)
      return this.openDocumentSingleFlight(path, text);
    if (existing.text === text)
      return;
    await this.changeDocument(existing, text);
  }
  getVersion(filePath) {
    return this.openDocuments.get(canonicalPath(filePath))?.version;
  }
  validateVersions(operations) {
    const versions = new Map([...this.openDocuments].map(([path, state]) => [path, state.version]));
    for (const operation of operations) {
      if (operation.kind === "text") {
        const current = versions.get(operation.path);
        if (operation.documentVersion !== null && current !== operation.documentVersion) {
          const observed = current === undefined ? "closed document" : `open document version ${current}`;
          return {
            changeIndex: operation.changeIndex,
            message: `document version ${operation.documentVersion} does not match ${observed} for ${operation.path}`
          };
        }
        if (current !== undefined)
          versions.set(operation.path, current + 1);
        continue;
      }
      if (operation.kind === "rename") {
        const moved = [...versions].filter(([path]) => isSameOrDescendant(path, operation.oldPath));
        for (const [path] of moved)
          versions.delete(path);
        for (const [path] of moved)
          versions.set(movedPath(path, operation.oldPath, operation.newPath), 1);
        continue;
      }
      if (operation.kind === "delete") {
        for (const path of [...versions.keys()]) {
          if (isSameOrDescendant(path, operation.path))
            versions.delete(path);
        }
        continue;
      }
      if (operation.kind === "create" && operation.replaced && versions.has(operation.path)) {
        versions.set(operation.path, 1);
      }
    }
    return null;
  }
  async synchronize(delta) {
    const watched = [];
    for (const mutation of delta.operations)
      await this.synchronizeMutation(mutation, watched);
    for (let index = 0;index < watched.length; index += WATCHED_FILE_BATCH_SIZE) {
      await this.sendNotification("workspace/didChangeWatchedFiles", {
        changes: watched.slice(index, index + WATCHED_FILE_BATCH_SIZE)
      });
    }
  }
  async synchronizeMutation(mutation, watched) {
    if (mutation.kind === "text") {
      const state = this.openDocuments.get(mutation.path);
      if (state)
        await this.changeDocument(state, mutation.afterText);
      else
        watched.push({ uri: pathToFileURL3(mutation.path).href, type: 2 });
      return;
    }
    if (mutation.kind === "create") {
      const state = this.openDocuments.get(mutation.path);
      if (state) {
        await this.closeDocument(state);
        await this.openDocumentSingleFlight(mutation.path, readFileSync4(mutation.path, "utf-8"));
      } else {
        watched.push({ uri: pathToFileURL3(mutation.path).href, type: mutation.replaced ? 2 : 1 });
      }
      return;
    }
    if (mutation.kind === "rename") {
      const moved = [...this.openDocuments.values()].filter((state) => isSameOrDescendant(state.path, mutation.oldPath));
      for (const state of moved)
        await this.closeDocument(state);
      for (const state of moved) {
        const path = movedPath(state.path, mutation.oldPath, mutation.newPath);
        await this.openDocumentSingleFlight(path, readFileSync4(path, "utf-8"));
      }
      if (moved.length === 0) {
        watched.push({ uri: pathToFileURL3(mutation.oldPath).href, type: 3 });
        watched.push({ uri: pathToFileURL3(mutation.newPath).href, type: 1 });
      }
      return;
    }
    const removed = [...this.openDocuments.values()].filter((state) => isSameOrDescendant(state.path, mutation.path));
    for (const state of removed)
      await this.closeDocument(state);
    if (removed.length === 0)
      watched.push({ uri: pathToFileURL3(mutation.path).href, type: 3 });
  }
  async openDocumentSingleFlight(path, text) {
    const existing = this.openPromises.get(path);
    if (existing)
      return existing;
    const open = (async () => {
      const state = {
        path,
        uri: pathToFileURL3(path).href,
        languageId: getLanguageId(effectiveExtension(path)),
        text,
        version: 1,
        generation: 1,
        publishGeneration: 0,
        waiters: new Set
      };
      this.openDocuments.set(path, state);
      this.openByUri.set(normalizeDocumentUri(state.uri), state);
      await this.sendNotification("textDocument/didOpen", {
        textDocument: { uri: state.uri, languageId: state.languageId, version: state.version, text }
      });
    })().finally(() => {
      this.openPromises.delete(path);
    });
    this.openPromises.set(path, open);
    return open;
  }
  async changeDocument(state, text) {
    state.text = text;
    state.version += 1;
    state.generation += 1;
    this.clearDiagnostics(state.uri);
    this.diagnostics.notifyWaiters(state);
    await this.sendNotification("textDocument/didChange", {
      textDocument: { uri: state.uri, version: state.version },
      contentChanges: [{ text }]
    });
    await this.sendNotification("textDocument/didSave", { textDocument: { uri: state.uri }, text });
  }
  async closeDocument(state) {
    this.openDocuments.delete(state.path);
    this.openByUri.delete(normalizeDocumentUri(state.uri));
    this.clearDiagnostics(state.uri);
    this.diagnostics.notifyWaiters(state);
    await this.sendNotification("textDocument/didClose", { textDocument: { uri: state.uri } });
  }
}

// ../lsp-core/src/lsp/client-diagnostics.ts
var DIAGNOSTICS_FRESHNESS_TIMEOUT_MS = 3000;
var VERSIONLESS_PUBLISH_QUIESCENCE_MS = 250;
var TYPESCRIPT_DIAGNOSTIC_COMMANDS = [
  "syntacticDiagnosticsSync",
  "semanticDiagnosticsSync",
  "suggestionDiagnosticsSync"
];

class LspClientDiagnostics extends LspClientConnection {
  constructor(root, server, options) {
    super(root, server, options);
    this.diagnosticPullErrors = [];
    this.diagnosticsFreshnessTimeoutMs = options.diagnosticsFreshnessTimeoutMs ?? DIAGNOSTICS_FRESHNESS_TIMEOUT_MS;
    this.documents = new WorkspaceDocumentState((method, params) => this.sendNotification(method, params), (uri) => this.diagnosticsStore.delete(uri), {
      timerProvider: this.timerProvider,
      versionlessPublishQuiescenceMs: options.versionlessPublishQuiescenceMs ?? VERSIONLESS_PUBLISH_QUIESCENCE_MS
    });
  }
  getDiagnosticPullErrors() {
    return this.diagnosticPullErrors;
  }
  getStoredDiagnostics(uri) {
    return [...this.documents.diagnostics.getStoredDiagnostics(uri)];
  }
  handlePublishDiagnostics(params) {
    super.handlePublishDiagnostics(params);
    this.documents.diagnostics.recordPublishedDiagnostics(params);
  }
  isUnsupportedDiagnosticPullError(error) {
    if (!(error instanceof Error))
      return false;
    const code = "code" in error && typeof error.code === "number" ? error.code : undefined;
    if (code === -32601)
      return true;
    return /unsupported|not supported|method not found|unknown request/i.test(error.message);
  }
  freshnessTimeout(absPath) {
    return {
      items: [],
      transientError: {
        kind: "freshness_timeout",
        message: `Timed out waiting for fresh diagnostics for ${absPath} within ${this.diagnosticsFreshnessTimeoutMs}ms.`
      }
    };
  }
  async confirmCleanTypeScriptDocument(snapshot, deadlineAt, signal) {
    for (const command of TYPESCRIPT_DIAGNOSTIC_COMMANDS) {
      const timeoutMs = deadlineAt - this.timerProvider.now();
      if (timeoutMs <= 0)
        return false;
      try {
        const report = await this.sendRequest("workspace/executeCommand", { command: TYPESCRIPT_TSSERVER_REQUEST, arguments: [command, { file: snapshot.uri }] }, { timeoutMs, signal });
        if (report?.type !== "response" || report.command !== command || report.success !== true)
          return false;
        if (!Array.isArray(report.body) || report.body.length !== 0)
          return false;
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof LspRequestTimeoutError || error instanceof Error && /^JsonRpcError\(/.test(error.name)) {
          return false;
        }
        throw error;
      }
    }
    return true;
  }
  async confirmCleanBeforePush(snapshot, deadlineAt, signal) {
    const race = new AbortController;
    const combined = combineAbortSignals(signal, race.signal);
    const documents = this.documents.diagnostics;
    try {
      const confirmed = await Promise.race([
        this.confirmCleanTypeScriptDocument(snapshot, deadlineAt, combined.signal),
        documents.waitForDiagnosticsActivity(snapshot, deadlineAt - this.timerProvider.now(), combined.signal).then(() => false)
      ]);
      signal?.throwIfAborted();
      return confirmed;
    } finally {
      race.abort();
      combined.dispose();
    }
  }
  async diagnostics(filePath, signal) {
    signal?.throwIfAborted();
    const absPath = resolve3(this.root, filePath);
    await this.documents.openFile(absPath);
    const deadlineAt = this.timerProvider.now() + this.diagnosticsFreshnessTimeoutMs;
    const documents = this.documents.diagnostics;
    let probedDocument;
    for (;; ) {
      signal?.throwIfAborted();
      const snapshot = documents.captureDiagnosticSnapshot(absPath);
      if (!snapshot)
        return this.freshnessTimeout(absPath);
      const push = documents.resolvePushDiagnostics(snapshot);
      if (push.status === "ready")
        return { items: [...push.diagnostics] };
      let pushFallbackOnly = !this.isDiagnosticPullSupported();
      if (!pushFallbackOnly) {
        const cached = documents.getPullCache(snapshot);
        try {
          const remainingMs = deadlineAt - this.timerProvider.now();
          if (remainingMs <= 0)
            return this.freshnessTimeout(absPath);
          const report = await this.sendRequest("textDocument/diagnostic", {
            textDocument: { uri: snapshot.uri },
            ...cached?.resultId === undefined ? {} : { previousResultId: cached.resultId }
          }, { timeoutMs: remainingMs, ...signal === undefined ? {} : { signal } });
          if (!documents.isCurrentSnapshot(snapshot))
            continue;
          if (report.kind !== "unchanged") {
            const diagnostics = report.items ?? [];
            documents.recordPullDiagnostics(snapshot, {
              kind: "full",
              diagnostics,
              ...report.resultId === undefined ? {} : { resultId: report.resultId }
            });
            return { items: [...diagnostics] };
          }
          if (cached !== null && cached.documentVersion === snapshot.version && cached.resultId === report.resultId) {
            return { items: [...cached.diagnostics] };
          }
        } catch (error) {
          if (this.isUnsupportedDiagnosticPullError(error)) {
            this.setDiagnosticPullSupported(false);
            continue;
          } else if (error instanceof LspRequestTimeoutError) {
            pushFallbackOnly = true;
          } else {
            this.diagnosticPullErrors.push(error instanceof Error ? error : new Error(String(error)));
            throw error;
          }
        }
      }
      if (!pushFallbackOnly)
        continue;
      const probed = probedDocument?.document === snapshot.document && probedDocument.version === snapshot.version;
      const remainingMs = deadlineAt - this.timerProvider.now();
      if (remainingMs <= 0) {
        if (!this.isDiagnosticPullSupported() && snapshot.publishGeneration === 0) {
          const cached = documents.getPullCache(snapshot);
          return { items: cached === null ? [] : [...cached.diagnostics] };
        }
        const previous = documents.previousPublish(snapshot);
        if (!this.isDiagnosticPullSupported() && !probed && previous) {
          return {
            items: [...previous.diagnostics],
            unconfirmed: {
              kind: "not_republished",
              message: `The language server did not republish diagnostics for ${absPath} within ${this.diagnosticsFreshnessTimeoutMs}ms. Its last diagnostics may not reflect the current edit.`
            }
          };
        }
        return this.freshnessTimeout(absPath);
      }
      if (push.status === "missing" && !this.isDiagnosticPullSupported() && this.supportsTypeScriptServerRequests && !probed && documents.hasEarlierVersionlessCleanPublish(snapshot)) {
        probedDocument = snapshot;
        const confirmed = await this.confirmCleanBeforePush(snapshot, deadlineAt, signal);
        signal?.throwIfAborted();
        if (confirmed && documents.isCurrentSnapshot(snapshot) && snapshot.document.publishGeneration === snapshot.publishGeneration) {
          return { items: [] };
        }
        continue;
      }
      const waitMs = push.status === "wait" ? Math.min(push.waitMs, remainingMs) : remainingMs;
      await documents.waitForDiagnosticsActivity(snapshot, waitMs, signal);
    }
  }
}

// ../lsp-core/src/lsp/workspace-apply-edit-failure.ts
var CONCURRENT_FAILURE_REASON_BY_PHASE = {
  applying: "workspace/applyEdit is already in progress for this workspace mutation",
  settled: "workspace/applyEdit was already handled for this workspace mutation"
};
function workspaceApplyEditConcurrentFailureReason(phase) {
  return CONCURRENT_FAILURE_REASON_BY_PHASE[phase];
}

// ../lsp-core/src/lsp/workspace-edit-commit.ts
import { existsSync as existsSync5, lstatSync as lstatSync4, renameSync as renameSync2, rmSync, writeFileSync } from "node:fs";

// ../lsp-core/src/lsp/workspace-edit-path.ts
import { existsSync as existsSync4, lstatSync as lstatSync3, readFileSync as readFileSync5, readdirSync, realpathSync as realpathSync3 } from "node:fs";
import { dirname as dirname5, isAbsolute as isAbsolute2, relative as relative3, resolve as resolve4 } from "node:path";
import { fileURLToPath } from "node:url";

class WorkspaceEditPathError extends Error {
  constructor(path, detail) {
    super(`${detail}: ${path}`);
    this.path = path;
    this.detail = detail;
    this.name = "WorkspaceEditPathError";
  }
}
function isPathInsideWorkspace(filePath, workspaceRoot) {
  const relativePath = relative3(workspaceRoot, filePath);
  return relativePath === "" || !relativePath.startsWith("..") && !isAbsolute2(relativePath);
}
function canonicalizeMissingPath(filePath) {
  let ancestor = filePath;
  while (!existsSync4(ancestor)) {
    const parent = dirname5(ancestor);
    if (parent === ancestor)
      throw new WorkspaceEditPathError(filePath, "no existing ancestor");
    ancestor = parent;
  }
  return resolve4(realpathSync3(ancestor), relative3(ancestor, filePath));
}
function canonicalWorkspaceRoot(workspaceRoot) {
  try {
    const canonical = realpathSync3(resolve4(workspaceRoot));
    if (!lstatSync3(canonical).isDirectory()) {
      return { success: false, error: `workspace root is not a directory: ${workspaceRoot}` };
    }
    return {
      success: true,
      path: canonical,
      requestedPath: resolve4(workspaceRoot),
      followedSymbolicLink: existsSync4(resolve4(workspaceRoot)) && lstatSync3(resolve4(workspaceRoot)).isSymbolicLink()
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { success: false, error: `workspace root ${workspaceRoot}: ${detail}` };
  }
}
function uriToCanonicalWorkspacePath(uri, workspaceRoot) {
  let requestedPath;
  try {
    const parsed = new URL(uri);
    if (parsed.protocol !== "file:" || parsed.search !== "" || parsed.hash !== "") {
      return { success: false, error: `non-file URI ${uri}` };
    }
    requestedPath = resolve4(fileURLToPath(parsed));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { success: false, error: `non-file URI ${uri}: ${detail}` };
  }
  try {
    const canonical = existsSync4(requestedPath) ? realpathSync3(requestedPath) : canonicalizeMissingPath(requestedPath);
    if (!isPathInsideWorkspace(canonical, workspaceRoot)) {
      return { success: false, error: `${requestedPath}: outside workspace ${workspaceRoot}` };
    }
    return {
      success: true,
      path: canonical,
      requestedPath,
      followedSymbolicLink: existsSync4(requestedPath) && lstatSync3(requestedPath).isSymbolicLink()
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { success: false, error: `${requestedPath}: ${detail}` };
  }
}
function snapshotPath(path, includeChildren) {
  if (!existsSync4(path))
    return { kind: "missing" };
  const stats = lstatSync3(path);
  if (stats.isFile())
    return { kind: "file", content: readFileSync5(path, "utf-8") };
  if (stats.isDirectory()) {
    return includeChildren ? { kind: "directory", children: readdirSync(path).sort() } : { kind: "directory" };
  }
  throw new WorkspaceEditPathError(path, "unsupported filesystem entry");
}

// ../lsp-core/src/lsp/workspace-edit-commit.ts
var DEFAULT_IO = {
  writeFile(path, content) {
    writeFileSync(path, content, "utf-8");
  },
  rename(oldPath, newPath) {
    renameSync2(oldPath, newPath);
  },
  remove(path, recursive) {
    rmSync(path, { recursive, force: false });
  }
};
function snapshotsEqual(expected, actual) {
  if (expected.kind !== actual.kind)
    return false;
  if (expected.kind === "file" && actual.kind === "file")
    return expected.content === actual.content;
  if (expected.kind === "directory" && actual.kind === "directory" && expected.children !== undefined) {
    return JSON.stringify(expected.children) === JSON.stringify(actual.children);
  }
  return true;
}
function liveSnapshot(path, expected) {
  return snapshotPath(path, expected.kind === "directory" && expected.children !== undefined);
}
function firstOperationIndex(plan) {
  return plan.operations[0]?.changeIndex ?? 0;
}
function failedCommit(plan, failure) {
  const { message, changeIndex, mutations = [], filesModified = [], totalEdits = 0, lateAbort = false } = failure;
  return {
    result: {
      success: false,
      filesModified,
      totalEdits,
      errors: [`change ${changeIndex}: ${message}`],
      failedChange: changeIndex,
      ...lateAbort ? { lateAbort: true } : {}
    },
    delta: mutationDelta(mutations),
    fingerprint: plan.fingerprint
  };
}
function verifySnapshots(plan) {
  for (const [path, expected] of plan.snapshots) {
    let actual;
    try {
      actual = liveSnapshot(path, expected);
    } catch (error) {
      const changeIndex = plan.firstChangeByPath.get(path) ?? firstOperationIndex(plan);
      const detail = error instanceof Error ? error.message : String(error);
      return failedCommit(plan, { message: `cannot verify snapshot for ${path}: ${detail}`, changeIndex });
    }
    if (!snapshotsEqual(expected, actual)) {
      const changeIndex = plan.firstChangeByPath.get(path) ?? firstOperationIndex(plan);
      return failedCommit(plan, { message: `workspace state changed before commit: ${path}`, changeIndex });
    }
  }
  return null;
}
function addModifiedPath(paths, path) {
  if (!paths.includes(path))
    paths.push(path);
}
function reportedPath(plan, path) {
  return plan.reportedPathByCanonical.get(path) ?? path;
}
function changedPathsForMutation(mutation) {
  return mutation.kind === "rename" ? [mutation.oldPath, mutation.newPath] : [mutation.path];
}
function mutationDelta(operations) {
  const changedPaths = new Set;
  for (const operation of operations) {
    for (const path of changedPathsForMutation(operation))
      changedPaths.add(path);
  }
  return { operations, changedPaths: [...changedPaths].sort() };
}
function resolveIo(overrides) {
  return {
    writeFile: overrides?.writeFile ?? DEFAULT_IO.writeFile,
    rename: overrides?.rename ?? DEFAULT_IO.rename,
    remove: overrides?.remove ?? DEFAULT_IO.remove
  };
}
function commitOperation(context, operation) {
  const { plan, io, accumulator } = context;
  if (operation.kind === "noop")
    return;
  if (operation.kind === "text") {
    io.writeFile(operation.path, operation.afterText);
    accumulator.mutations.push({
      kind: "text",
      path: operation.path,
      beforeText: operation.beforeText,
      afterText: operation.afterText
    });
    addModifiedPath(accumulator.filesModified, reportedPath(plan, operation.path));
    accumulator.totalEdits += operation.editCount;
    return;
  }
  if (operation.kind === "create") {
    io.writeFile(operation.path, "");
    accumulator.mutations.push({ kind: "create", path: operation.path, replaced: operation.replaced });
    addModifiedPath(accumulator.filesModified, reportedPath(plan, operation.path));
    return;
  }
  if (operation.kind === "rename") {
    if (operation.replaceDestination) {
      const targetKind = existsSync5(operation.newPath) && lstatSync4(operation.newPath).isDirectory() ? "directory" : "file";
      io.remove(operation.newPath, targetKind === "directory");
      accumulator.mutations.push({ kind: "delete", path: operation.newPath, targetKind });
      addModifiedPath(accumulator.filesModified, reportedPath(plan, operation.newPath));
    }
    io.rename(operation.oldPath, operation.newPath);
    accumulator.mutations.push({
      kind: "rename",
      oldPath: operation.oldPath,
      newPath: operation.newPath,
      sourceKind: operation.sourceKind
    });
    addModifiedPath(accumulator.filesModified, reportedPath(plan, operation.newPath));
    return;
  }
  io.remove(operation.path, operation.recursive);
  accumulator.mutations.push({
    kind: "delete",
    path: operation.path,
    targetKind: operation.targetKind
  });
  addModifiedPath(accumulator.filesModified, reportedPath(plan, operation.path));
}
function commitWorkspaceEditPlan(plan, options = {}) {
  if (options.signal?.aborted) {
    return failedCommit(plan, { message: "cancelled before commit", changeIndex: firstOperationIndex(plan) });
  }
  const stale = verifySnapshots(plan);
  if (stale)
    return stale;
  if (options.signal?.aborted) {
    return failedCommit(plan, { message: "cancelled before commit", changeIndex: firstOperationIndex(plan) });
  }
  const io = resolveIo(options.io);
  const accumulator = { mutations: [], filesModified: [], totalEdits: 0 };
  const context = { plan, io, accumulator };
  let lateAbort = false;
  for (const operation of plan.operations) {
    try {
      commitOperation(context, operation);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      return failedCommit(plan, {
        message: `I/O failure during ${operation.kind}: ${detail}`,
        changeIndex: operation.changeIndex,
        mutations: accumulator.mutations,
        filesModified: accumulator.filesModified,
        totalEdits: accumulator.totalEdits,
        lateAbort: lateAbort || options.signal?.aborted === true
      });
    }
    if (options.signal?.aborted)
      lateAbort = true;
  }
  const result = {
    success: true,
    filesModified: accumulator.filesModified,
    totalEdits: accumulator.totalEdits,
    errors: [],
    ...lateAbort ? { lateAbort: true } : {}
  };
  return { result, delta: mutationDelta(accumulator.mutations), fingerprint: plan.fingerprint };
}

// ../lsp-core/src/lsp/workspace-edit-fingerprint.ts
import { createHash } from "node:crypto";
function canonicalFingerprint(operations) {
  const canonical = operations.map((operation) => {
    switch (operation.kind) {
      case "text":
        return {
          kind: operation.kind,
          changeIndex: operation.changeIndex,
          path: operation.path,
          edits: operation.edits,
          version: operation.version
        };
      case "rename":
        return {
          kind: operation.kind,
          changeIndex: operation.changeIndex,
          oldPath: operation.oldPath,
          newPath: operation.newPath,
          overwrite: operation.overwrite,
          ignoreIfExists: operation.ignoreIfExists
        };
      case "create":
        return {
          kind: operation.kind,
          changeIndex: operation.changeIndex,
          path: operation.path,
          overwrite: operation.overwrite,
          ignoreIfExists: operation.ignoreIfExists
        };
      case "delete":
        return {
          kind: operation.kind,
          changeIndex: operation.changeIndex,
          path: operation.path,
          recursive: operation.recursive,
          ignoreIfNotExists: operation.ignoreIfNotExists
        };
    }
  });
  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

// ../lsp-core/src/lsp/workspace-edit-types.ts
class WorkspaceEditValidationError extends Error {
  constructor(changeIndex, detail) {
    super(`change ${changeIndex}: ${detail}`);
    this.changeIndex = changeIndex;
    this.detail = detail;
    this.name = "WorkspaceEditValidationError";
  }
}

// ../lsp-core/src/lsp/workspace-edit-parse-helpers.ts
function isRecord5(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parsePosition(value) {
  if (!isRecord5(value) || typeof value["line"] !== "number" || typeof value["character"] !== "number") {
    return null;
  }
  return { line: value["line"], character: value["character"] };
}
function parseRange(value) {
  if (!isRecord5(value))
    return null;
  const start = parsePosition(value["start"]);
  const end = parsePosition(value["end"]);
  return start && end ? { start, end } : null;
}
function parseTextEdits(value, changeIndex) {
  if (!Array.isArray(value)) {
    throw new WorkspaceEditValidationError(changeIndex, "text edits must be an array");
  }
  const edits = [];
  for (const candidate of value) {
    if (!isRecord5(candidate) || typeof candidate["newText"] !== "string") {
      throw new WorkspaceEditValidationError(changeIndex, "text edit requires range and newText");
    }
    if ("annotationId" in candidate) {
      throw new WorkspaceEditValidationError(changeIndex, "annotated text edits are unsupported");
    }
    const range = parseRange(candidate["range"]);
    if (!range)
      throw new WorkspaceEditValidationError(changeIndex, "text edit range is malformed");
    edits.push({ range, newText: candidate["newText"] });
  }
  return edits;
}
function parseBooleanOption(options, key, changeIndex) {
  const value = options[key];
  if (value === undefined)
    return false;
  if (typeof value !== "boolean") {
    throw new WorkspaceEditValidationError(changeIndex, `${key} must be boolean`);
  }
  return value;
}
function parseOptions(value, allowed, changeIndex) {
  if (value === undefined)
    return {};
  if (!isRecord5(value))
    throw new WorkspaceEditValidationError(changeIndex, "resource options must be an object");
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key))
      throw new WorkspaceEditValidationError(changeIndex, `unsupported resource option ${key}`);
  }
  const parsed = {};
  for (const key of allowed)
    parsed[key] = parseBooleanOption(value, key, changeIndex);
  return parsed;
}

// ../lsp-core/src/lsp/workspace-edit-resource-parser.ts
function parseResourceChange(input) {
  const kind = input.change["kind"];
  if (kind === "create" || kind === "delete") {
    parseSinglePathResource(input, kind);
    return;
  }
  if (kind !== "rename") {
    throw new WorkspaceEditValidationError(input.changeIndex, `unsupported resource operation ${String(kind)}`);
  }
  parseRename(input);
}
function parseSinglePathResource(input, kind) {
  const { change, changeIndex, workspaceRoot, target } = input;
  if (typeof change["uri"] !== "string")
    throw new WorkspaceEditValidationError(changeIndex, `${kind}.uri is required`);
  const resolvedPath = uriToCanonicalWorkspacePath(change["uri"], workspaceRoot);
  if (!resolvedPath.success) {
    target.failures.push({ changeIndex, message: resolvedPath.error });
    return;
  }
  if (kind === "create") {
    const options = parseOptions(change["options"], ["overwrite", "ignoreIfExists"], changeIndex);
    target.operations.push({
      kind,
      changeIndex,
      path: resolvedPath.path,
      reportedPath: resolvedPath.requestedPath,
      overwrite: options["overwrite"] ?? false,
      ignoreIfExists: options["ignoreIfExists"] ?? false,
      followedSymbolicLink: resolvedPath.followedSymbolicLink
    });
    return;
  }
  const options = parseOptions(change["options"], ["recursive", "ignoreIfNotExists"], changeIndex);
  target.operations.push({
    kind,
    changeIndex,
    path: resolvedPath.path,
    reportedPath: resolvedPath.requestedPath,
    recursive: options["recursive"] ?? false,
    ignoreIfNotExists: options["ignoreIfNotExists"] ?? false,
    followedSymbolicLink: resolvedPath.followedSymbolicLink
  });
}
function parseRename(input) {
  const { change, changeIndex, workspaceRoot, target } = input;
  if (typeof change["oldUri"] !== "string" || typeof change["newUri"] !== "string") {
    throw new WorkspaceEditValidationError(changeIndex, "rename requires oldUri and newUri");
  }
  const oldPath = uriToCanonicalWorkspacePath(change["oldUri"], workspaceRoot);
  const newPath = uriToCanonicalWorkspacePath(change["newUri"], workspaceRoot);
  if (!oldPath.success || !newPath.success) {
    target.failures.push({
      changeIndex,
      message: !oldPath.success ? oldPath.error : !newPath.success ? newPath.error : "invalid rename path"
    });
    return;
  }
  const options = parseOptions(change["options"], ["overwrite", "ignoreIfExists"], changeIndex);
  target.operations.push({
    kind: "rename",
    changeIndex,
    oldPath: oldPath.path,
    newPath: newPath.path,
    reportedOldPath: oldPath.requestedPath,
    reportedNewPath: newPath.requestedPath,
    overwrite: options["overwrite"] ?? false,
    ignoreIfExists: options["ignoreIfExists"] ?? false,
    followedSymbolicLink: oldPath.followedSymbolicLink || newPath.followedSymbolicLink
  });
}

// ../lsp-core/src/lsp/workspace-edit-parser.ts
function failureResult(failures) {
  const sorted = [...failures].sort((left, right) => left.changeIndex - right.changeIndex);
  const first = sorted[0];
  return {
    success: false,
    filesModified: [],
    totalEdits: 0,
    errors: sorted.map((failure) => `change ${failure.changeIndex}: ${failure.message}`),
    ...first ? { failedChange: first.changeIndex } : {}
  };
}
function parseWorkspaceEdit(edit, workspaceRoot) {
  if (!isRecord5(edit))
    return { operations: [], failures: [{ changeIndex: 0, message: "No edit provided" }] };
  if (edit["changeAnnotations"] !== undefined) {
    return { operations: [], failures: [{ changeIndex: 0, message: "change annotations are unsupported" }] };
  }
  const hasChanges = edit["changes"] !== undefined;
  const hasDocumentChanges = edit["documentChanges"] !== undefined;
  if (hasChanges && hasDocumentChanges) {
    return {
      operations: [],
      failures: [{ changeIndex: 0, message: "changes and documentChanges cannot be combined" }]
    };
  }
  const target = { operations: [], failures: [] };
  if (hasChanges)
    return parseChanges(edit["changes"], workspaceRoot, target);
  return parseDocumentChanges(edit["documentChanges"], workspaceRoot, target);
}
function parseChanges(value, workspaceRoot, target) {
  if (!isRecord5(value))
    return { ...target, failures: [{ changeIndex: 0, message: "changes must be an object" }] };
  const entries = Object.entries(value).sort(([left], [right]) => left.localeCompare(right));
  for (const [changeIndex, [uri, rawEdits]] of entries.entries()) {
    const resolvedPath = uriToCanonicalWorkspacePath(uri, workspaceRoot);
    if (!resolvedPath.success) {
      target.failures.push({ changeIndex, message: resolvedPath.error });
      continue;
    }
    try {
      target.operations.push({
        kind: "text",
        changeIndex,
        path: resolvedPath.path,
        reportedPath: resolvedPath.requestedPath,
        edits: parseTextEdits(rawEdits, changeIndex),
        version: null
      });
    } catch (error) {
      if (error instanceof WorkspaceEditValidationError) {
        target.failures.push({ changeIndex, message: error.detail });
        continue;
      }
      throw error;
    }
  }
  return target;
}
function parseDocumentChanges(value, workspaceRoot, target) {
  if (value === undefined)
    return target;
  if (!Array.isArray(value)) {
    return { ...target, failures: [{ changeIndex: 0, message: "documentChanges must be an array" }] };
  }
  for (const [changeIndex, change] of value.entries()) {
    try {
      parseDocumentChange({ change, changeIndex, workspaceRoot, target });
    } catch (error) {
      if (error instanceof WorkspaceEditValidationError) {
        target.failures.push({ changeIndex, message: error.detail });
        continue;
      }
      throw error;
    }
  }
  return target;
}
function parseDocumentChange(input) {
  const { change, changeIndex, workspaceRoot, target } = input;
  if (!isRecord5(change))
    throw new WorkspaceEditValidationError(changeIndex, "document change must be an object");
  if ("annotationId" in change) {
    throw new WorkspaceEditValidationError(changeIndex, "annotated resource operations are unsupported");
  }
  if (typeof change["kind"] === "string") {
    parseResourceChange({ change, changeIndex, workspaceRoot, target });
    return;
  }
  const identifier = change["textDocument"];
  if (!isRecord5(identifier) || typeof identifier["uri"] !== "string") {
    throw new WorkspaceEditValidationError(changeIndex, "textDocument.uri is required");
  }
  const version = identifier["version"];
  if (version !== null && (!Number.isInteger(version) || typeof version !== "number" || version < 0)) {
    throw new WorkspaceEditValidationError(changeIndex, "document version must be null or a non-negative integer");
  }
  const resolvedPath = uriToCanonicalWorkspacePath(identifier["uri"], workspaceRoot);
  if (!resolvedPath.success) {
    target.failures.push({ changeIndex, message: resolvedPath.error });
    return;
  }
  target.operations.push({
    kind: "text",
    changeIndex,
    path: resolvedPath.path,
    reportedPath: resolvedPath.requestedPath,
    edits: parseTextEdits(change["edits"], changeIndex),
    version
  });
}

// ../lsp-core/src/lsp/workspace-edit-simulation.ts
import { dirname as dirname6, relative as relative4, resolve as resolve5 } from "node:path";

// ../lsp-core/src/lsp/workspace-edit-text.ts
function comparePosition(left, right) {
  return left.line === right.line ? left.character - right.character : left.line - right.line;
}
function positionsEqual(left, right) {
  return left.line === right.line && left.character === right.character;
}
function rangesEqual(left, right) {
  return positionsEqual(left.start, right.start) && positionsEqual(left.end, right.end);
}
function isEmptyRange(range) {
  return positionsEqual(range.start, range.end);
}
function formatRange(range) {
  return `${range.start.line + 1}:${range.start.character + 1}-${range.end.line + 1}:${range.end.character + 1}`;
}
function validatePosition(position, label, context) {
  const { lines, changeIndex } = context;
  if (!Number.isInteger(position.line) || !Number.isInteger(position.character)) {
    throw new WorkspaceEditValidationError(changeIndex, `${label} position must use integer line and character`);
  }
  if (position.line < 0 || position.character < 0) {
    throw new WorkspaceEditValidationError(changeIndex, `${label} position cannot be negative`);
  }
  const line = lines[position.line];
  if (line === undefined) {
    throw new WorkspaceEditValidationError(changeIndex, `${label} line ${position.line} is outside the document`);
  }
  if (position.character > line.length) {
    throw new WorkspaceEditValidationError(changeIndex, `${label} character ${position.character} is outside line ${position.line}`);
  }
}
function validateRange(range, lines, changeIndex) {
  const context = { lines, changeIndex };
  validatePosition(range.start, "start", context);
  validatePosition(range.end, "end", context);
  if (comparePosition(range.start, range.end) > 0) {
    throw new WorkspaceEditValidationError(changeIndex, `range ${formatRange(range)} ends before it starts`);
  }
}
function sortAndDeduplicate(edits) {
  const sorted = edits.map((edit, index) => ({ edit, index })).sort((left, right) => {
    const positionOrder = comparePosition(right.edit.range.start, left.edit.range.start);
    return positionOrder === 0 ? right.index - left.index : positionOrder;
  });
  const unique = [];
  for (const entry of sorted) {
    const previous = unique.at(-1);
    if (previous !== undefined && !isEmptyRange(entry.edit.range) && rangesEqual(previous.range, entry.edit.range) && previous.newText === entry.edit.newText) {
      continue;
    }
    unique.push(entry.edit);
  }
  return unique;
}
function validateNoOverlap(edits, changeIndex) {
  for (let index = 0;index < edits.length - 1; index += 1) {
    const later = edits[index];
    const earlier = edits[index + 1];
    if (later === undefined || earlier === undefined)
      continue;
    if (comparePosition(earlier.range.end, later.range.start) > 0) {
      throw new WorkspaceEditValidationError(changeIndex, `overlapping edits ${formatRange(earlier.range)} and ${formatRange(later.range)}`);
    }
  }
}
function applyNormalizedTextEdits(content, edits) {
  const lines = content.split(`
`);
  for (const edit of edits) {
    const { start, end } = edit.range;
    const startLine = lines[start.line];
    const endLine = lines[end.line];
    if (startLine === undefined || endLine === undefined)
      continue;
    const replacement = startLine.slice(0, start.character) + edit.newText + endLine.slice(end.character);
    lines.splice(start.line, end.line - start.line + 1, ...replacement.split(`
`));
  }
  return lines.join(`
`);
}
function normalizeTextEdits(content, edits, changeIndex) {
  const lines = content.split(`
`);
  for (const edit of edits) {
    validateRange(edit.range, lines, changeIndex);
  }
  const normalized = sortAndDeduplicate(edits);
  validateNoOverlap(normalized, changeIndex);
  return { edits: normalized, text: applyNormalizedTextEdits(content, normalized) };
}

// ../lsp-core/src/lsp/workspace-edit-simulation.ts
function isSameOrDescendant2(candidate, parent) {
  const relativePath = relative4(parent, candidate);
  return relativePath === "" || !relativePath.startsWith("..") && relativePath !== "..";
}
function removeVirtualSubtree(virtual, path) {
  for (const candidate of [...virtual.keys()]) {
    if (isSameOrDescendant2(candidate, path))
      virtual.delete(candidate);
  }
  virtual.set(path, { kind: "missing" });
}
function moveVirtualSubtree(virtual, oldPath, newPath) {
  const moved = [...virtual.entries()].filter(([candidate]) => isSameOrDescendant2(candidate, oldPath));
  removeVirtualSubtree(virtual, oldPath);
  removeVirtualSubtree(virtual, newPath);
  for (const [candidate, entry] of moved) {
    const suffix = relative4(oldPath, candidate);
    virtual.set(suffix === "" ? newPath : resolve5(newPath, suffix), entry);
  }
}
function virtualDirectoryHasChildren(virtual, path) {
  for (const [candidate, entry] of virtual) {
    if (candidate !== path && entry.kind !== "missing" && isSameOrDescendant2(candidate, path))
      return true;
  }
  return false;
}
function requireVirtualParent(virtual, path, changeIndex) {
  if (virtual.get(dirname6(path))?.kind !== "directory") {
    throw new WorkspaceEditValidationError(changeIndex, `parent directory does not exist for ${path}`);
  }
}
function simulateOperations(parsed, snapshots) {
  const virtual = new Map(snapshots);
  const planned = [];
  const failures = [];
  for (const operation of parsed) {
    try {
      planned.push(simulateOperation(operation, virtual));
    } catch (error) {
      if (error instanceof WorkspaceEditValidationError) {
        failures.push({ changeIndex: operation.changeIndex, message: error.detail });
        continue;
      }
      throw error;
    }
  }
  return { operations: planned, failures };
}
function simulateOperation(operation, virtual) {
  switch (operation.kind) {
    case "text":
      return simulateText(operation, virtual);
    case "create":
      return simulateCreate(operation, virtual);
    case "rename":
      return simulateRename(operation, virtual);
    case "delete":
      return simulateDelete(operation, virtual);
  }
}
function rejectSymbolicLink(operation) {
  if (operation.followedSymbolicLink) {
    throw new WorkspaceEditValidationError(operation.changeIndex, "resource operations through symbolic links are unsupported");
  }
}
function simulateText(operation, virtual) {
  const entry = virtual.get(operation.path);
  if (entry?.kind !== "file")
    throw new WorkspaceEditValidationError(operation.changeIndex, `${operation.path} is not a file`);
  const normalized = normalizeTextEdits(entry.content, operation.edits, operation.changeIndex);
  virtual.set(operation.path, { kind: "file", content: normalized.text });
  return {
    kind: "text",
    changeIndex: operation.changeIndex,
    path: operation.path,
    beforeText: entry.content,
    afterText: normalized.text,
    editCount: normalized.edits.length,
    documentVersion: operation.version
  };
}
function simulateCreate(operation, virtual) {
  rejectSymbolicLink(operation);
  requireVirtualParent(virtual, operation.path, operation.changeIndex);
  const target = virtual.get(operation.path) ?? { kind: "missing" };
  if (target.kind !== "missing") {
    if (operation.overwrite && target.kind === "file") {
      virtual.set(operation.path, { kind: "file", content: "" });
      return { kind: "create", changeIndex: operation.changeIndex, path: operation.path, replaced: true };
    }
    if (operation.ignoreIfExists)
      return { kind: "noop", changeIndex: operation.changeIndex };
    throw new WorkspaceEditValidationError(operation.changeIndex, `create target already exists: ${operation.path}`);
  }
  virtual.set(operation.path, { kind: "file", content: "" });
  return { kind: "create", changeIndex: operation.changeIndex, path: operation.path, replaced: false };
}
function simulateRename(operation, virtual) {
  rejectSymbolicLink(operation);
  const source = virtual.get(operation.oldPath) ?? { kind: "missing" };
  if (source.kind === "missing") {
    throw new WorkspaceEditValidationError(operation.changeIndex, `rename source does not exist: ${operation.oldPath}`);
  }
  if (operation.oldPath === operation.newPath)
    return { kind: "noop", changeIndex: operation.changeIndex };
  if (isSameOrDescendant2(operation.newPath, operation.oldPath)) {
    throw new WorkspaceEditValidationError(operation.changeIndex, "cannot rename a path into its own subtree");
  }
  requireVirtualParent(virtual, operation.newPath, operation.changeIndex);
  const destination = virtual.get(operation.newPath) ?? { kind: "missing" };
  if (destination.kind !== "missing" && !operation.overwrite) {
    if (operation.ignoreIfExists)
      return { kind: "noop", changeIndex: operation.changeIndex };
    throw new WorkspaceEditValidationError(operation.changeIndex, `rename target already exists: ${operation.newPath}`);
  }
  moveVirtualSubtree(virtual, operation.oldPath, operation.newPath);
  return {
    kind: "rename",
    changeIndex: operation.changeIndex,
    oldPath: operation.oldPath,
    newPath: operation.newPath,
    sourceKind: source.kind,
    replaceDestination: destination.kind !== "missing"
  };
}
function simulateDelete(operation, virtual) {
  rejectSymbolicLink(operation);
  const target = virtual.get(operation.path) ?? { kind: "missing" };
  if (target.kind === "missing") {
    if (operation.ignoreIfNotExists)
      return { kind: "noop", changeIndex: operation.changeIndex };
    throw new WorkspaceEditValidationError(operation.changeIndex, `delete target does not exist: ${operation.path}`);
  }
  if (target.kind === "directory" && !operation.recursive && virtualDirectoryHasChildren(virtual, operation.path)) {
    throw new WorkspaceEditValidationError(operation.changeIndex, `directory is not empty: ${operation.path}`);
  }
  removeVirtualSubtree(virtual, operation.path);
  return {
    kind: "delete",
    changeIndex: operation.changeIndex,
    path: operation.path,
    targetKind: target.kind,
    recursive: operation.recursive
  };
}

// ../lsp-core/src/lsp/workspace-edit-snapshot.ts
import { existsSync as existsSync6, lstatSync as lstatSync5, readdirSync as readdirSync2 } from "node:fs";
import { dirname as dirname7, resolve as resolve6 } from "node:path";
class WorkspaceSnapshotBuilder {
  constructor(workspaceRoot) {
    this.workspaceRoot = workspaceRoot;
    this.snapshots = new Map;
  }
  build(operations) {
    this.add(this.workspaceRoot, false);
    for (const operation of operations) {
      switch (operation.kind) {
        case "rename":
          this.add(operation.oldPath, true);
          this.add(operation.newPath, true);
          break;
        case "delete":
          this.add(operation.path, true);
          break;
        case "text":
        case "create":
          this.add(operation.path, false);
          break;
      }
    }
    return this.snapshots;
  }
  add(path, includeChildren) {
    let candidate = path;
    while (true) {
      const existing = this.snapshots.get(candidate);
      if (existing === undefined || includeChildren && existing.kind === "directory" && existing.children === undefined) {
        this.snapshots.set(candidate, snapshotPath(candidate, includeChildren && candidate === path));
      }
      if (candidate === this.workspaceRoot)
        break;
      candidate = dirname7(candidate);
    }
    if (!includeChildren || !existsSync6(path) || !lstatSync5(path).isDirectory())
      return;
    for (const child of readdirSync2(path))
      this.add(resolve6(path, child), true);
  }
}
function snapshotOperations(operations, workspaceRoot) {
  return new WorkspaceSnapshotBuilder(workspaceRoot).build(operations);
}

// ../lsp-core/src/lsp/workspace-edit-plan.ts
class PlanPathIndex {
  constructor() {
    this.firstChangeByPath = new Map;
    this.reportedPathByCanonical = new Map;
  }
  build(operations) {
    for (const operation of operations) {
      switch (operation.kind) {
        case "rename":
          this.add(operation.oldPath, operation.reportedOldPath, operation.changeIndex);
          this.add(operation.newPath, operation.reportedNewPath, operation.changeIndex);
          break;
        case "text":
        case "create":
        case "delete":
          this.add(operation.path, operation.reportedPath, operation.changeIndex);
          break;
      }
    }
  }
  add(path, reportedPath, changeIndex) {
    if (!this.firstChangeByPath.has(path))
      this.firstChangeByPath.set(path, changeIndex);
    if (!this.reportedPathByCanonical.has(path))
      this.reportedPathByCanonical.set(path, reportedPath);
  }
}
function fingerprintWorkspaceEdit(edit, workspaceRoot) {
  const root = canonicalWorkspaceRoot(workspaceRoot);
  if (!root.success)
    return { success: false, result: failureResult([{ changeIndex: 0, message: root.error }]) };
  const parsed = parseWorkspaceEdit(edit, root.path);
  if (parsed.failures.length > 0)
    return { success: false, result: failureResult(parsed.failures) };
  return { success: true, fingerprint: canonicalFingerprint(parsed.operations) };
}
function planWorkspaceEdit(edit, workspaceRoot) {
  const root = canonicalWorkspaceRoot(workspaceRoot);
  if (!root.success)
    return { success: false, result: failureResult([{ changeIndex: 0, message: root.error }]) };
  const parsed = parseWorkspaceEdit(edit, root.path);
  if (parsed.failures.length > 0)
    return { success: false, result: failureResult(parsed.failures) };
  let snapshots;
  try {
    snapshots = snapshotOperations(parsed.operations, root.path);
  } catch (error) {
    return {
      success: false,
      result: failureResult([{ changeIndex: 0, message: error instanceof Error ? error.message : String(error) }])
    };
  }
  const simulated = simulateOperations(parsed.operations, snapshots);
  if (simulated.failures.length > 0)
    return { success: false, result: failureResult(simulated.failures) };
  const paths = new PlanPathIndex;
  paths.build(parsed.operations);
  const plan = {
    workspaceRoot: root.path,
    operations: simulated.operations,
    snapshots,
    firstChangeByPath: paths.firstChangeByPath,
    reportedPathByCanonical: paths.reportedPathByCanonical,
    fingerprint: canonicalFingerprint(parsed.operations)
  };
  return { success: true, plan };
}

// ../lsp-core/src/lsp/workspace-mutation-controller.ts
function failure(message, failedChange, base) {
  return {
    success: false,
    filesModified: base?.filesModified ?? [],
    totalEdits: base?.totalEdits ?? 0,
    errors: [message],
    ...failedChange === undefined ? {} : { failedChange },
    ...base?.lateAbort ? { lateAbort: true } : {}
  };
}
function responseFor(result) {
  if (result.success)
    return { applied: true };
  return {
    applied: false,
    failureReason: result.errors[0] ?? "workspace edit failed",
    ...result.failedChange === undefined ? {} : { failedChange: result.failedChange }
  };
}
function isRecord6(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

class WorkspaceMutationController {
  constructor(workspaceRoot, documents) {
    this.workspaceRoot = workspaceRoot;
    this.documents = documents;
    this.activeLease = null;
    this.nextLeaseId = 1;
  }
  setIo(io) {
    this.io = io;
  }
  acquire(signal) {
    if (this.activeLease)
      return { success: false, result: failure("workspace mutation is already in progress") };
    if (signal?.aborted)
      return { success: false, result: failure("cancelled before mutating request") };
    const lease = {
      id: this.nextLeaseId,
      phase: "idle",
      ...signal === undefined ? {} : { signal }
    };
    this.nextLeaseId += 1;
    this.activeLease = lease;
    return { success: true, lease };
  }
  release(lease) {
    if (this.activeLease?.id !== lease.id)
      return;
    this.activeLease.phase = "sealed";
    this.activeLease = null;
  }
  isBeforeCommit(lease) {
    return this.activeLease?.id === lease.id && this.activeLease.phase === "idle";
  }
  async handleApplyEdit(params) {
    const lease = this.activeLease;
    if (!lease)
      return { applied: false, failureReason: "workspace/applyEdit requires an active workspace mutation" };
    if (lease.phase !== "idle") {
      return {
        applied: false,
        failureReason: workspaceApplyEditConcurrentFailureReason(lease.phase === "applying" ? "applying" : "settled")
      };
    }
    lease.phase = "applying";
    lease.applyCompletion = new Promise((resolve) => {
      lease.resolveApply = resolve;
    });
    const edit = isRecord6(params) ? params["edit"] : undefined;
    const record = edit === undefined ? { fingerprint: null, result: failure("workspace/applyEdit params.edit is required", 0) } : await this.applyEdit(edit, lease);
    lease.serverApply = record;
    lease.phase = "settled";
    lease.resolveApply?.();
    return responseFor(record.result);
  }
  async reconcileRename(leaseToken, edit) {
    const lease = this.requireActiveLease(leaseToken);
    if (!lease)
      return { edit, apply: failure("workspace mutation lease ended before rename reconciliation") };
    if (lease.phase === "applying")
      await lease.applyCompletion;
    if (lease.serverApply)
      return this.reconcileServerApply(lease.serverApply, edit);
    lease.phase = "sealed";
    if (!edit)
      return { edit, apply: failure("No edit provided") };
    const applied = await this.applyEdit(edit, lease);
    return { edit, apply: applied.result };
  }
  reconcileServerApply(record, edit) {
    if (!edit)
      return { edit, apply: record.result };
    const fingerprint = fingerprintWorkspaceEdit(edit, this.workspaceRoot);
    if (fingerprint.success && record.fingerprint !== null && fingerprint.fingerprint === record.fingerprint) {
      return { edit, apply: record.result };
    }
    return {
      edit,
      apply: failure("rename result conflicts with server-applied workspace edit", 0, record.result)
    };
  }
  async applyEdit(edit, lease) {
    const planned = planWorkspaceEdit(edit, this.workspaceRoot);
    if (!planned.success)
      return { fingerprint: null, result: planned.result };
    const versionFailure = this.documents.validateVersions(planned.plan.operations);
    if (versionFailure) {
      return {
        fingerprint: planned.plan.fingerprint,
        result: failure(versionFailure.message, versionFailure.changeIndex)
      };
    }
    const commit = commitWorkspaceEditPlan(planned.plan, {
      ...lease.signal === undefined ? {} : { signal: lease.signal },
      ...this.io === undefined ? {} : { io: this.io }
    });
    let result = commit.result;
    if (commit.delta.operations.length > 0) {
      try {
        await this.documents.synchronize(commit.delta);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        result = failure(`document synchronization failed after filesystem commit: ${message}`, undefined, result);
      }
    }
    if (lease.signal?.aborted && !result.lateAbort)
      result = { ...result, lateAbort: true };
    return { fingerprint: planned.plan.fingerprint, result };
  }
  requireActiveLease(lease) {
    return this.activeLease?.id === lease.id ? this.activeLease : null;
  }
}

// ../lsp-core/src/lsp/client.ts
class LspClient extends LspClientDiagnostics {
  constructor(root, server, options = {}) {
    super(root, server, options);
    this.workspaceMutations = new WorkspaceMutationController(root, this.documents);
    this.setWorkspaceApplyEditHandler((params) => this.workspaceMutations.handleApplyEdit(params));
  }
  async openFile(filePath) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.documents.openFile(absPath);
  }
  getOpenDocumentVersion(filePath) {
    return this.documents.getVersion(this.resolveWorkspacePath(filePath));
  }
  setWorkspaceEditIo(io) {
    this.workspaceMutations.setIo(io);
  }
  async definition(filePath, line, character, signal) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const options = signal === undefined ? {} : { signal };
    return this.sendRequest("textDocument/definition", {
      textDocument: { uri: pathToFileURL4(absPath).href },
      position: { line: line - 1, character }
    }, options);
  }
  async references(filePath, line, character, includeDeclaration = true, signal) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const options = signal === undefined ? {} : { signal };
    return this.sendRequest("textDocument/references", {
      textDocument: { uri: pathToFileURL4(absPath).href },
      position: { line: line - 1, character },
      context: { includeDeclaration }
    }, options);
  }
  async documentSymbols(filePath, signal) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const options = signal === undefined ? {} : { signal };
    return this.sendRequest("textDocument/documentSymbol", {
      textDocument: { uri: pathToFileURL4(absPath).href }
    }, options);
  }
  async formatDocument(filePath, options, signal) {
    if (!this.isDocumentFormattingSupported())
      return null;
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const requestOptions = signal === undefined ? {} : { signal };
    const edits = await this.sendRequest("textDocument/formatting", {
      textDocument: { uri: pathToFileURL4(absPath).href },
      options
    }, requestOptions);
    return edits ?? [];
  }
  async workspaceSymbols(query, signal) {
    const options = signal === undefined ? {} : { signal };
    return this.sendRequest("workspace/symbol", { query }, options);
  }
  async prepareRename(filePath, line, character, signal) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const options = signal === undefined ? {} : { signal };
    return this.sendRequest("textDocument/prepareRename", {
      textDocument: { uri: pathToFileURL4(absPath).href },
      position: { line: line - 1, character }
    }, options);
  }
  async rename(filePath, line, character, newName, signal) {
    const absPath = this.resolveWorkspacePath(filePath);
    await this.openFile(absPath);
    const acquired = this.workspaceMutations.acquire(signal);
    if (!acquired.success)
      return { edit: null, apply: acquired.result };
    const preCommitSignal = createPreCommitAbortSignal(signal, () => this.workspaceMutations.isBeforeCommit(acquired.lease));
    try {
      const renameParams = {
        textDocument: { uri: pathToFileURL4(absPath).href },
        position: { line: line - 1, character },
        newName
      };
      const edit = preCommitSignal === undefined ? await this.sendRequest("textDocument/rename", renameParams) : await this.sendRequest("textDocument/rename", renameParams, {
        signal: preCommitSignal.signal
      });
      return await this.workspaceMutations.reconcileRename(acquired.lease, edit);
    } finally {
      preCommitSignal?.dispose();
      this.workspaceMutations.release(acquired.lease);
    }
  }
  resolveWorkspacePath(filePath) {
    return resolve7(this.root, filePath);
  }
}
function createPreCommitAbortSignal(source, isBeforeCommit) {
  if (!source)
    return;
  const controller = new AbortController;
  const onAbort = () => {
    if (isBeforeCommit() && !controller.signal.aborted)
      controller.abort(preCommitAbortReason(source));
  };
  if (source.aborted)
    onAbort();
  else
    source.addEventListener("abort", onAbort, { once: true });
  return {
    signal: controller.signal,
    dispose: () => source.removeEventListener("abort", onAbort)
  };
}
function preCommitAbortReason(source) {
  const reason = source.reason;
  if (reason instanceof Error && reason.name !== "AbortError")
    return reason;
  return new Error("LSP request cancelled before workspace edit commit");
}

// ../lsp-core/src/lsp/client-key.ts
function lspClientKey(root, server) {
  return JSON.stringify([root, server.id, server.command]);
}

// ../lsp-core/src/lsp/client-startup.ts
class ClientStartups {
  constructor(now, discard) {
    this.now = now;
    this.discard = discard;
  }
  begin(request) {
    const { client } = request;
    const startedAt = this.now();
    const initPromise = (async () => {
      await client.start();
      await client.initialize();
    })();
    const managed = {
      ...request,
      refCount: 0,
      pendingWaiters: 0,
      lastUsedAt: startedAt,
      initPromise,
      isInitializing: true,
      initializingSince: startedAt
    };
    initPromise.then(() => {
      managed.isInitializing = false;
      managed.initializingSince = null;
      managed.initPromise = null;
      managed.lastUsedAt = this.now();
    }, () => this.discard(managed));
    return managed;
  }
  async wait(managed, initPromise, signal) {
    managed.pendingWaiters++;
    try {
      await awaitWithSignal(initPromise, signal);
    } catch (error) {
      this.detach(managed);
      throw error;
    }
  }
  detach(managed) {
    managed.pendingWaiters--;
    if (managed.pendingWaiters === 0 && managed.refCount === 0 && managed.heldByWaiters)
      this.discard(managed);
  }
}
function awaitWithSignal(promise, signal) {
  if (!signal)
    return promise;
  return new Promise((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled)
        return;
      settled = true;
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then((value) => {
      if (settled)
        return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      resolve(value);
    }, (err) => {
      if (settled)
        return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      reject(err);
    });
  });
}

// ../lsp-core/src/lsp/process-signal-cleanup.ts
function installProcessSignalCleanup(cleanup) {
  const signals = process.platform === "win32" ? ["SIGINT", "SIGTERM", "SIGBREAK"] : ["SIGINT", "SIGTERM"];
  const handler = () => {
    cleanup().catch((error) => {
      reportBestEffortCleanupError("signal cleanup", error);
    });
  };
  for (const signal of signals) {
    process.on(signal, handler);
  }
  return () => {
    for (const signal of signals) {
      process.removeListener(signal, handler);
    }
  };
}

// ../lsp-core/src/lsp/manager.ts
async function stopClientBestEffort(client) {
  try {
    await client.stop();
  } catch (error) {
    reportBestEffortCleanupError("client stop", error);
  }
}

class LspManager {
  constructor(options = {}) {
    this.clients = new Map;
    this.pendingStops = new Map;
    this.respawnBudgets = new Map;
    this.signalDisposer = null;
    this.disposed = false;
    this.idleTimeoutMs = options.idleTimeoutMs ?? IDLE_TIMEOUT_MS;
    this.initTimeoutMs = options.initTimeoutMs ?? INIT_TIMEOUT_MS;
    this.maxResidentClients = options.maxResidentClients ?? MAX_RESIDENT_CLIENTS;
    const clientOptions = options.diagnosticsFreshnessTimeoutMs === undefined ? {} : { diagnosticsFreshnessTimeoutMs: options.diagnosticsFreshnessTimeoutMs };
    this.clientFactory = options.clientFactory ?? ((root, server) => new LspClient(root, server, clientOptions));
    this.now = options.now ?? (() => Date.now());
    this.startups = new ClientStartups(this.now, (managed) => this.discard(managed));
    const reaperIntervalMs = options.reaperIntervalMs ?? REAPER_INTERVAL_MS;
    this.stopReaper = repeatEvery(options.timers ?? realTimerProvider, reaperIntervalMs, () => this.reapStale());
    this.signalDisposer = installProcessSignalCleanup(() => this.stopAll());
  }
  tombstoneStop(key, client) {
    const stop = stopClientBestEffort(client);
    this.pendingStops.set(key, stop);
    stop.finally(() => {
      if (this.pendingStops.get(key) === stop) {
        this.pendingStops.delete(key);
      }
    });
    return stop;
  }
  recordDeadGeneration(key) {
    let budget = this.respawnBudgets.get(key);
    if (budget === undefined) {
      budget = { deadGenerations: 0, exhaustedAt: null };
      this.respawnBudgets.set(key, budget);
    }
    budget.deadGenerations += 1;
  }
  markHealthyGeneration(key) {
    this.respawnBudgets.delete(key);
  }
  ensureRespawnAllowed(key, root, serverId) {
    const budget = this.respawnBudgets.get(key);
    if (budget === undefined || budget.deadGenerations < CLIENT_RESPAWN_RETRY_LIMIT)
      return;
    if (budget.exhaustedAt === null) {
      budget.exhaustedAt = this.now();
      throw new LspClientRespawnBudgetExceededError(serverId, root, CLIENT_RESPAWN_RETRY_LIMIT);
    }
    if (this.now() - budget.exhaustedAt < CLIENT_RESPAWN_COOLDOWN_MS) {
      throw new LspClientRespawnBudgetExceededError(serverId, root, CLIENT_RESPAWN_RETRY_LIMIT);
    }
    budget.deadGenerations = 0;
    budget.exhaustedAt = null;
  }
  startupExpired(managed, t) {
    return managed.isInitializing && managed.initializingSince !== null && t - managed.initializingSince > this.initTimeoutMs;
  }
  reapStale() {
    const t = this.now();
    for (const managed of [...this.clients.values()]) {
      const idle = !managed.isInitializing && managed.refCount === 0 && managed.pendingWaiters === 0 && t - managed.lastUsedAt > this.idleTimeoutMs;
      if (idle || this.startupExpired(managed, t))
        this.discard(managed);
    }
  }
  evictForAdmission() {
    while (this.clients.size >= this.maxResidentClients) {
      const victim = this.leastRecentlyUsedIdleClient();
      if (!victim)
        return;
      this.discard(victim);
    }
  }
  leastRecentlyUsedIdleClient() {
    let candidate = null;
    for (const managed of this.clients.values()) {
      if (managed.refCount > 0 || managed.pendingWaiters > 0 || managed.isInitializing)
        continue;
      if (candidate === null || managed.lastUsedAt < candidate.lastUsedAt)
        candidate = managed;
    }
    return candidate;
  }
  discard(managed) {
    if (this.clients.get(managed.key) !== managed)
      return;
    this.clients.delete(managed.key);
    this.tombstoneStop(managed.key, managed.client);
  }
  async getClient(root, server, signal) {
    const key = lspClientKey(root, server);
    for (;; ) {
      if (this.disposed) {
        throw new Error("LspManager has been disposed");
      }
      signal?.throwIfAborted();
      const pendingStop = this.pendingStops.get(key);
      if (pendingStop !== undefined) {
        await awaitWithSignal(pendingStop, signal);
        continue;
      }
      let managed = this.clients.get(key);
      if (managed !== undefined && this.startupExpired(managed, this.now())) {
        this.discard(managed);
        continue;
      }
      if (managed === undefined) {
        this.evictForAdmission();
        this.ensureRespawnAllowed(key, root, server.id);
        managed = this.startClient(key, root, server, true);
      }
      const { initPromise } = managed;
      if (initPromise !== null) {
        await this.startups.wait(managed, initPromise, signal);
        if (signal?.aborted) {
          this.startups.detach(managed);
          signal.throwIfAborted();
        }
        managed.pendingWaiters--;
      }
      if (this.clients.get(key) !== managed)
        continue;
      if (!managed.client.isAlive()) {
        this.recordDeadGeneration(key);
        this.discard(managed);
        continue;
      }
      this.markHealthyGeneration(key);
      managed.refCount++;
      managed.lastUsedAt = this.now();
      return managed.client;
    }
  }
  startClient(key, root, server, heldByWaiters) {
    const client = this.clientFactory(root, server);
    const managed = this.startups.begin({ key, root, serverId: server.id, client, heldByWaiters });
    this.clients.set(key, managed);
    return managed;
  }
  releaseClient(root, server, client) {
    const managed = this.clients.get(lspClientKey(root, server));
    if (client !== undefined && managed?.client !== client)
      return;
    if (managed && managed.refCount > 0) {
      managed.refCount--;
      managed.lastUsedAt = this.now();
    }
  }
  invalidateClient(root, server, client) {
    const managed = this.clients.get(lspClientKey(root, server));
    if (!managed)
      return;
    if (client && managed.client !== client)
      return;
    this.discard(managed);
  }
  warmupClient(root, server) {
    if (this.disposed)
      return;
    const key = lspClientKey(root, server);
    if (this.clients.has(key) || this.pendingStops.has(key))
      return;
    this.evictForAdmission();
    try {
      this.ensureRespawnAllowed(key, root, server.id);
    } catch {
      return;
    }
    this.startClient(key, root, server, false);
  }
  isServerInitializing(root, server) {
    const managed = this.clients.get(lspClientKey(root, server));
    return managed?.isInitializing ?? false;
  }
  getSnapshot() {
    const snapshots = [];
    for (const managed of this.clients.values()) {
      snapshots.push({
        root: managed.root,
        serverId: managed.serverId,
        refCount: managed.refCount,
        pendingWaiters: managed.pendingWaiters,
        lastUsedAt: managed.lastUsedAt,
        isInitializing: managed.isInitializing,
        alive: managed.client.isAlive(),
        command: managed.client.command()
      });
    }
    return snapshots;
  }
  hasClient(root, server) {
    return this.clients.has(lspClientKey(root, server));
  }
  clientCount() {
    return this.clients.size;
  }
  async stopAll() {
    this.disposed = true;
    this.stopReaper();
    if (this.signalDisposer) {
      this.signalDisposer();
      this.signalDisposer = null;
    }
    const stopPromises = [];
    for (const managed of this.clients.values()) {
      stopPromises.push(stopClientBestEffort(managed.client));
    }
    const tombstonedStops = [...this.pendingStops.values()];
    this.clients.clear();
    this.respawnBudgets.clear();
    await Promise.allSettled([...stopPromises, ...tombstonedStops]);
    this.pendingStops.clear();
  }
}
var _defaultInstance = null;
function getLspManager() {
  if (!_defaultInstance) {
    const budget = Number(process.env["OMO_LSP_DIAGNOSTICS_FRESHNESS_TIMEOUT_MS"]);
    _defaultInstance = new LspManager(Number.isInteger(budget) && budget > 0 && budget <= 2147483647 ? { diagnosticsFreshnessTimeoutMs: budget } : {});
  }
  return _defaultInstance;
}
async function disposeDefaultLspManager() {
  if (_defaultInstance) {
    const m = _defaultInstance;
    _defaultInstance = null;
    await m.stopAll();
  }
}

// ../lsp-core/src/lsp/outside-context-workspace.ts
import { existsSync as existsSync7, realpathSync as realpathSync4 } from "node:fs";
import { dirname as dirname8, join as join3 } from "node:path";

// ../lsp-core/src/lsp/workspace-markers.ts
var GIT_WORKSPACE_MARKER = ".git";
var PROJECT_WORKSPACE_MARKERS = [
  "package.json",
  "pyproject.toml",
  "Cargo.toml",
  "go.mod",
  "pom.xml",
  "build.gradle"
];
var WORKSPACE_MARKERS = [GIT_WORKSPACE_MARKER, ...PROJECT_WORKSPACE_MARKERS];

// ../lsp-core/src/lsp/outside-context-workspace.ts
function findWorkspaceRootOutsideContext(directory) {
  const marked = nearestMarkedAncestor(directory);
  if (marked !== undefined)
    return marked;
  return realpathSync4(nearestExistingAncestor(directory));
}
function nearestMarkedAncestor(directory) {
  let current = directory;
  for (;; ) {
    if (existsSync7(current) && WORKSPACE_MARKERS.some((marker) => existsSync7(join3(current, marker)))) {
      return realpathSync4(current);
    }
    const parent = dirname8(current);
    if (parent === current)
      return;
    current = parent;
  }
}
function nearestExistingAncestor(directory) {
  let current = directory;
  while (!existsSync7(current)) {
    const parent = dirname8(current);
    if (parent === current)
      return current;
    current = parent;
  }
  return current;
}

// ../lsp-core/src/lsp/server-definitions.ts
var LSP_INSTALL_HINTS = {
  typescript: "npm install -g typescript-language-server typescript",
  deno: "Install Deno from https://deno.land",
  vue: "npm install -g @vue/language-server",
  eslint: "npm install -g vscode-langservers-extracted",
  oxlint: "npm install -g oxlint",
  biome: "npm install -g @biomejs/biome",
  gopls: "go install golang.org/x/tools/gopls@latest",
  "ruby-lsp": "gem install ruby-lsp",
  basedpyright: "pip install basedpyright",
  pyright: "pip install pyright",
  ty: "pip install ty",
  ruff: "pip install ruff",
  "elixir-ls": "See https://github.com/elixir-lsp/elixir-ls",
  zls: "See https://github.com/zigtools/zls",
  csharp: "dotnet tool install -g csharp-ls",
  fsharp: "dotnet tool install -g fsautocomplete",
  "sourcekit-lsp": "Included with Xcode or Swift toolchain",
  rust: "Install rust-analyzer and ensure it is in PATH. If using rustup: rustup component add rust-analyzer. " + "If rust-analyzer exits while loading rust-src: rustup component remove rust-src && rustup component add rust-src.",
  clangd: "See https://clangd.llvm.org/installation",
  svelte: "npm install -g svelte-language-server",
  astro: "npm install -g @astrojs/language-server",
  "bash-ls": "npm install -g bash-language-server",
  jdtls: "See https://github.com/eclipse-jdtls/eclipse.jdt.ls",
  "yaml-ls": "npm install -g yaml-language-server",
  "lua-ls": "See https://github.com/LuaLS/lua-language-server",
  php: "npm install -g intelephense",
  dart: "Included with Dart SDK",
  "terraform-ls": "See https://github.com/hashicorp/terraform-ls",
  terraform: "See https://github.com/hashicorp/terraform-ls",
  prisma: "npm install -g prisma",
  "ocaml-lsp": "opam install ocaml-lsp-server",
  texlab: "See https://github.com/latex-lsp/texlab",
  dockerfile: "npm install -g dockerfile-language-server-nodejs",
  gleam: "See https://gleam.run/getting-started/installing/",
  "clojure-lsp": "See https://clojure-lsp.io/installation/",
  nixd: "nix profile install nixpkgs#nixd",
  tinymist: "See https://github.com/Myriad-Dreamin/tinymist",
  "haskell-language-server": "ghcup install hls",
  bash: "npm install -g bash-language-server",
  "kotlin-ls": "See https://github.com/Kotlin/kotlin-lsp",
  julials: `julia -e 'using Pkg; Pkg.add("LanguageServer")'`,
  razor: "Razor runs through the Roslyn language server (cohosting). " + "Install: dotnet tool install -g roslyn-language-server --prerelease (requires v5.8.0+). See https://github.com/dotnet/razor"
};
var LSP_LOCAL_INSTALL_HINTS = {
  typescript: "bun add -d typescript-language-server typescript",
  vue: "bun add -d @vue/language-server",
  eslint: "bun add -d vscode-langservers-extracted",
  oxlint: "bun add -d oxlint",
  biome: "bun add -d @biomejs/biome",
  svelte: "bun add -d svelte-language-server",
  astro: "bun add -d @astrojs/language-server",
  bash: "bun add -d bash-language-server",
  "bash-ls": "bun add -d bash-language-server",
  "yaml-ls": "bun add -d yaml-language-server",
  php: "bun add -d intelephense",
  prisma: "bun add -d prisma",
  dockerfile: "bun add -d dockerfile-language-server-nodejs",
  pyright: "uv add --dev pyright",
  basedpyright: "uv add --dev basedpyright",
  ruff: "uv add --dev ruff",
  ty: "uv add --dev ty",
  "ruby-lsp": "bundle add ruby-lsp --group development"
};
var TYPESCRIPT_SERVER_INITIALIZATION = {
  tsserver: { useSyntaxServer: "never" },
  disableAutomaticTypingAcquisition: true
};
var BUILTIN_SERVERS = {
  typescript: {
    command: ["typescript-language-server", "--stdio"],
    extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts"],
    initialization: TYPESCRIPT_SERVER_INITIALIZATION
  },
  deno: { command: ["deno", "lsp"], extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs"] },
  vue: { command: ["vue-language-server", "--stdio"], extensions: [".vue"] },
  eslint: {
    command: ["vscode-eslint-language-server", "--stdio"],
    extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".vue"]
  },
  oxlint: {
    command: ["oxlint", "--lsp"],
    extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts", ".vue", ".astro", ".svelte"]
  },
  biome: {
    command: ["biome", "lsp-proxy", "--stdio"],
    extensions: [
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
      ".mts",
      ".cts",
      ".json",
      ".jsonc",
      ".vue",
      ".astro",
      ".svelte",
      ".css",
      ".graphql",
      ".gql",
      ".html"
    ]
  },
  gopls: { command: ["gopls"], extensions: [".go"] },
  "ruby-lsp": {
    command: ["rubocop", "--lsp"],
    extensions: [".rb", ".rake", ".gemspec", ".ru"]
  },
  basedpyright: {
    command: ["basedpyright-langserver", "--stdio"],
    extensions: [".py", ".pyi"]
  },
  pyright: { command: ["pyright-langserver", "--stdio"], extensions: [".py", ".pyi"] },
  ty: { command: ["ty", "server"], extensions: [".py", ".pyi"] },
  ruff: { command: ["ruff", "server"], extensions: [".py", ".pyi"] },
  "elixir-ls": { command: ["elixir-ls"], extensions: [".ex", ".exs"] },
  zls: { command: ["zls"], extensions: [".zig", ".zon"] },
  csharp: { command: ["csharp-ls"], extensions: [".cs"] },
  fsharp: { command: ["fsautocomplete"], extensions: [".fs", ".fsi", ".fsx", ".fsscript"] },
  "sourcekit-lsp": { command: ["sourcekit-lsp"], extensions: [".swift", ".m", ".mm"] },
  rust: { command: ["rust-analyzer"], extensions: [".rs"] },
  clangd: {
    command: ["clangd", "--background-index", "--clang-tidy"],
    extensions: [".c", ".cpp", ".cc", ".cxx", ".c++", ".h", ".hpp", ".hh", ".hxx", ".h++"]
  },
  svelte: { command: ["svelteserver", "--stdio"], extensions: [".svelte"] },
  astro: { command: ["astro-ls", "--stdio"], extensions: [".astro"] },
  bash: {
    command: ["bash-language-server", "start"],
    extensions: [".sh", ".bash", ".zsh", ".ksh"]
  },
  "bash-ls": {
    command: ["bash-language-server", "start"],
    extensions: [".sh", ".bash", ".zsh", ".ksh"]
  },
  jdtls: { command: ["jdtls"], extensions: [".java"] },
  "yaml-ls": { command: ["yaml-language-server", "--stdio"], extensions: [".yaml", ".yml"] },
  "lua-ls": { command: ["lua-language-server"], extensions: [".lua"] },
  php: { command: ["intelephense", "--stdio"], extensions: [".php"] },
  dart: { command: ["dart", "language-server", "--lsp"], extensions: [".dart"] },
  terraform: { command: ["terraform-ls", "serve"], extensions: [".tf", ".tfvars"] },
  "terraform-ls": { command: ["terraform-ls", "serve"], extensions: [".tf", ".tfvars"] },
  prisma: { command: ["prisma", "language-server"], extensions: [".prisma"] },
  "ocaml-lsp": { command: ["ocamllsp"], extensions: [".ml", ".mli"] },
  texlab: { command: ["texlab"], extensions: [".tex", ".bib"] },
  dockerfile: { command: ["docker-langserver", "--stdio"], extensions: [".dockerfile"] },
  gleam: { command: ["gleam", "lsp"], extensions: [".gleam"] },
  "clojure-lsp": {
    command: ["clojure-lsp", "listen"],
    extensions: [".clj", ".cljs", ".cljc", ".edn"]
  },
  nixd: { command: ["nixd"], extensions: [".nix"] },
  tinymist: { command: ["tinymist"], extensions: [".typ", ".typc"] },
  "haskell-language-server": {
    command: ["haskell-language-server-wrapper", "--lsp"],
    extensions: [".hs", ".lhs"]
  },
  "kotlin-ls": { command: ["kotlin-lsp", "--stdio"], extensions: [".kt", ".kts"] },
  julials: {
    command: ["julia", "--startup-file=no", "--history-file=no", "-e", "using LanguageServer; runserver()"],
    extensions: [".jl"]
  },
  razor: {
    command: ["roslyn-language-server", "--stdio"],
    extensions: [".razor", ".cshtml"]
  }
};

// ../lsp-core/src/lsp/server-install-state.ts
import { existsSync as existsSync8, mkdirSync as mkdirSync3, readFileSync as readFileSync6, renameSync as renameSync3, writeFileSync as writeFileSync2 } from "node:fs";
import { dirname as dirname9 } from "node:path";
function getInstallDecisionsPath() {
  return lspRequestContext().installDecisionsPath;
}
function loadInstallDecisions() {
  const path = getInstallDecisionsPath();
  if (!existsSync8(path))
    return {};
  try {
    const parsed = JSON.parse(readFileSync6(path, "utf8"));
    return isInstallDecisions(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
function loadInstallDecision(serverId) {
  return loadInstallDecisions()[serverId];
}
function recordInstallDecision(serverId, decision, decidedAt = new Date().toISOString()) {
  const decisions = loadInstallDecisions();
  decisions[serverId] = { decision, decidedAt };
  writeInstallDecisions(decisions);
}
function isInstallDecision(value) {
  return value === "declined" || value === "allowed";
}
function writeInstallDecisions(decisions) {
  const path = getInstallDecisionsPath();
  mkdirSync3(dirname9(path), { recursive: true });
  const tmpPath = `${path}.tmp`;
  writeFileSync2(tmpPath, `${JSON.stringify(decisions, null, 2)}
`, "utf8");
  renameSync3(tmpPath, path);
}
function isInstallDecisions(value) {
  return isRecord7(value) && Object.values(value).every(isInstallDecisionRecord);
}
function isInstallDecisionRecord(value) {
  if (!isRecord7(value))
    return false;
  return isInstallDecision(value["decision"]) && typeof value["decidedAt"] === "string";
}
function isRecord7(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// ../lsp-core/src/lsp/config-loader.ts
import { existsSync as existsSync9, readFileSync as readFileSync7 } from "node:fs";
function getProjectConfigPaths() {
  return lspRequestContext().projectConfigPaths;
}
function getUserConfigPath() {
  return lspRequestContext().userConfigPath;
}
function loadJsonFile(path) {
  if (!existsSync9(path))
    return null;
  try {
    const parsed = JSON.parse(readFileSync7(path, "utf-8"));
    return isConfigJson(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function loadAllConfigs() {
  const configs = new Map;
  const project = loadFirstJsonFile(getProjectConfigPaths());
  if (project)
    configs.set("project", project);
  const user = loadJsonFile(getUserConfigPath());
  if (user)
    configs.set("user", user);
  return configs;
}
function loadFirstJsonFile(paths) {
  for (const path of paths) {
    const config = loadJsonFile(path);
    if (config)
      return config;
  }
  return null;
}
function getMergedServers() {
  const configs = loadAllConfigs();
  const servers = [];
  const disabled = new Set;
  const seen = new Set;
  const sources = ["project", "user"];
  for (const source of sources) {
    const config = configs.get(source);
    if (!config?.lsp)
      continue;
    for (const [id, rawEntry] of Object.entries(config.lsp)) {
      const entry = parseLspEntry(rawEntry);
      if (!entry)
        continue;
      if (entry.disabled) {
        disabled.add(id);
        continue;
      }
      if (seen.has(id))
        continue;
      const server = createServerFromEntry(id, entry, source);
      if (!server)
        continue;
      servers.push(server);
      seen.add(id);
    }
  }
  for (const [id, config] of Object.entries(BUILTIN_SERVERS)) {
    if (disabled.has(id) || seen.has(id))
      continue;
    servers.push({
      id,
      command: config.command,
      extensions: config.extensions,
      priority: -100,
      source: "builtin",
      inheritsBuiltinCommand: true,
      ...config.initialization === undefined ? {} : { initialization: config.initialization }
    });
  }
  return servers.sort((a, b) => {
    if (a.source !== b.source) {
      const order = {
        project: 0,
        user: 1,
        builtin: 2
      };
      return order[a.source] - order[b.source];
    }
    return b.priority - a.priority;
  });
}
function createServerFromEntry(id, entry, source) {
  const builtin = BUILTIN_SERVERS[id];
  if (source === "project") {
    if (!builtin)
      return null;
    const server = createServer({
      id,
      command: builtin.command,
      extensions: entry.extensions ?? builtin.extensions,
      priority: entry.priority ?? 0,
      source,
      inheritsBuiltinCommand: true
    });
    if (entry.initialization !== undefined)
      server.configuredInitialization = entry.initialization;
    const initialization = mergeInitialization(builtin.initialization, entry.initialization);
    if (initialization !== undefined) {
      server.initialization = initialization;
    }
    return server;
  }
  if (entry.command && entry.extensions) {
    const server = createServer({
      id,
      command: entry.command,
      extensions: entry.extensions,
      priority: entry.priority ?? 0,
      source,
      inheritsBuiltinCommand: false
    });
    applyOptionalServerFields(server, entry);
    return server;
  }
  if (!builtin)
    return null;
  const server = createServer({
    id,
    command: entry.command ?? builtin.command,
    extensions: entry.extensions ?? builtin.extensions,
    priority: entry.priority ?? 0,
    source,
    inheritsBuiltinCommand: entry.command === undefined
  });
  applyOptionalServerFields(server, entry);
  const builtinInitialization = entry.command === undefined ? builtin.initialization : undefined;
  const initialization = mergeInitialization(builtinInitialization, entry.initialization);
  if (initialization !== undefined) {
    server.initialization = initialization;
  }
  return server;
}
function mergeInitialization(builtin, entry) {
  if (builtin === undefined)
    return entry;
  if (entry === undefined)
    return builtin;
  return mergeOptions(builtin, entry);
}
function mergeOptions(builtin, entry) {
  const merged = new Map(Object.entries(builtin));
  for (const [key, value] of Object.entries(entry)) {
    const inherited = merged.get(key);
    merged.set(key, isRecord8(inherited) && isRecord8(value) ? mergeOptions(inherited, value) : value);
  }
  return Object.fromEntries(merged);
}
function createServer(input) {
  const server = {
    id: input.id,
    command: input.command,
    extensions: input.extensions,
    priority: input.priority,
    source: input.source,
    inheritsBuiltinCommand: input.inheritsBuiltinCommand
  };
  if (input.env !== undefined) {
    server.env = input.env;
  }
  if (input.initialization !== undefined) {
    server.initialization = input.initialization;
  }
  return server;
}
function applyOptionalServerFields(server, entry) {
  if (entry.env !== undefined) {
    server.env = entry.env;
  }
  if (entry.initialization !== undefined) {
    server.initialization = entry.initialization;
    server.configuredInitialization = entry.initialization;
  }
}
function isConfigJson(value) {
  if (!isRecord8(value))
    return false;
  const lsp = value["lsp"];
  return lsp === undefined || isRecord8(lsp);
}
function parseLspEntry(value) {
  return isLspEntry(value) ? value : null;
}
function isLspEntry(value) {
  if (!isRecord8(value))
    return false;
  const disabled = value["disabled"];
  const command = value["command"];
  const extensions = value["extensions"];
  const priority = value["priority"];
  const env = value["env"];
  const initialization = value["initialization"];
  return (disabled === undefined || typeof disabled === "boolean") && (command === undefined || isStringArray(command)) && (extensions === undefined || isStringArray(extensions)) && (priority === undefined || typeof priority === "number") && (env === undefined || isStringRecord(env)) && (initialization === undefined || isRecord8(initialization));
}
function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
function isStringRecord(value) {
  return isRecord8(value) && Object.values(value).every((item) => typeof item === "string");
}
function isRecord8(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function getDisabledServerIds() {
  const configs = loadAllConfigs();
  const disabled = new Set;
  for (const config of configs.values()) {
    if (!config.lsp)
      continue;
    for (const [id, rawEntry] of Object.entries(config.lsp)) {
      const entry = parseLspEntry(rawEntry);
      if (!entry)
        continue;
      if (entry.disabled)
        disabled.add(id);
    }
  }
  return disabled;
}

// ../lsp-core/src/lsp/host-js-runtime.ts
import { closeSync as closeSync3, openSync as openSync3, readSync, realpathSync as realpathSync5 } from "node:fs";
var HOST_RUNTIME_SERVER_IDS = new Set(["typescript"]);
var JS_ENTRY = /\.[cm]?js$/;
var NODE_SHEBANG = /^#![^\n]*\bnode\b/;
function currentHostJsRuntime() {
  return { bunExecPath: process.versions["bun"] === undefined ? undefined : process.execPath };
}
function withHostJsRuntime(serverId, command, host = currentHostJsRuntime()) {
  if (host.bunExecPath === undefined || !HOST_RUNTIME_SERVER_IDS.has(serverId))
    return command;
  const [binary, ...args] = command;
  if (binary === undefined)
    return command;
  const script = nodeScriptPath(binary);
  return script === undefined ? command : [host.bunExecPath, script, ...args];
}
function nodeScriptPath(binary) {
  let real;
  try {
    real = realpathSync5(binary);
  } catch {
    return;
  }
  if (JS_ENTRY.test(real))
    return real;
  try {
    return NODE_SHEBANG.test(readHead(real)) ? real : undefined;
  } catch {
    return;
  }
}
function readHead(path) {
  const fd = openSync3(path, "r");
  try {
    const buffer = Buffer.alloc(128);
    const bytes = readSync(fd, buffer, 0, buffer.length, 0);
    return buffer.toString("utf8", 0, bytes);
  } finally {
    closeSync3(fd);
  }
}

// ../lsp-core/src/lsp/native-typescript.ts
import { existsSync as existsSync11, realpathSync as realpathSync6, statSync as statSync5 } from "node:fs";
import { dirname as dirname11, join as join5, resolve as resolve9 } from "node:path";

// ../lsp-core/src/lsp/server-installation.ts
import { existsSync as existsSync10 } from "node:fs";
import { delimiter as delimiter3, dirname as dirname10, isAbsolute as isAbsolute3, join as join4, resolve as resolve8 } from "node:path";
var NODE_PROJECT_MARKERS = [
  "package.json",
  "bun.lock",
  "bun.lockb",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml"
];
var NODE_LOCAL_BIN_DIR = join4("node_modules", ".bin");
var LOCAL_BIN_RULES = [
  { markers: NODE_PROJECT_MARKERS, binDirs: [NODE_LOCAL_BIN_DIR] },
  {
    markers: [
      "pyproject.toml",
      "ty.toml",
      "requirements.txt",
      "setup.py",
      "setup.cfg",
      "Pipfile",
      "pyrightconfig.json",
      "ruff.toml",
      ".ruff.toml"
    ],
    binDirs: [
      join4(".venv", "bin"),
      join4(".venv", "Scripts"),
      join4("venv", "bin"),
      join4("venv", "Scripts"),
      join4(".env", "bin"),
      join4(".env", "Scripts")
    ]
  },
  {
    markers: ["Gemfile", "Gemfile.lock"],
    binDirs: [join4("vendor", "bundle", "bin"), "bin"]
  },
  {
    markers: ["go.mod", "go.sum", "go.work"],
    binDirs: ["bin"]
  }
];
var resolutionCache = new Map;
var probeCount = 0;
function probe(path) {
  probeCount += 1;
  return existsSync10(path);
}
function executableSuffixes(platform, pathExt) {
  if (platform !== "win32")
    return [""];
  const configured = pathExt ?? process.env["PATHEXT"] ?? "";
  const systemExts = configured.split(";").filter((entry) => entry.length > 0).map((entry) => entry.toLowerCase());
  return [...new Set(["", ...systemExts, ".exe", ".cmd", ".bat", ".ps1"])];
}
function probeWithSuffixes(directory, command, suffixes) {
  for (const suffix of suffixes) {
    const candidate = join4(directory, command + suffix);
    if (probe(candidate))
      return candidate;
  }
  return null;
}
function resolveLocal(command, workingDirectory, suffixes, stopAt) {
  const boundary = stopAt === undefined ? undefined : resolve8(stopAt);
  let current = resolve8(workingDirectory);
  while (true) {
    for (const rule of LOCAL_BIN_RULES) {
      if (!rule.markers.some((marker) => probe(join4(current, marker))))
        continue;
      for (const binDir of rule.binDirs) {
        const found = probeWithSuffixes(join4(current, binDir), command, suffixes);
        if (found !== null)
          return found;
      }
    }
    if (probe(join4(current, ".git")))
      return null;
    if (boundary !== undefined && current === boundary)
      return null;
    const parent = dirname10(current);
    if (parent === current)
      return null;
    current = parent;
  }
}
function resolveFromPath(command, suffixes, platform, pathEnvOverride) {
  let pathEnv = pathEnvOverride ?? process.env["PATH"] ?? "";
  if (platform === "win32" && !pathEnv) {
    pathEnv = process.env["Path"] ?? "";
  }
  for (const entry of pathEnv.split(delimiter3)) {
    if (entry.length === 0)
      continue;
    const found = probeWithSuffixes(entry, command, suffixes);
    if (found !== null)
      return found;
  }
  return null;
}
function resolveServerBinary(command, workingDirectory, options = {}) {
  if (command.length === 0)
    return null;
  const [cmd] = command;
  if (cmd === undefined || cmd.length === 0)
    return null;
  const platform = options.platform ?? process.platform;
  const suffixes = executableSuffixes(platform, options.pathExt);
  if (cmd.includes("/") || cmd.includes("\\")) {
    const explicit = isAbsolute3(cmd) ? cmd : resolve8(workingDirectory ?? process.cwd(), cmd);
    return probe(explicit) ? explicit : null;
  }
  const cacheKey = JSON.stringify([
    workingDirectory ?? "",
    cmd,
    platform,
    options.stopAt ?? "",
    options.pathExt ?? "",
    options.pathEnv ?? process.env["PATH"] ?? ""
  ]);
  const cached = resolutionCache.get(cacheKey);
  if (cached !== undefined)
    return cached;
  let resolved = null;
  if (workingDirectory !== undefined && workingDirectory.length > 0) {
    resolved = resolveLocal(cmd, workingDirectory, suffixes, options.stopAt);
  }
  resolved ??= resolveFromPath(cmd, suffixes, platform, options.pathEnv);
  if (resolved === null && cmd === "node")
    resolved = cmd;
  resolutionCache.set(cacheKey, resolved);
  return resolved;
}
function isServerInstalled(command, workingDirectory, options = {}) {
  if (command.length === 0)
    return false;
  return resolveServerBinary(command, workingDirectory, options) !== null;
}

// ../lsp-core/src/lsp/native-typescript.ts
function nativeTypescriptSearchDirectory(targetPath, workingDirectory) {
  try {
    const session = realpathSync6(workingDirectory);
    if (targetPath === undefined)
      return session;
    const target = canonicalizeExistingOrNearestAncestor(resolve9(workingDirectory, targetPath));
    if (!isPathInside(session, target))
      return session;
    return statSync5(target, { throwIfNoEntry: false })?.isDirectory() === true ? target : dirname11(target);
  } catch {
    return workingDirectory;
  }
}
function nativeTypescriptCommand(server, searchDirectory) {
  if (server.id !== "typescript" || !server.inheritsBuiltinCommand)
    return null;
  const found = findProjectTsc(searchDirectory);
  if (found === null)
    return null;
  const speaksLsp = !existsSync11(join5(found.packageDir, "lib", "tsserver.js"));
  return speaksLsp ? [found.tsc, "--lsp", "--stdio"] : null;
}
function findProjectTsc(searchDirectory) {
  const suffixes = executableSuffixes(process.platform, undefined);
  let current = searchDirectory;
  for (;; ) {
    if (NODE_PROJECT_MARKERS.some((marker) => probe(join5(current, marker)))) {
      const binDir = join5(current, NODE_LOCAL_BIN_DIR);
      const tsc = probeWithSuffixes(binDir, "tsc", suffixes);
      const packageDir = join5(binDir, "..", "typescript");
      if (tsc !== null && isRealDirectory(binDir) && existsSync11(join5(packageDir, "package.json"))) {
        return { tsc, packageDir };
      }
    }
    if (probe(join5(current, ".git")))
      return null;
    const parent = dirname11(current);
    if (parent === current)
      return null;
    current = parent;
  }
}
function isRealDirectory(directory) {
  try {
    return realpathSync6(directory) === directory;
  } catch {
    return false;
  }
}

// ../lsp-core/src/lsp/server-resolution.ts
function withResolvedCommand(command, binaryPath) {
  return [binaryPath, ...command.slice(1)];
}
function usesBuiltinCommand(id, command) {
  const builtin = BUILTIN_SERVERS[id]?.command;
  return builtin !== undefined && builtin.length === command.length && builtin.every((part, index) => part === command[index]);
}
function findServerForExtension(ext, targetPath) {
  const servers = getMergedServers();
  const workingDirectory = contextCwd();
  const searchDirectory = nativeTypescriptSearchDirectory(targetPath, workingDirectory);
  for (const server of servers) {
    if (!server.extensions.includes(ext))
      continue;
    const nativeTypescript = nativeTypescriptCommand(server, searchDirectory);
    if (nativeTypescript !== null) {
      return {
        status: "found",
        server: {
          id: server.id,
          command: withHostJsRuntime(server.id, nativeTypescript),
          extensions: server.extensions,
          priority: server.priority,
          ...server.env === undefined ? {} : { env: server.env },
          ...server.configuredInitialization === undefined ? {} : { initialization: server.configuredInitialization }
        }
      };
    }
    const binaryPath = resolveServerBinary(server.command, workingDirectory);
    if (binaryPath !== null) {
      const resolvedServer = {
        id: server.id,
        command: usesBuiltinCommand(server.id, server.command) ? withHostJsRuntime(server.id, withResolvedCommand(server.command, binaryPath)) : withResolvedCommand(server.command, binaryPath),
        extensions: server.extensions,
        priority: server.priority
      };
      if (server.env !== undefined) {
        return {
          status: "found",
          server: {
            ...resolvedServer,
            env: server.env,
            ...server.initialization === undefined ? {} : { initialization: server.initialization }
          }
        };
      }
      return {
        status: "found",
        server: {
          ...resolvedServer,
          ...server.initialization === undefined ? {} : { initialization: server.initialization }
        }
      };
    }
  }
  for (const server of servers) {
    if (server.extensions.includes(ext)) {
      const installHint = LSP_INSTALL_HINTS[server.id] ?? `Install '${server.command[0]}' and ensure it's in your PATH`;
      return {
        status: "not_installed",
        server: {
          id: server.id,
          command: server.command,
          extensions: server.extensions
        },
        installHint
      };
    }
  }
  return notConfiguredLookup(ext, servers);
}
function unclaimedExtensionLookup(ext) {
  const servers = getMergedServers();
  return servers.some((server) => server.extensions.includes(ext)) ? undefined : notConfiguredLookup(ext, servers);
}
function notConfiguredLookup(ext, servers) {
  return {
    status: "not_configured",
    extension: ext,
    availableServers: [...new Set(servers.map((s) => s.id))]
  };
}
function getAllServers() {
  const servers = getMergedServers();
  const disabled = getDisabledServerIds();
  const workingDirectory = contextCwd();
  const nativeSearchDirectory = nativeTypescriptSearchDirectory(undefined, workingDirectory);
  const result = [];
  const seen = new Set;
  for (const server of servers) {
    if (seen.has(server.id))
      continue;
    result.push({
      id: server.id,
      installed: isServerInstalled(server.command, workingDirectory) || nativeTypescriptCommand(server, nativeSearchDirectory) !== null,
      extensions: server.extensions,
      disabled: false,
      source: server.source,
      priority: server.priority
    });
    seen.add(server.id);
  }
  for (const id of disabled) {
    if (seen.has(id))
      continue;
    const builtin = BUILTIN_SERVERS[id];
    result.push({
      id,
      installed: builtin ? isServerInstalled(builtin.command, workingDirectory) : false,
      extensions: builtin?.extensions ?? [],
      disabled: true,
      source: "disabled",
      priority: 0
    });
  }
  return result;
}

// ../lsp-core/src/lsp/client-wrapper.ts
function isDirectoryPath(filePath) {
  try {
    return statSync6(filePath).isDirectory();
  } catch {
    return false;
  }
}
function findWorkspaceRoot(filePath) {
  const cwd = contextCwd();
  const abs = resolveReadablePathInsideContext(filePath);
  let dir = abs;
  if (!isDirectoryPath(dir)) {
    dir = dirname12(dir);
  }
  if (!isPathInside(cwd, abs))
    return findWorkspaceRootOutsideContext(dir);
  const fallbackRoot = nearestExistingDirectoryInsideContext(dir, cwd) ?? cwd;
  let nearestPackageRoot;
  while (isPathInside(cwd, dir)) {
    const canonicalDir = existingDirectoryInsideContext(dir, cwd);
    if (canonicalDir !== undefined) {
      if (existsSync12(join6(dir, GIT_WORKSPACE_MARKER))) {
        return canonicalDir;
      }
      if (nearestPackageRoot === undefined && hasProjectWorkspaceMarker(dir)) {
        nearestPackageRoot = canonicalDir;
      }
    }
    if (dir === cwd)
      break;
    dir = dirname12(dir);
  }
  return nearestPackageRoot ?? fallbackRoot;
}
function hasProjectWorkspaceMarker(directory) {
  return PROJECT_WORKSPACE_MARKERS.some((marker) => existsSync12(join6(directory, marker)));
}
function resolveReadablePathInsideContext(filePath) {
  const cwd = contextCwd();
  const abs = resolve10(cwd, filePath);
  if (isPathInside(cwd, abs))
    return abs;
  const rebased = rebaseThroughCanonicalAncestor(abs, cwd);
  if (rebased !== undefined)
    return rebased;
  return canonicalizeExistingOrNearestAncestor(abs);
}
function resolvePathInsideContext(filePath) {
  const cwd = contextCwd();
  const abs = resolveReadablePathInsideContext(filePath);
  const canonical = canonicalizeExistingOrNearestAncestor(abs);
  if (!isPathInside(cwd, canonical)) {
    throw new LspInvalidPathError(`LSP file path must be inside request cwd: ${filePath}`);
  }
  return canonical;
}
function rebaseThroughCanonicalAncestor(path, cwd) {
  let current = path;
  const suffix = [];
  while (true) {
    if (existsSync12(current)) {
      const canonical = realpathSync7(current);
      if (isPathInside(cwd, canonical))
        return suffix.length === 0 ? canonical : join6(canonical, ...suffix);
    }
    const parent = dirname12(current);
    if (parent === current)
      return;
    suffix.unshift(basename3(current));
    current = parent;
  }
}
function existingDirectoryInsideContext(directory, cwd) {
  if (!existsSync12(directory))
    return;
  const canonical = realpathSync7(directory);
  if (!statSync6(canonical).isDirectory())
    return;
  return isPathInside(cwd, canonical) ? canonical : undefined;
}
function nearestExistingDirectoryInsideContext(directory, cwd) {
  let current = directory;
  while (isPathInside(cwd, current)) {
    const canonical = existingDirectoryInsideContext(current, cwd);
    if (canonical !== undefined)
      return canonical;
    if (current === cwd)
      return;
    current = dirname12(current);
  }
  return;
}
function formatServerLookupError(result) {
  if (result.status === "not_installed") {
    return formatNotInstalled(result);
  }
  const context = lspRequestContext();
  const firstProjectConfigPath = context.projectConfigPaths[0] ?? "<project lsp config>";
  return [
    `No LSP server configured for extension: ${result.extension}`,
    "",
    `Available servers: ${result.availableServers.slice(0, 10).join(", ")}${result.availableServers.length > 10 ? "..." : ""}`,
    "",
    `Configure a custom server in '${firstProjectConfigPath}' or '${context.userConfigPath}':`,
    "  {",
    '    "lsp": {',
    '      "my-server": {',
    '        "command": ["my-lsp", "--stdio"],',
    `        "extensions": ["${result.extension}"]`,
    "      }",
    "    }",
    "  }"
  ].join(`
`);
}
function formatInstallOptions(serverId, installHint) {
  const localHint = LSP_LOCAL_INSTALL_HINTS[serverId];
  if (localHint === undefined) {
    return ["To install, run:", `  ${installHint}`];
  }
  return [
    "To install in THIS repository (preferred, no global install needed):",
    `  ${localHint}`,
    "",
    "Or install it globally:",
    `  ${installHint}`
  ];
}
function formatNotInstalled(result) {
  const { server, installHint } = result;
  const extensions = server.extensions.join(", ");
  const decision = loadInstallDecision(server.id)?.decision;
  const context = lspRequestContext();
  if (decision === "declined") {
    return `LSP server '${server.id}' (${extensions}) is NOT INSTALLED; user previously declined installation: proceed without LSP.`;
  }
  const header = [
    `LSP server '${server.id}' for ${extensions} is NOT INSTALLED.`,
    "",
    `Command not found: ${server.command[0]}`,
    ""
  ];
  const installOptions = formatInstallOptions(server.id, installHint);
  if (decision === "allowed") {
    return [
      ...header,
      "The user has pre-authorized LSP installation. Run the install command, then retry this tool:",
      ...installOptions.slice(1)
    ].join(`
`);
  }
  if (!context.capabilities.installDecisionTool) {
    return [
      ...header,
      ...installOptions,
      "",
      "ACTION REQUIRED: ASK THE USER whether to install this LSP server.",
      "Install-decision recording is unavailable in this harness; proceed without LSP if the user declines."
    ].join(`
`);
  }
  return [
    ...header,
    ...installOptions,
    "",
    "ACTION REQUIRED: ASK THE USER whether to install this LSP server.",
    "- If the user agrees: run the install command above, then retry this tool.",
    "- If the user declines, OR has NOT explicitly asked for LSP installation:",
    `    call lsp_install_decision { server_id: "${server.id}", decision: "declined" },`,
    `    which writes to ${context.installDecisionsPath},`,
    "    then ignore this message and proceed WITHOUT LSP."
  ].join(`
`);
}
var READ_ONLY_TOOLS = new Set([
  "diagnostics",
  "definition",
  "references",
  "documentSymbols",
  "workspaceSymbols",
  "prepareRename"
]);
async function withLspClient(filePath, fn, toolName, options = {}) {
  const absPath = READ_ONLY_TOOLS.has(toolName) ? resolveReadablePathInsideContext(filePath) : resolvePathInsideContext(filePath);
  if (isDirectoryPath(absPath)) {
    throw new LspInvalidPathError("Directory paths are not supported by this LSP tool. " + "Use lsp.diagnostics with a directory path for directory diagnostics.");
  }
  const ext = effectiveExtension(absPath);
  const result = findServerForExtension(ext, absPath);
  if (result.status !== "found") {
    throw new LspServerLookupError(formatServerLookupError(result), result);
  }
  const server = result.server;
  const root = findWorkspaceRoot(absPath);
  const manager = options.manager ?? getLspManager();
  const acquireAndCall = async (allowRetry) => {
    const client = await manager.getClient(root, server, options.signal);
    try {
      return await fn(client, root, absPath);
    } catch (err) {
      if (allowRetry && READ_ONLY_TOOLS.has(toolName) && isLspDeadConnectionError(err)) {
        manager.invalidateClient(root, server, client);
        return acquireAndCall(false);
      }
      if (err instanceof LspRequestTimeoutError) {
        if (manager.isServerInitializing(root, server)) {
          throw new LspServerInitializingError(err);
        }
      }
      throw err;
    } finally {
      manager.releaseClient(root, server, client);
    }
  };
  return acquireAndCall(true);
}

// ../lsp-core/src/lsp/directory-diagnostics.ts
import { existsSync as existsSync13, lstatSync as lstatSync6, readdirSync as readdirSync3 } from "node:fs";
import { join as join7, resolve as resolve11 } from "node:path";

// ../lsp-core/src/lsp/directory-group-scan.ts
async function scanServedGroups(options) {
  const { groups, signal } = options;
  const limit = Math.max(1, options.maxConcurrency);
  const fileSlots = createSlots(limit);
  let nextGroup = 0;
  let startedGroups = 0;
  let firstError;
  const runners = Array.from({ length: Math.min(limit, groups.length) }, async () => {
    for (;; ) {
      if (signal?.aborted)
        return;
      const group = groups[nextGroup];
      nextGroup += 1;
      if (group === undefined)
        return;
      let client;
      try {
        client = await acquireWithinInitTimeout(options, group);
      } catch (error) {
        if (signal?.aborted)
          return;
        firstError ??= error;
        options.onGroupUnavailable(group, error instanceof Error ? error.message : String(error));
        continue;
      }
      startedGroups += 1;
      try {
        await Promise.all(group.files.map(async (file) => {
          const release = await fileSlots.acquire();
          try {
            if (!signal?.aborted)
              await options.checkFile(client, file);
          } finally {
            release();
          }
        }));
      } finally {
        options.manager.releaseClient(group.root, group.server, client);
      }
    }
  });
  await Promise.all(runners);
  signal?.throwIfAborted();
  if (startedGroups === 0 && firstError !== undefined)
    throw firstError;
}
async function acquireWithinInitTimeout(options, group) {
  const { signal } = options;
  const timers = options.timers ?? realTimerProvider;
  const controller = new AbortController;
  const forwardAbort = () => controller.abort(signal?.reason);
  signal?.addEventListener("abort", forwardAbort, { once: true });
  if (signal?.aborted)
    forwardAbort();
  let timedOut = false;
  const timer = timers.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, INIT_TIMEOUT_MS);
  try {
    return await options.manager.getClient(group.root, group.server, controller.signal);
  } catch (error) {
    if (timedOut && signal?.aborted !== true) {
      throw new Error(`${group.server.id} did not start within ${INIT_TIMEOUT_MS}ms`);
    }
    throw error;
  } finally {
    timers.clearTimeout(timer);
    signal?.removeEventListener("abort", forwardAbort);
  }
}
function createSlots(limit) {
  let free = limit;
  const waiting = [];
  const release = () => {
    const next = waiting.shift();
    if (next === undefined)
      free += 1;
    else
      next();
  };
  return {
    acquire() {
      if (free > 0) {
        free -= 1;
        return Promise.resolve(release);
      }
      return new Promise((resolve) => waiting.push(() => resolve(release)));
    }
  };
}

// ../lsp-core/src/lsp/directory-server-groups.ts
import { dirname as dirname13 } from "node:path";
function groupFilesByClient(files, extension, fixed = {}) {
  const byDirectory = new Map;
  const served = new Map;
  const unserved = new Map;
  for (const file of files) {
    const directory = dirname13(file);
    let resolution = byDirectory.get(directory);
    if (resolution === undefined) {
      resolution = resolveDirectory(directory, extension, fixed);
      byDirectory.set(directory, resolution);
    }
    if (resolution.kind === "served") {
      const group = served.get(resolution.key) ?? { root: resolution.root, server: resolution.server, files: [] };
      group.files.push(file);
      served.set(resolution.key, group);
    } else {
      const group = unserved.get(resolution.key) ?? { lookup: resolution.lookup, files: [] };
      group.files.push(file);
      unserved.set(resolution.key, group);
    }
  }
  return { served: [...served.values()], unserved: [...unserved.values()] };
}
function resolveDirectory(directory, extension, fixed) {
  const lookup = fixed.server === undefined ? findServerForExtension(extension, directory) : { status: "found", server: fixed.server };
  if (lookup.status !== "found") {
    const serverId = lookup.status === "not_installed" ? lookup.server.id : "";
    return { kind: "unserved", key: JSON.stringify([lookup.status, serverId]), lookup };
  }
  const root = fixed.workspaceRoot ?? findWorkspaceRoot(directory);
  return { kind: "served", key: lspClientKey(root, lookup.server), root, server: lookup.server };
}

// ../lsp-core/src/lsp/formatters.ts
import { fileURLToPath as fileURLToPath2 } from "node:url";
var DIAGNOSTIC_SEVERITY_FILTERS = {
  error: 1,
  warning: 2,
  information: 3,
  hint: 4
};
function uriToPath(uri) {
  return fileURLToPath2(uri);
}
function formatLocation(loc) {
  if ("targetUri" in loc) {
    const uri = uriToPath(loc.targetUri);
    const line = loc.targetRange.start.line + 1;
    const char = loc.targetRange.start.character;
    return `${uri}:${line}:${char}`;
  }
  const uri = uriToPath(loc.uri);
  const line = loc.range.start.line + 1;
  const char = loc.range.start.character;
  return `${uri}:${line}:${char}`;
}
function formatSymbolKind(kind) {
  return SYMBOL_KIND_MAP[kind] ?? `Unknown(${kind})`;
}
function formatSeverity(severity) {
  if (!severity)
    return "unknown";
  return SEVERITY_MAP[severity] ?? `unknown(${severity})`;
}
function formatDocumentSymbol(symbol, indent = 0) {
  const prefix = "  ".repeat(indent);
  const kind = formatSymbolKind(symbol.kind);
  const line = symbol.range.start.line + 1;
  let result = `${prefix}${symbol.name} (${kind}) - line ${line}`;
  if (symbol.children && symbol.children.length > 0) {
    for (const child of symbol.children) {
      result += `
${formatDocumentSymbol(child, indent + 1)}`;
    }
  }
  return result;
}
function formatSymbolInfo(symbol) {
  const kind = formatSymbolKind(symbol.kind);
  const loc = formatLocation(symbol.location);
  const container = symbol.containerName ? ` (in ${symbol.containerName})` : "";
  return `${symbol.name} (${kind})${container} - ${loc}`;
}
function formatDiagnostic(diag) {
  const severity = formatSeverity(diag.severity);
  const line = diag.range.start.line + 1;
  const char = diag.range.start.character;
  const source = diag.source ? `[${diag.source}]` : "";
  const code = diag.code ? ` (${diag.code})` : "";
  return `${severity}${source}${code} at ${line}:${char}: ${diag.message}`;
}
function filterDiagnosticsBySeverity(diagnostics, severityFilter) {
  if (!severityFilter || severityFilter === "all") {
    return diagnostics;
  }
  const targetSeverity = DIAGNOSTIC_SEVERITY_FILTERS[severityFilter];
  return diagnostics.filter((d) => d.severity === targetSeverity);
}
function formatPrepareRenameResult(result) {
  if (!result)
    return "Cannot rename at this position";
  if ("defaultBehavior" in result) {
    return result.defaultBehavior ? "Rename supported (using default behavior)" : "Cannot rename at this position";
  }
  if ("range" in result && result.range) {
    const startLine = result.range.start.line + 1;
    const startChar = result.range.start.character;
    const endLine = result.range.end.line + 1;
    const endChar = result.range.end.character;
    const placeholder = result.placeholder ? ` (current: "${result.placeholder}")` : "";
    return `Rename available at ${startLine}:${startChar}-${endLine}:${endChar}${placeholder}`;
  }
  if ("start" in result && "end" in result) {
    const startLine = result.start.line + 1;
    const startChar = result.start.character;
    const endLine = result.end.line + 1;
    const endChar = result.end.character;
    return `Rename available at ${startLine}:${startChar}-${endLine}:${endChar}`;
  }
  return "Cannot rename at this position";
}
function formatApplyResult(result) {
  const lines = [];
  if (result.success) {
    lines.push(`Applied ${result.totalEdits} edit(s) to ${result.filesModified.length} file(s):`);
    for (const file of result.filesModified) {
      lines.push(`  - ${file}`);
    }
    if (result.lateAbort) {
      lines.push("Cancellation arrived after the filesystem commit began; the committed edit completed.");
    }
  } else {
    lines.push("Failed to apply some changes:");
    for (const err of result.errors) {
      lines.push(`  Error: ${err}`);
    }
    if (result.filesModified.length > 0) {
      lines.push(`Successfully modified: ${result.filesModified.join(", ")}`);
    }
  }
  return lines.join(`
`);
}

// ../lsp-core/src/lsp/directory-diagnostics.ts
var SKIP_DIRECTORIES = new Set(["node_modules", ".git", "dist", "build", ".next", "out"]);
var DIRECTORY_DIAGNOSTICS_MAX_CONCURRENCY = 4;
function collectFilesWithExtension(dir, extension, maxFiles) {
  const files = [];
  function walk(currentDir) {
    if (files.length >= maxFiles)
      return;
    let entries = [];
    try {
      entries = readdirSync3(currentDir);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= maxFiles)
        return;
      const fullPath = join7(currentDir, entry);
      let stat;
      try {
        stat = lstatSync6(fullPath);
      } catch {
        continue;
      }
      if (!stat || stat.isSymbolicLink())
        continue;
      if (stat.isDirectory()) {
        if (!SKIP_DIRECTORIES.has(entry)) {
          walk(fullPath);
        }
      } else if (stat.isFile() && effectiveExtension(fullPath) === extension) {
        files.push(fullPath);
      }
    }
  }
  walk(dir);
  return files;
}
async function aggregateDiagnosticsForDirectory(directory, extension, severity, maxFiles = DEFAULT_MAX_DIRECTORY_FILES, options = {}) {
  if (!extension.startsWith(".")) {
    throw new LspInvalidPathError(`Extension must start with a dot (e.g., ".ts", not "${extension}"). Use ".${extension}" instead.`);
  }
  const absDir = resolve11(options.workspaceRoot ?? contextCwd(), directory);
  if (!existsSync13(absDir)) {
    throw new LspInvalidPathError(`Directory does not exist: ${absDir}`);
  }
  const allFiles = (options.listFiles ?? collectFilesWithExtension)(absDir, extension, maxFiles + 1);
  const wasCapped = allFiles.length > maxFiles;
  const filesToProcess = allFiles.slice(0, maxFiles);
  if (filesToProcess.length === 0) {
    const output = [
      `Directory: ${absDir}`,
      `Extension: ${extension}`,
      "Files scanned: 0",
      `No files found with extension "${extension}".`
    ].join(`
`);
    return { output, totalDiagnostics: 0, fileFailures: [], unconfirmedFiles: [] };
  }
  const groups = groupFilesByClient(filesToProcess, extension, {
    ...options.server === undefined ? {} : { server: options.server },
    ...options.workspaceRoot === undefined ? {} : { workspaceRoot: options.workspaceRoot }
  });
  const firstUnserved = groups.unserved[0];
  if (groups.served.length === 0 && firstUnserved !== undefined) {
    throw new LspServerLookupError(formatServerLookupError(firstUnserved.lookup));
  }
  const manager = options.manager ?? getLspManager();
  const allDiagnostics = [];
  const unconfirmedFiles = [];
  const fileErrors = [];
  const maxConcurrency = Math.max(1, options.maxConcurrency ?? DIRECTORY_DIAGNOSTICS_MAX_CONCURRENCY);
  for (const group of groups.unserved) {
    const error = formatServerLookupError(group.lookup).split(`
`)[0] ?? "No LSP server";
    fileErrors.push(...group.files.map((file) => ({ file, error })));
  }
  options.signal?.throwIfAborted();
  await scanServedGroups({
    manager,
    groups: groups.served,
    maxConcurrency,
    ...options.signal === undefined ? {} : { signal: options.signal },
    ...options.timers === undefined ? {} : { timers: options.timers },
    onGroupUnavailable: (group, error) => {
      fileErrors.push(...group.files.map((file) => ({ file, error })));
    },
    checkFile: async (client, file) => {
      try {
        const result = await client.diagnostics(file, options.signal);
        if (result.unconfirmed)
          unconfirmedFiles.push({ file, ...result.unconfirmed });
        const filtered = filterDiagnosticsBySeverity(result.items, severity);
        allDiagnostics.push(...filtered.map((diagnostic) => ({ filePath: file, diagnostic })));
      } catch (e) {
        fileErrors.push({ file, error: e instanceof Error ? e.message : String(e) });
      }
    }
  });
  const displayDiagnostics = allDiagnostics.slice(0, DEFAULT_MAX_DIAGNOSTICS);
  const wasDiagCapped = allDiagnostics.length > DEFAULT_MAX_DIAGNOSTICS;
  const lines = [
    `Directory: ${absDir}`,
    `Extension: ${extension}`,
    `Files scanned: ${filesToProcess.length}${wasCapped ? ` (capped at ${maxFiles})` : ""}`,
    `Files with errors: ${fileErrors.length}`,
    `Total diagnostics: ${allDiagnostics.length}`
  ];
  if (unconfirmedFiles.length > 0) {
    lines.push("", "Unconfirmed diagnostics:");
    for (const { message } of unconfirmedFiles)
      lines.push(`  ${message}`);
  }
  if (fileErrors.length > 0) {
    lines.push("", "File processing errors:");
    for (const { file, error } of fileErrors) {
      lines.push(`  ${file}: ${error}`);
    }
  }
  if (displayDiagnostics.length > 0) {
    lines.push("");
    for (const { filePath, diagnostic } of displayDiagnostics) {
      lines.push(`${filePath}: ${formatDiagnostic(diagnostic)}`);
    }
    if (wasDiagCapped) {
      lines.push("", `... (${allDiagnostics.length - DEFAULT_MAX_DIAGNOSTICS} more diagnostics not shown)`);
    }
  }
  return {
    output: lines.join(`
`),
    totalDiagnostics: allDiagnostics.length,
    fileFailures: fileErrors,
    unconfirmedFiles
  };
}

// ../lsp-core/src/lsp/infer-extension.ts
import { lstatSync as lstatSync7, readdirSync as readdirSync4 } from "node:fs";
import { join as join8 } from "node:path";
var SKIP_DIRECTORIES2 = new Set(["node_modules", ".git", "dist", "build", ".next", "out"]);
var MAX_SCAN_ENTRIES = 500;
function inferExtensionFromDirectory(directory) {
  const extensionCounts = new Map;
  let scanned = 0;
  function walk(dir) {
    if (scanned >= MAX_SCAN_ENTRIES)
      return;
    let entries;
    try {
      entries = readdirSync4(dir);
    } catch {
      return;
    }
    for (const entry of entries) {
      if (scanned >= MAX_SCAN_ENTRIES)
        return;
      const fullPath = join8(dir, entry);
      let stat;
      try {
        stat = lstatSync7(fullPath);
      } catch {
        continue;
      }
      if (stat.isSymbolicLink())
        continue;
      scanned++;
      if (stat.isDirectory()) {
        if (!SKIP_DIRECTORIES2.has(entry)) {
          walk(fullPath);
        }
      } else if (stat.isFile()) {
        const ext = effectiveExtension(fullPath);
        if (ext && ext in EXT_TO_LANG) {
          extensionCounts.set(ext, (extensionCounts.get(ext) ?? 0) + 1);
        }
      }
    }
  }
  walk(directory);
  if (extensionCounts.size === 0)
    return null;
  let maxExt = "";
  let maxCount = 0;
  for (const [ext, count] of extensionCounts) {
    if (count > maxCount) {
      maxCount = count;
      maxExt = ext;
    }
  }
  return maxExt || null;
}

// ../lsp-core/src/lsp/utils.ts
var RUST_SRC_REPAIR_MESSAGE = [
  "rust-analyzer exited while loading Rust standard library sources.",
  "",
  "Repair rust-src for the active toolchain:",
  "  rustup component remove rust-src",
  "  rustup component add rust-src"
];
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function formatKnownLspStartupFailure(error) {
  if (!(error instanceof LspProcessExitedError))
    return null;
  if (error.serverId !== "rust")
    return null;
  const details = error.stderrTail ?? error.message;
  const lowerDetails = details.toLowerCase();
  const isRustSrcFailure = lowerDetails.includes("rust-src") && (lowerDetails.includes("failed to install component") || lowerDetails.includes("detected conflict") || lowerDetails.includes("can't load standard library") || lowerDetails.includes("try installing") || lowerDetails.includes("sysroot"));
  if (!isRustSrcFailure)
    return null;
  return [...RUST_SRC_REPAIR_MESSAGE, "", "Original stderr tail:", details].join(`
`);
}
function handleMissingDependencyError(error) {
  const knownStartupFailure = formatKnownLspStartupFailure(error);
  if (knownStartupFailure)
    return knownStartupFailure;
  const message = errorMessage(error);
  return message.includes("NOT INSTALLED") || message.includes("No LSP server configured") ? message : null;
}
// ../lsp-core/src/missing-dependency-result.ts
function missingDependencyResult(error, details) {
  const message = handleMissingDependencyError(error);
  if (!message)
    return null;
  return {
    content: [{ type: "text", text: message }],
    details: {
      ...details,
      error: message,
      errorKind: "missing_dependency",
      ...availabilityDetails(error)
    }
  };
}
function availabilityDetails(error) {
  const availability = missingDependencyAvailability(error);
  return availability === null ? {} : { availability };
}
function missingDependencyAvailability(error) {
  if (!(error instanceof LspServerLookupError) || error.lookup === undefined)
    return null;
  const context = lspRequestContext();
  switch (error.lookup.status) {
    case "not_configured":
      return {
        kind: "not_configured",
        extension: error.lookup.extension,
        availableServers: [...error.lookup.availableServers],
        projectConfigPaths: [...context.projectConfigPaths],
        userConfigPath: context.userConfigPath,
        installDecisionTool: context.capabilities.installDecisionTool
      };
    case "not_installed":
      return {
        kind: "not_installed",
        serverId: error.lookup.server.id,
        command: [...error.lookup.server.command],
        extensions: [...error.lookup.server.extensions],
        installHint: error.lookup.installHint,
        installDecisionTool: context.capabilities.installDecisionTool,
        installDecisionsPath: context.installDecisionsPath,
        decision: loadInstallDecision(error.lookup.server.id)?.decision ?? null
      };
    default: {
      const exhaustive = error.lookup;
      return exhaustive;
    }
  }
}

// ../lsp-core/src/lsp/bun-command-output.ts
import { resolve as resolve12 } from "node:path";
var TSC_LINE = /^(.+?)\((\d+),(\d+)\): (error|warning|message) (TS\d+): (.*)$/;
var TSC_SEVERITY = { error: 1, warning: 2, message: 3 };
function parseBunCheckOutput(stdout, cwd) {
  const results = [];
  for (const line of stdout.split(/\r?\n/)) {
    const match = TSC_LINE.exec(line);
    if (match) {
      const [, path, lineNumber, column, severity, code, message] = match;
      const start = { line: Number(lineNumber) - 1, character: Number(column) - 1 };
      results.push({
        file: resolve12(cwd, path ?? ""),
        diagnostic: {
          range: { start, end: start },
          severity: TSC_SEVERITY[severity ?? "error"] ?? 1,
          code: code ?? "",
          source: "bun check",
          message: message ?? ""
        }
      });
      continue;
    }
    const previous = results[results.length - 1];
    if (previous !== undefined && /^\s+\S/.test(line)) {
      previous.diagnostic.message = `${previous.diagnostic.message}
${line.trim()}`;
    }
  }
  return results;
}
function parseBunLintJson(stdout) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    return;
  }
  if (!Array.isArray(parsed))
    return;
  const results = [];
  for (const entry of parsed) {
    if (entry === null || typeof entry !== "object")
      continue;
    const filePath = entry.filePath;
    const messages = entry.messages;
    if (typeof filePath !== "string" || !Array.isArray(messages))
      continue;
    for (const raw of messages) {
      const start = { line: Math.max(0, (raw.line ?? 1) - 1), character: Math.max(0, (raw.column ?? 1) - 1) };
      const end = {
        line: raw.endLine === undefined ? start.line : Math.max(0, raw.endLine - 1),
        character: raw.endColumn === undefined ? start.character : Math.max(0, raw.endColumn - 1)
      };
      results.push({
        file: filePath,
        diagnostic: {
          range: { start, end },
          severity: raw.severity === 2 ? 1 : 2,
          ...raw.ruleId ? { code: raw.ruleId } : {},
          source: "bun lint",
          message: raw.message ?? ""
        }
      });
    }
  }
  return results;
}

// ../lsp-core/src/lsp/bun-project-checks.ts
import { spawn as spawn2 } from "node:child_process";
import { createHash as createHash2 } from "node:crypto";
import { existsSync as existsSync14, mkdtempSync, readFileSync as readFileSync8, rmSync as rmSync2, statSync as statSync7, writeFileSync as writeFileSync3 } from "node:fs";
import { homedir as homedir2, tmpdir } from "node:os";
import { dirname as dirname14, join as join9, resolve as resolve13 } from "node:path";
var BUN_LOCKFILES = ["bun.lock", "bun.lockb", "bunfig.toml"];
var RUNNABLE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".cts", ".cjs", ".js", ".mjs", ".mts"];
var BIN_SUFFIXES = process.platform === "win32" ? [".exe", ".bunx", ".cmd", ""] : [""];
var PROBE_TIMEOUT_MS = 1e4;
var DIGESTED_BINARY_MAX_BYTES = 1024 * 1024;
var UNFORMATTED_PROBE = `const a=1
`;
var probeCache = new Map;
function findBunProjectRoot(start, home = homedir2()) {
  const stopAt = resolve13(home);
  let dir = resolve13(start);
  for (;; ) {
    if (dir === stopAt)
      return;
    if (BUN_LOCKFILES.some((name) => existsSync14(join9(dir, name))))
      return dir;
    if (packageManagerIsBun(join9(dir, "package.json")))
      return dir;
    if (existsSync14(join9(dir, ".git")))
      return;
    const parent = dirname14(dir);
    if (parent === dir)
      return;
    dir = parent;
  }
}
function packageManagerIsBun(packageJsonPath) {
  const manifest = readJsonObject(packageJsonPath);
  const packageManager = manifest?.["packageManager"];
  return typeof packageManager === "string" && packageManager.startsWith("bun@");
}
function readJsonObject(path) {
  if (!existsSync14(path))
    return;
  try {
    const parsed = JSON.parse(readFileSync8(path, "utf8"));
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return;
  }
}
function isFile(path) {
  try {
    return statSync7(path).isFile();
  } catch {
    return false;
  }
}
function isDirectory(path) {
  try {
    return statSync7(path).isDirectory();
  } catch {
    return false;
  }
}
function projectShadowsBunCommand(command, cwd) {
  const packageJsonDir = nearestPackageJsonDir(cwd);
  if (packageJsonDir !== undefined) {
    const scripts = readJsonObject(join9(packageJsonDir, "package.json"))?.["scripts"];
    if (scripts !== null && typeof scripts === "object" && typeof scripts[command] === "string") {
      return true;
    }
  }
  if (command === "check")
    return false;
  const base = join9(cwd, command);
  if (isFile(base) || RUNNABLE_EXTENSIONS.some((extension) => isFile(`${base}${extension}`)))
    return true;
  if (isDirectory(base) && (isFile(join9(base, "package.json")) || RUNNABLE_EXTENSIONS.some((extension) => isFile(join9(base, `index${extension}`))))) {
    return true;
  }
  let dir = resolve13(cwd);
  for (;; ) {
    if (BIN_SUFFIXES.some((suffix) => existsSync14(join9(dir, "node_modules", ".bin", `${command}${suffix}`))))
      return true;
    const parent = dirname14(dir);
    if (parent === dir)
      return false;
    dir = parent;
  }
}
function nearestPackageJsonDir(start) {
  let dir = resolve13(start);
  for (;; ) {
    if (existsSync14(join9(dir, "package.json")))
      return dir;
    const parent = dirname14(dir);
    if (parent === dir)
      return;
    dir = parent;
  }
}
function binaryIdentity(bunPath) {
  try {
    const stats = statSync7(bunPath);
    if (stats.size > DIGESTED_BINARY_MAX_BYTES)
      return `${stats.mtimeMs}:${stats.size}`;
    return `${stats.mtimeMs}:${stats.size}:${createHash2("sha256").update(readFileSync8(bunPath)).digest("hex")}`;
  } catch {
    return "missing";
  }
}
function bunHasCommand(bunPath, command, timeoutMs = PROBE_TIMEOUT_MS) {
  const key = `${bunPath}\x00${binaryIdentity(bunPath)}\x00${command}`;
  const cached = probeCache.get(key);
  if (cached !== undefined)
    return cached;
  const probe = probeOnce(bunPath, command, timeoutMs).then((answer) => {
    if (answer === undefined)
      probeCache.delete(key);
    return answer === true;
  });
  probeCache.set(key, probe);
  return probe;
}
async function probeOnce(bunPath, command, timeoutMs) {
  const emptyDir = mkdtempSync(join9(tmpdir(), "omo-bun-probe-"));
  const timeout = AbortSignal.timeout(timeoutMs);
  try {
    const help = await runBunCommand(bunPath, [command, "--help"], emptyDir, timeout);
    if (help.exitCode === null)
      return;
    if (help.exitCode !== 0)
      return false;
    if (command !== "format")
      return true;
    const probeFile = join9(emptyDir, "probe.ts");
    writeFileSync3(probeFile, UNFORMATTED_PROBE);
    const write = await runBunCommand(bunPath, ["format", "--write", "probe.ts"], emptyDir, timeout);
    if (write.exitCode === null)
      return;
    return write.exitCode === 0 && readFileSync8(probeFile, "utf8") !== UNFORMATTED_PROBE;
  } catch {
    return;
  } finally {
    rmSync2(emptyDir, { recursive: true, force: true });
  }
}
async function resolveBunProjectCommand(command, cwd, options = {}) {
  if (findBunProjectRoot(cwd, options.homeDir) === undefined)
    return;
  if (projectShadowsBunCommand(command, cwd))
    return;
  const bunPath = (options.resolveBun ?? defaultResolveBun)(cwd);
  if (!bunPath)
    return;
  return await bunHasCommand(bunPath, command) ? bunPath : undefined;
}
function defaultResolveBun(cwd) {
  return resolveServerBinary(["bun"], cwd);
}
function runBunCommand(bunPath, args, cwd, signal) {
  signal?.throwIfAborted();
  const prepared = createSpawnCommand([bunPath, ...args]);
  return new Promise((resolvePromise, reject) => {
    const child = spawn2(prepared.command, prepared.args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: prepared.shell,
      windowsHide: true,
      detached: process.platform !== "win32"
    });
    const stdout = [];
    const stderr = [];
    const onAbort = () => killProcessTree(child, "SIGKILL");
    signal?.addEventListener("abort", onAbort, { once: true });
    child.stdout?.on("data", (chunk) => stdout.push(chunk));
    child.stderr?.on("data", (chunk) => stderr.push(chunk));
    child.once("error", (error) => {
      signal?.removeEventListener("abort", onAbort);
      reject(error);
    });
    child.once("close", (exitCode) => {
      signal?.removeEventListener("abort", onAbort);
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }
      resolvePromise({
        exitCode,
        stdout: Buffer.concat(stdout).toString("utf8"),
        stderr: Buffer.concat(stderr).toString("utf8")
      });
    });
  });
}

// ../lsp-core/src/tools/bun-directory-diagnostics.ts
var TYPESCRIPT_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".cts"]);
async function runBunDirectoryDiagnostics(absDir, extension, severity, signal, options = {}) {
  if (!TYPESCRIPT_EXTENSIONS.has(extension))
    return;
  const checkBun = await resolveBunProjectCommand("check", absDir, options);
  if (checkBun === undefined)
    return;
  let typecheck;
  try {
    const run = await runBunCommand(checkBun, ["check", "--no-pretty", "."], absDir, signal);
    typecheck = parseBunCheckOutput(run.stdout, absDir);
    const failedWithoutDiagnostics = run.exitCode === 1 && typecheck.length === 0;
    if (run.exitCode !== 0 && run.exitCode !== 1 || failedWithoutDiagnostics)
      return;
  } catch (error) {
    if (signal?.aborted)
      throw error;
    return;
  }
  const header = [`Directory: ${absDir}`, "Typecheck: bun check (files in this directory and everything they import)"];
  const projectCommands = ["bun check"];
  const collected = [...typecheck];
  const lintBun = await resolveBunProjectCommand("lint", absDir, options);
  if (lintBun !== undefined) {
    const lint = await runBunLint(lintBun, absDir, signal);
    header.push(lint.status);
    projectCommands.push("bun lint");
    collected.push(...lint.diagnostics);
  }
  const diagnostics = collected.filter(({ diagnostic }) => filterDiagnosticsBySeverity([diagnostic], severity).length > 0);
  const lines = [...header, `Total diagnostics: ${diagnostics.length}`];
  const shown = diagnostics.slice(0, DEFAULT_MAX_DIAGNOSTICS);
  if (shown.length > 0) {
    lines.push("", ...shown.map(({ file, diagnostic }) => `${file}: ${formatDiagnostic(diagnostic)}`));
    if (diagnostics.length > shown.length) {
      lines.push("", `... (${diagnostics.length - shown.length} more diagnostics not shown)`);
    }
  }
  return { output: lines.join(`
`), diagnostics, projectCommands };
}
async function runBunLint(bunPath, absDir, signal) {
  try {
    const run = await runBunCommand(bunPath, ["lint", "-f", "json", "."], absDir, signal);
    const diagnostics = run.exitCode === 0 || run.exitCode === 1 ? parseBunLintJson(run.stdout) : undefined;
    if (diagnostics !== undefined)
      return { status: "Lint: bun lint", diagnostics };
    const reason = run.stderr.trim().split(/\r?\n/)[0] ?? "";
    return {
      status: `Lint: bun lint could not lint (exit ${run.exitCode ?? "signal"})${reason ? `: ${reason}` : ""}`,
      diagnostics: []
    };
  } catch (error) {
    if (signal?.aborted)
      throw error;
    return {
      status: `Lint: bun lint could not run: ${error instanceof Error ? error.message : String(error)}`,
      diagnostics: []
    };
  }
}

// ../lsp-core/src/tools/parameters.ts
function isRecord9(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function requireString(params, key) {
  const value = params[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Missing required string parameter '${key}'`);
  }
  return value;
}
function optionalString(params, key) {
  const value = params[key];
  return typeof value === "string" ? value : undefined;
}
function requireNumber(params, key) {
  const value = params[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Missing required number parameter '${key}'`);
  }
  return value;
}
function optionalNumber(params, key) {
  const value = params[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}
function optionalBoolean(params, key) {
  const value = params[key];
  return typeof value === "boolean" ? value : undefined;
}
function severityFilter(params) {
  const value = params["severity"];
  if (value === "error" || value === "warning" || value === "information" || value === "hint" || value === "all") {
    return value;
  }
  return "all";
}
function clientOptions(signal) {
  return signal === undefined ? {} : { signal };
}

// ../lsp-core/src/tools/result.ts
function text(text, details, isError = false) {
  return { content: [{ type: "text", text }], details, isError };
}

// ../lsp-core/src/tools/diagnostics.ts
function asDiagnosticArray(result) {
  if (!result)
    return [];
  if (Array.isArray(result))
    return result;
  return result.items ?? [];
}
async function executeLspDiagnostics(params, signal, bunOptions = {}) {
  const filePath = requireString(params, "filePath");
  const severity = severityFilter(params);
  try {
    const absPath = resolveReadablePathInsideContext(filePath);
    if (isDirectoryPath(absPath)) {
      const extension = inferExtensionFromDirectory(absPath);
      if (!extension) {
        const message = `No supported source files found in directory: ${absPath}`;
        const details = {
          filePath,
          severity,
          mode: "directory",
          diagnostics: [],
          totalDiagnostics: 0,
          truncated: false,
          error: message,
          errorKind: "no_files"
        };
        return text(message, details);
      }
      const bun = await runBunDirectoryDiagnostics(absPath, extension, severity, signal, bunOptions);
      if (bun !== undefined) {
        const details = {
          filePath,
          severity,
          mode: "directory",
          diagnostics: [...bun.diagnostics],
          totalDiagnostics: bun.diagnostics.length,
          truncated: bun.diagnostics.length > DEFAULT_MAX_DIAGNOSTICS,
          projectCommands: [...bun.projectCommands]
        };
        return text(bun.output, details);
      }
      const output = await aggregateDiagnosticsForDirectory(absPath, extension, severity, undefined, signal === undefined ? {} : { signal });
      const details = {
        filePath,
        severity,
        mode: "directory",
        diagnostics: [],
        totalDiagnostics: output.totalDiagnostics,
        truncated: false,
        fileFailures: [...output.fileFailures],
        ...output.unconfirmedFiles.length ? { unconfirmedFiles: output.unconfirmedFiles } : {}
      };
      return text(output.output, details);
    }
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.diagnostics(resolvedFilePath, signal), "diagnostics", clientOptions(signal));
    if (result.transientError) {
      const message = result.transientError.message;
      const details = {
        filePath,
        severity,
        mode: "file",
        diagnostics: [],
        totalDiagnostics: 0,
        truncated: false,
        error: message,
        errorKind: result.transientError.kind
      };
      return text(message, details, true);
    }
    const diagnostics = filterDiagnosticsBySeverity(asDiagnosticArray(result), severity);
    const total = diagnostics.length;
    const truncated = total > DEFAULT_MAX_DIAGNOSTICS;
    const limited = truncated ? diagnostics.slice(0, DEFAULT_MAX_DIAGNOSTICS) : diagnostics;
    const found = total === 0 ? "No diagnostics found" : [
      ...truncated ? [`Found ${total} diagnostics (showing first ${DEFAULT_MAX_DIAGNOSTICS}):`] : [],
      ...limited.map(formatDiagnostic)
    ].join(`
`);
    const output = result.unconfirmed === undefined ? found : `${result.unconfirmed.message}
${found}`;
    const details = {
      filePath,
      severity,
      mode: "file",
      diagnostics: diagnostics.map((diagnostic) => ({ file: absPath, diagnostic })),
      totalDiagnostics: total,
      truncated,
      ...result.unconfirmed === undefined ? {} : { unconfirmed: result.unconfirmed.message }
    };
    return text(output, details);
  } catch (error) {
    const missingDependency = missingDependencyResult(error, fileFailureDetails(filePath, severity));
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}
function unclaimedFileDiagnostics(params) {
  const filePath = params["filePath"];
  if (typeof filePath !== "string" || filePath.length === 0)
    return;
  const absPath = resolveReadablePathInsideContext(filePath);
  if (isDirectoryPath(absPath))
    return;
  const lookup = unclaimedExtensionLookup(effectiveExtension(absPath));
  if (lookup === undefined)
    return;
  const error = new LspServerLookupError(formatServerLookupError(lookup), lookup);
  return missingDependencyResult(error, fileFailureDetails(filePath, severityFilter(params))) ?? undefined;
}
function fileFailureDetails(filePath, severity) {
  return { filePath, severity, mode: "file", diagnostics: [], totalDiagnostics: 0, truncated: false };
}
// ../lsp-core/src/lsp/format-document.ts
import { readFileSync as readFileSync9, renameSync as renameSync4, unlinkSync as unlinkSync4, writeFileSync as writeFileSync4 } from "node:fs";
var DEFAULT_FORMATTING_OPTIONS = {
  tabSize: 4,
  insertSpaces: false,
  trimTrailingWhitespace: true,
  insertFinalNewline: true,
  trimFinalNewlines: true
};
var UNCHANGED = { status: "unchanged", linesAdded: 0, linesRemoved: 0 };
async function formatDocumentWithClient(client, filePath, options = {}) {
  const edits = await client.formatDocument(filePath, options.formattingOptions ?? DEFAULT_FORMATTING_OPTIONS, options.signal);
  if (edits === null)
    return { status: "unavailable", reason: "capability_not_advertised" };
  if (edits.length === 0)
    return UNCHANGED;
  const before = readFileSync9(filePath, "utf-8");
  const normalized = normalizeTextEdits(before, edits, 0);
  if (normalized.text === before)
    return UNCHANGED;
  writeAtomically(filePath, normalized.text);
  await client.openFile(filePath);
  return {
    status: "formatted",
    ...lineDelta(normalized.edits)
  };
}
function lineDelta(edits) {
  let linesAdded = 0;
  let linesRemoved = 0;
  for (const edit of edits) {
    linesRemoved += edit.range.end.line - edit.range.start.line + 1;
    linesAdded += edit.newText.split(`
`).length;
  }
  return { linesAdded, linesRemoved };
}
function writeAtomically(filePath, content) {
  const tempPath = `${filePath}.omo-format.tmp`;
  writeFileSync4(tempPath, content, "utf-8");
  try {
    renameSync4(tempPath, filePath);
  } catch (error) {
    try {
      unlinkSync4(tempPath);
    } catch {}
    throw error;
  }
}

// ../lsp-core/src/tools/format.ts
async function executeLspFormat(params, signal) {
  const filePath = requireString(params, "filePath");
  try {
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => formatDocumentWithClient(client, resolvedFilePath, signal === undefined ? {} : { signal }), "format", clientOptions(signal));
    return text(describeResult(filePath, result), formatDetails(filePath, result));
  } catch (error) {
    const missingDependency = missingDependencyResult(error, {
      filePath,
      status: "unavailable",
      reason: "server_unavailable",
      linesAdded: 0,
      linesRemoved: 0
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}
function formatDetails(filePath, result) {
  if (result.status === "unavailable") {
    return { filePath, status: "unavailable", reason: result.reason, linesAdded: 0, linesRemoved: 0 };
  }
  return {
    filePath,
    status: result.status,
    linesAdded: result.linesAdded,
    linesRemoved: result.linesRemoved
  };
}
function describeResult(filePath, result) {
  if (result.status === "unavailable") {
    return `Formatting unavailable for ${filePath}: the language server does not advertise documentFormattingProvider.`;
  }
  if (result.status === "unchanged") {
    return `Already formatted: ${filePath}`;
  }
  return `Formatted ${filePath} (+${result.linesAdded}/-${result.linesRemoved} lines)`;
}

// ../lsp-core/src/tools/install-decision.ts
async function executeLspInstallDecision(params) {
  const serverId = requireString(params, "server_id");
  const decision = params["decision"];
  if (!isInstallDecision(decision)) {
    return text(`Invalid decision '${String(decision)}'. Expected "declined" or "allowed".`, { serverId, errorKind: "invalid_decision" }, true);
  }
  const serverIds = [...new Set(getMergedServers().map((server) => server.id))];
  if (!serverIds.includes(serverId)) {
    const preview = serverIds.slice(0, 20).join(", ");
    return text(`Unknown LSP server '${serverId}'. Known servers: ${preview}${serverIds.length > 20 ? "..." : ""}`, { serverId, errorKind: "unknown_server" }, true);
  }
  recordInstallDecision(serverId, decision);
  return text(`Recorded install decision for '${serverId}': ${decision}. ${decisionFollowUp(decision)}`, {
    serverId,
    decision
  });
}
function decisionFollowUp(decision) {
  return decision === "declined" ? "Future LSP lookups for this server stay quiet; proceed without LSP." : "Future LSP lookups keep install instructions without asking the user.";
}

// ../lsp-core/src/tools/navigation.ts
async function executeLspGotoDefinition(params, signal) {
  const filePath = requireString(params, "filePath");
  const line = requireNumber(params, "line");
  const character = requireNumber(params, "character");
  try {
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.definition(resolvedFilePath, line, character, signal), "definition", clientOptions(signal));
    const locations = !result ? [] : Array.isArray(result) ? result : [result];
    const details = { filePath, line, character, locations };
    if (locations.length === 0)
      return text("No definition found", details);
    return text(locations.map(formatLocation).join(`
`), details);
  } catch (error) {
    const missingDependency = missingDependencyResult(error, {
      filePath,
      line,
      character,
      locations: []
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}
async function executeLspFindReferences(params, signal) {
  const filePath = requireString(params, "filePath");
  const line = requireNumber(params, "line");
  const character = requireNumber(params, "character");
  const includeDeclaration = optionalBoolean(params, "includeDeclaration") ?? true;
  try {
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.references(resolvedFilePath, line, character, includeDeclaration, signal), "references", clientOptions(signal));
    const references = Array.isArray(result) ? result : [];
    const total = references.length;
    const truncated = total > DEFAULT_MAX_REFERENCES;
    const limited = truncated ? references.slice(0, DEFAULT_MAX_REFERENCES) : references;
    const details = {
      filePath,
      line,
      character,
      references,
      totalReferences: total,
      truncated
    };
    if (total === 0)
      return text("No references found", details);
    const output = [
      ...truncated ? [`Found ${total} references (showing first ${DEFAULT_MAX_REFERENCES}):`] : [],
      ...limited.map(formatLocation)
    ].join(`
`);
    return text(output, details);
  } catch (error) {
    const missingDependency = missingDependencyResult(error, {
      filePath,
      line,
      character,
      references: [],
      totalReferences: 0,
      truncated: false
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}

// ../lsp-core/src/tools/rename.ts
async function executeLspPrepareRename(params, signal) {
  const filePath = requireString(params, "filePath");
  const line = requireNumber(params, "line");
  const character = requireNumber(params, "character");
  try {
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.prepareRename(resolvedFilePath, line, character, signal), "prepareRename", clientOptions(signal));
    const details = { filePath, line, character, result };
    return text(formatPrepareRenameResult(result), details);
  } catch (error) {
    const missingDependency = missingDependencyResult(error, {
      filePath,
      line,
      character,
      result: null
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}
async function executeLspRename(params, signal) {
  const filePath = requireString(params, "filePath");
  const line = requireNumber(params, "line");
  const character = requireNumber(params, "character");
  const newName = requireString(params, "newName");
  try {
    const result = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.rename(resolvedFilePath, line, character, newName, signal), "rename", clientOptions(signal));
    const details = { filePath, line, character, newName, apply: result.apply, edit: result.edit };
    return text(formatApplyResult(result.apply), details, !result.apply.success);
  } catch (error) {
    const missingDependency = missingDependencyResult(error, {
      filePath,
      line,
      character,
      newName,
      apply: null,
      edit: null
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}

// ../lsp-core/src/tools/schema.ts
function objectSchema(properties, required = []) {
  return {
    type: "object",
    properties,
    required
  };
}

// ../lsp-core/src/tools/status.ts
async function executeLspStatus() {
  const servers = getAllServers();
  const snapshots = getLspManager().getSnapshot();
  const installed = servers.filter((server) => server.installed && !server.disabled);
  const configuredLines = servers.map((server) => {
    const state = server.disabled ? "disabled" : server.installed ? "installed" : "missing";
    return `- ${server.id}: ${state}; source=${server.source}; extensions=${server.extensions.join(", ")}`;
  });
  const activeLines = snapshots.map((snapshot) => {
    const state = snapshot.alive ? snapshot.isInitializing ? "initializing" : "alive" : "dead";
    return `- ${snapshot.serverId}: ${state}; root=${snapshot.root}; refs=${snapshot.refCount}`;
  });
  const lines = [
    `Configured LSP servers: ${servers.length}`,
    `Installed LSP servers: ${installed.length}`,
    "",
    ...configuredLines,
    "",
    `Active LSP clients: ${snapshots.length}`,
    ...activeLines
  ];
  return text(lines.join(`
`), { servers, snapshots });
}

// ../lsp-core/src/tools/symbols.ts
function isDocumentSymbol(symbol) {
  return "range" in symbol;
}
async function executeLspSymbols(params, signal) {
  const filePath = requireString(params, "filePath");
  const rawScope = optionalString(params, "scope") ?? "document";
  const scope = rawScope === "workspace" ? "workspace" : "document";
  const limit = Math.min(optionalNumber(params, "limit") ?? DEFAULT_MAX_SYMBOLS, DEFAULT_MAX_SYMBOLS);
  try {
    if (scope === "workspace") {
      const query = optionalString(params, "query");
      if (!query) {
        const message = "Error: 'query' is required for workspace scope";
        return text(message, {
          filePath,
          scope,
          symbols: [],
          totalSymbols: 0,
          truncated: false,
          error: message,
          errorKind: "missing_query"
        });
      }
      const symbols = await withLspClient(filePath, async (client) => client.workspaceSymbols(query, signal), "workspaceSymbols", clientOptions(signal));
      return formatSymbolsResult(filePath, scope, symbols, limit, query);
    }
    const symbols = await withLspClient(filePath, async (client, _workspaceRoot, resolvedFilePath) => client.documentSymbols(resolvedFilePath, signal), "documentSymbols", clientOptions(signal));
    return formatSymbolsResult(filePath, scope, symbols, limit);
  } catch (error) {
    const query = optionalString(params, "query");
    const missingDependency = missingDependencyResult(error, {
      filePath,
      scope,
      symbols: [],
      totalSymbols: 0,
      truncated: false,
      ...query === undefined ? {} : { query }
    });
    if (missingDependency)
      return missingDependency;
    throw error;
  }
}
function formatSymbolsResult(filePath, scope, symbols, limit, query) {
  const total = symbols.length;
  const truncated = total > limit;
  const limited = truncated ? symbols.slice(0, limit) : symbols;
  const details = {
    filePath,
    scope,
    symbols,
    totalSymbols: total,
    truncated,
    ...query === undefined ? {} : { query }
  };
  if (total === 0)
    return text("No symbols found", details);
  const lines = [];
  if (truncated)
    lines.push(`Found ${total} symbols (showing first ${limit}):`);
  const documentSymbols = limited.filter(isDocumentSymbol);
  if (documentSymbols.length === limited.length) {
    lines.push(...documentSymbols.map((symbol) => formatDocumentSymbol(symbol)));
  } else {
    lines.push(...limited.filter((symbol) => !isDocumentSymbol(symbol)).map(formatSymbolInfo));
  }
  return text(lines.join(`
`), details);
}

// ../lsp-core/src/tools/definitions.ts
var LSP_MCP_TOOLS = [
  {
    name: "status",
    aliases: ["lsp_status"],
    title: "LSP Status",
    description: "List configured and active LSP servers without starting a new language server.",
    inputSchema: objectSchema({}),
    execute: executeLspStatus
  },
  {
    name: "diagnostics",
    aliases: ["lsp_diagnostics"],
    title: "LSP Diagnostics",
    description: "Get errors, warnings, and hints for a source file or directory. In a Bun project, a TypeScript directory is typechecked with `bun check`, plus `bun lint` when the installed Bun has it.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "File or directory path to check." },
      severity: {
        type: "string",
        enum: ["error", "warning", "information", "hint", "all"],
        description: "Severity filter. Defaults to all."
      }
    }, ["filePath"]),
    execute: executeLspDiagnostics
  },
  {
    name: "goto_definition",
    aliases: ["lsp_goto_definition"],
    title: "LSP Goto Definition",
    description: "Find where a symbol is defined.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "Source file containing the symbol." },
      line: { type: "number", description: "1-based line number." },
      character: { type: "number", description: "0-based column." }
    }, ["filePath", "line", "character"]),
    execute: executeLspGotoDefinition
  },
  {
    name: "find_references",
    aliases: ["lsp_find_references"],
    title: "LSP Find References",
    description: "Find references of a symbol across the workspace.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "Source file containing the symbol." },
      line: { type: "number", description: "1-based line number." },
      character: { type: "number", description: "0-based column." },
      includeDeclaration: { type: "boolean", description: "Include the declaration. Defaults to true." }
    }, ["filePath", "line", "character"]),
    execute: executeLspFindReferences
  },
  {
    name: "symbols",
    aliases: ["lsp_symbols"],
    title: "LSP Symbols",
    description: "List document symbols or search workspace symbols.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "File path used as LSP context." },
      scope: {
        type: "string",
        enum: ["document", "workspace"],
        description: "Use document for file outline or workspace for project-wide search."
      },
      query: { type: "string", description: "Workspace symbol query." },
      limit: { type: "number", description: "Maximum number of symbols to return." }
    }, ["filePath", "scope"]),
    execute: executeLspSymbols
  },
  {
    name: "prepare_rename",
    aliases: ["lsp_prepare_rename"],
    title: "LSP Prepare Rename",
    description: "Check whether a symbol can be renamed at a position.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "Source file path." },
      line: { type: "number", description: "1-based line number." },
      character: { type: "number", description: "0-based column." }
    }, ["filePath", "line", "character"]),
    execute: executeLspPrepareRename
  },
  {
    name: "rename",
    aliases: ["lsp_rename"],
    title: "LSP Rename",
    description: "Rename a symbol across the workspace and apply the returned workspace edit.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "Source file path." },
      line: { type: "number", description: "1-based line number." },
      character: { type: "number", description: "0-based column." },
      newName: { type: "string", description: "New symbol name." }
    }, ["filePath", "line", "character", "newName"]),
    execute: executeLspRename
  },
  {
    name: "format",
    aliases: ["lsp_format"],
    title: "LSP Format",
    description: "Format a source file with its language server and write the returned edits to disk.",
    inputSchema: objectSchema({
      filePath: { type: "string", description: "Source file path to format." }
    }, ["filePath"]),
    execute: executeLspFormat
  },
  {
    name: "install_decision",
    aliases: ["lsp_install_decision"],
    title: "LSP Install Decision",
    description: "Record whether the user allowed or declined installing a missing LSP server. Record 'declined' when the user declines, or has not explicitly asked for LSP installation, to silence future prompts.",
    inputSchema: objectSchema({
      server_id: {
        type: "string",
        description: "The LSP server id from the not-installed message (e.g. 'rust')."
      },
      decision: {
        type: "string",
        enum: ["declined", "allowed"],
        description: "'declined' silences future prompts; 'allowed' pre-authorizes installation."
      }
    }, ["server_id", "decision"]),
    execute: executeLspInstallDecision
  }
];
// ../lsp-core/src/tools/runtime.ts
async function executeLspTool(name, params, signal) {
  const tool = LSP_MCP_TOOLS.find((candidate) => matchesToolName(candidate, name));
  if (!tool)
    throw new Error(`Unknown LSP tool: ${name}`);
  return tool.execute(params, signal);
}
function matchesToolName(tool, name) {
  return tool.name === name || (tool.aliases?.includes(name) ?? false);
}
function coerceToolArguments(value) {
  return isRecord9(value) ? value : {};
}
// ../lsp-core/src/mcp.ts
var SERVER_NAME = "lsp";
var SERVER_VERSION = "0.1.0";
var PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
async function handleLspMcpRequest(input, options = {}) {
  if (!isPlainRecord(input)) {
    return errorResponse(null, -32600, "Invalid Request");
  }
  const id = jsonRpcId2(input["id"]);
  const method = input["method"];
  if (method === "notifications/initialized")
    return;
  if (method === "ping")
    return successResponse(id, {});
  if (method === "initialize") {
    const protocolVersion = requestedProtocolVersion(input["params"]);
    return successResponse(id, {
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      protocolVersion
    });
  }
  if (method === "tools/list") {
    return successResponse(id, { tools: LSP_MCP_TOOLS.map(describeTool) });
  }
  if (method === "tools/call") {
    return handleToolCall(id, input["params"], options.signal);
  }
  return errorResponse(id, -32601, `Method not found: ${String(method)}`);
}
async function handleToolCall(id, params, signal) {
  if (!isPlainRecord(params) || typeof params["name"] !== "string") {
    return errorResponse(id, -32602, "tools/call requires params.name");
  }
  try {
    const result = await executeLspTool(params["name"], coerceToolArguments(params["arguments"]), signal);
    return successResponse(id, {
      content: result.content,
      isError: result.isError ?? false,
      details: result.details
    });
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }
    return successResponse(id, {
      content: [{ type: "text", text: error.message }],
      isError: true
    });
  }
}
function describeTool(tool) {
  return {
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema
  };
}
function requestedProtocolVersion(params) {
  const requested = isPlainRecord(params) ? params["protocolVersion"] : undefined;
  return typeof requested === "string" && PROTOCOL_VERSIONS.includes(requested) ? requested : "2025-06-18";
}

// src/daemon-client.ts
import { connect as connect2 } from "node:net";
import { homedir as homedir4 } from "node:os";
import { join as join10 } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// src/daemon-request-error.ts
class DaemonRequestError extends Error {
  constructor(message, requestWritten) {
    super(message);
    this.name = "DaemonRequestError";
    this.requestWritten = requestWritten;
  }
}

class DaemonAuthenticationRejectedError extends DaemonRequestError {
  constructor() {
    super("daemon authentication failed before dispatch", true);
    this.name = "DaemonAuthenticationRejectedError";
  }
}

class DaemonRequestCancelledError extends DaemonRequestError {
  constructor(requestWritten) {
    super("daemon request cancelled", requestWritten);
    this.name = "DaemonRequestCancelledError";
  }
}

class DaemonRequestTimedOutError extends DaemonRequestError {
  constructor(requestWritten, timeoutMs) {
    super("daemon request timed out", requestWritten);
    this.name = "DaemonRequestTimedOutError";
    this.timeoutMs = timeoutMs;
  }
}

// src/daemon-failure-result.ts
function daemonFailureResult(paths, error) {
  if (error instanceof DaemonRequestCancelledError)
    return daemonCancelledResult(paths);
  if (error instanceof DaemonRequestTimedOutError)
    return daemonTimedOutResult(paths, error.timeoutMs);
  return daemonUnreachableResult(paths, error);
}
function daemonCancelledResult(paths) {
  const text = [
    "LSP daemon request cancelled: the caller aborted this request (for example, the turn was interrupted).",
    "The daemon stays available; no LSP work was applied. Retry when you are ready.",
    `Socket: ${paths.socket}`
  ].join(`
`);
  return { content: [{ type: "text", text }], isError: true };
}
function daemonTimedOutResult(paths, timeoutMs) {
  const text = [
    `LSP daemon request timed out after ${timeoutMs}ms: the daemon did not respond in time.`,
    "The daemon stays available but may be busy. Retry when you are ready.",
    `Socket: ${paths.socket}`,
    `Logs: ${paths.log}`
  ].join(`
`);
  return { content: [{ type: "text", text }], isError: true };
}
function daemonUnreachableResult(paths, error) {
  const text = [
    `LSP daemon unreachable: ${errorText(error)}.`,
    "The MCP server is a thin proxy and never runs language servers in-process.",
    `Socket: ${paths.socket}`,
    `Logs: ${paths.log}`,
    "The daemon is auto-started on demand and will be retried on the next request."
  ].join(`
`);
  return { content: [{ type: "text", text }], isError: true };
}
function errorText(error) {
  return error instanceof Error ? error.message : String(error);
}

// src/daemon-lease.ts
import { connect } from "node:net";

// src/socket-jsonrpc.ts
function encodeJsonLine(message) {
  return `${JSON.stringify(message)}
`;
}
function createLineDecoder(onMessage, onParseError) {
  let buffer = "";
  return {
    push(chunk) {
      buffer += typeof chunk === "string" ? chunk : chunk.toString("utf8");
      let index = buffer.indexOf(`
`);
      while (index !== -1) {
        const raw = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (raw.length > 0) {
          try {
            onMessage(JSON.parse(raw));
          } catch (error) {
            if (error instanceof Error) {
              onParseError?.(raw, error);
            } else {
              throw error;
            }
          }
        }
        index = buffer.indexOf(`
`);
      }
    }
  };
}

// src/daemon-lease.ts
var LEASE_ATTACH_TIMEOUT_MS = 2000;
var LEASE_METHOD = "omo/attach";
var leases = new Map;
function holdDaemonLease(paths, token) {
  const held = leases.get(paths.socket);
  if (held)
    return held;
  const release = () => {
    if (leases.get(paths.socket) === attaching)
      leases.delete(paths.socket);
  };
  const attaching = attachLease(paths, token, release);
  leases.set(paths.socket, attaching);
  attaching.catch(release);
  return attaching;
}
function attachLease(paths, token, onClosed) {
  return new Promise((resolve, reject) => {
    const socket = connect(paths.socket);
    let attached = false;
    const fail = (error) => {
      clearTimeout(timer);
      socket.destroy();
      reject(error);
    };
    const timer = setTimeout(() => fail(new DaemonRequestError("daemon lease attach timed out", false)), LEASE_ATTACH_TIMEOUT_MS);
    timer.unref();
    const decoder = createLineDecoder((message) => {
      if (attached)
        return;
      if (isAuthErrorResponse(message)) {
        fail(new DaemonAuthenticationRejectedError);
        return;
      }
      const result = isPlainRecord(message) ? message["result"] : undefined;
      if (!isPlainRecord(result) || result["attached"] !== true) {
        fail(new DaemonRequestError("daemon refused the lease", false));
        return;
      }
      attached = true;
      clearTimeout(timer);
      socket.unref();
      resolve();
    });
    socket.once("connect", () => {
      socket.write(encodeJsonLine({ jsonrpc: "2.0", id: 1, method: LEASE_METHOD, params: { _omo: authEnvelope(token) } }));
    });
    socket.on("data", (chunk) => decoder.push(chunk));
    socket.on("error", (error) => {
      if (!attached)
        fail(new DaemonRequestError(error.message, false));
    });
    socket.once("close", () => {
      if (attached)
        onClosed();
      else
        fail(new DaemonRequestError("daemon closed the lease before attaching", false));
    });
  });
}

// src/ensure-daemon.ts
import { spawn as spawn3 } from "node:child_process";
import { closeSync as closeSync4, existsSync as existsSync15, mkdirSync as mkdirSync4, openSync as openSync4, writeSync as writeSync3 } from "node:fs";
import { Socket } from "node:net";
import { dirname as dirname15, isAbsolute as isAbsolute5 } from "node:path";
import { argv0, execPath } from "node:process";

// src/paths.ts
import { createHash as createHash3 } from "node:crypto";
import { createRequire } from "node:module";
import { homedir as homedir3, tmpdir as tmpdir2, userInfo } from "node:os";
import * as path from "node:path";
import { fileURLToPath as fileURLToPath3 } from "node:url";

// src/runtime-contract.ts
import { statSync as statSync8 } from "node:fs";
import { isAbsolute as isAbsolute4 } from "node:path";
var OMO_LSP_DAEMON_DIR = "OMO_LSP_DAEMON_DIR";
var OMO_LSP_DAEMON_CLI = "OMO_LSP_DAEMON_CLI";
var OMO_LSP_DAEMON_VERSION = "OMO_LSP_DAEMON_VERSION";
var DAEMON_VERSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,127}$/;

class InvalidRuntimeOverrideError extends Error {
  constructor(reason, message) {
    super(message);
    this.code = "invalid_runtime_override";
    this.name = "InvalidRuntimeOverrideError";
    this.reason = reason;
  }
}

class InvalidDaemonVersionError extends Error {
  constructor(version) {
    super("LSP daemon version must match [A-Za-z0-9][A-Za-z0-9._+-]{0,127}");
    this.code = "invalid_daemon_version";
    this.name = "InvalidDaemonVersionError";
    this.version = version;
  }
}
function validateDaemonVersion(version) {
  if (!DAEMON_VERSION_PATTERN.test(version))
    throw new InvalidDaemonVersionError(version);
  return version;
}
function resolveDaemonRuntime(env, defaults) {
  const cliOverride = env[OMO_LSP_DAEMON_CLI];
  const versionOverride = env[OMO_LSP_DAEMON_VERSION];
  const hasCliOverride = cliOverride !== undefined;
  const hasVersionOverride = versionOverride !== undefined;
  if (hasCliOverride !== hasVersionOverride) {
    throw new InvalidRuntimeOverrideError("paired_values_required", `${OMO_LSP_DAEMON_CLI} and ${OMO_LSP_DAEMON_VERSION} must be set together`);
  }
  if (!hasCliOverride || !hasVersionOverride) {
    if (!isAbsolute4(defaults.cliPath)) {
      throw new InvalidRuntimeOverrideError("packaged_cli_must_be_absolute", "Packaged LSP daemon CLI path must be absolute");
    }
    return { cliPath: defaults.cliPath, version: validateDaemonVersion(defaults.version) };
  }
  if (!isAbsolute4(cliOverride)) {
    throw new InvalidRuntimeOverrideError("cli_must_be_absolute", `${OMO_LSP_DAEMON_CLI} must be an absolute path to an existing regular file`);
  }
  let cliStats;
  try {
    cliStats = statSync8(cliOverride);
  } catch (error) {
    if (!(error instanceof Error))
      throw error;
    throw new InvalidRuntimeOverrideError("cli_not_found", `${OMO_LSP_DAEMON_CLI} must name an existing regular file`);
  }
  if (!cliStats.isFile()) {
    throw new InvalidRuntimeOverrideError("cli_not_file", `${OMO_LSP_DAEMON_CLI} must name an existing regular file`);
  }
  return { cliPath: cliOverride, version: validateDaemonVersion(versionOverride) };
}

// src/paths.ts
var requireFromHere = createRequire(import.meta.url);
var MAX_SOCKET_PATH_LENGTH = 100;

class InvalidDaemonDirectoryError extends Error {
  constructor(directory) {
    super(`${OMO_LSP_DAEMON_DIR} must be an absolute path`);
    this.code = "invalid_daemon_directory";
    this.name = "InvalidDaemonDirectoryError";
    this.directory = directory;
  }
}
function resolveDaemonVersion(requireFn = requireFromHere) {
  for (const candidate of ["./package.json", "../package.json"]) {
    let loaded;
    try {
      loaded = requireFn(candidate);
    } catch (error) {
      if (!(error instanceof Error))
        throw error;
      continue;
    }
    if (typeof loaded === "object" && loaded !== null && "version" in loaded) {
      const version = Reflect.get(loaded, "version");
      if (typeof version === "string")
        return validateDaemonVersion(version);
    }
  }
  return "0";
}
function packagedRuntimeDefaults() {
  return {
    cliPath: fileURLToPath3(new URL("./cli.js", import.meta.url)),
    version: resolveDaemonVersion()
  };
}
function daemonBaseDir(env = process.env, platform = defaultDaemonPlatform()) {
  const override = env[OMO_LSP_DAEMON_DIR];
  if (override !== undefined) {
    if (!platform.path.isAbsolute(override))
      throw new InvalidDaemonDirectoryError(override);
    return platform.path.resolve(override);
  }
  const omoHome = env["OMO_HOME"]?.trim();
  if (omoHome)
    return platform.path.resolve(omoHome, "lsp-daemon");
  return platform.path.resolve(platform.path.join(platform.homedir(), ".omo", "lsp-daemon"));
}
function daemonPaths(env = process.env, runtimeDefaults = packagedRuntimeDefaults(), platform = defaultDaemonPlatform()) {
  const runtime = resolveDaemonRuntime(env, runtimeDefaults);
  const baseDir = daemonBaseDir(env, platform);
  const dir = platform.path.resolve(platform.path.join(baseDir, `v${runtime.version}`));
  return {
    version: runtime.version,
    cliPath: runtime.cliPath,
    dir,
    socket: resolveSocketPath(dir, runtime.version, platform),
    lock: platform.path.join(dir, "daemon.lock"),
    pid: platform.path.join(dir, "daemon.pid"),
    auth: platform.path.join(dir, "daemon.auth"),
    endpoint: platform.path.join(dir, "daemon.endpoint"),
    owner: platform.path.join(dir, "daemon.owner"),
    log: platform.path.join(dir, "daemon.log")
  };
}
function defaultDaemonPlatform() {
  return {
    platform: process.platform,
    homedir: homedir3,
    tmpdir: tmpdir2,
    getuid: () => typeof process.getuid === "function" ? process.getuid() : undefined,
    username: () => resolveUsername(),
    path
  };
}
function resolveUsername(lookup = () => userInfo().username, env = process.env) {
  const name = lookup();
  if (name !== "unknown")
    return name;
  return env["USERNAME"] || env["USERPROFILE"]?.split(/[\\/]/).pop() || name;
}
function resolveSocketPath(dir, version, platform) {
  const canonicalVersionDir = platform.path.resolve(dir);
  if (platform.platform === "win32") {
    const currentUserDiscriminator = `${platform.getuid() ?? "win"}:${platform.username()}:${platform.path.resolve(platform.homedir())}`;
    const digest = shortDigest(`${canonicalVersionDir}\x00${currentUserDiscriminator}`);
    return `\\\\.\\pipe\\omo-lsp-${version}-${digest}`;
  }
  const natural = platform.path.join(canonicalVersionDir, "daemon.sock");
  if (natural.length < MAX_SOCKET_PATH_LENGTH)
    return natural;
  return platform.path.join(platform.tmpdir(), `omo-lsp-${version}-${shortDigest(canonicalVersionDir)}`, "daemon.sock");
}
function shortDigest(value) {
  return createHash3("sha256").update(value).digest("hex").slice(0, 16);
}

// src/ensure-daemon.ts
var PROBE_TIMEOUT_MS2 = 2000;
var DEFAULT_READY_TIMEOUT_MS = 5000;
var DEFAULT_POLL_INTERVAL_MS = 100;
var FAILED_SPAWN_COOLDOWN_MS = 5000;
var failedSpawnUntil = new Map;

class DaemonUnreachableError extends Error {
  constructor(socketPath) {
    super(`LSP daemon did not become reachable at ${socketPath}`);
    this.name = "DaemonUnreachableError";
  }
}
async function ensureDaemonRunning(paths, deps = defaultEnsureDaemonDeps(), options = {}) {
  const readyTimeoutMs = options.readyTimeoutMs ?? DEFAULT_READY_TIMEOUT_MS;
  const pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
  const signal = options.signal;
  throwIfAborted(signal);
  if (await awaitWithSignal2(deps.probe(paths, signal), signal)) {
    failedSpawnUntil.delete(paths.socket);
    return;
  }
  throwIfAborted(signal);
  const retryAt = failedSpawnUntil.get(paths.socket);
  if (retryAt !== undefined && deps.now() < retryAt)
    throw new DaemonUnreachableError(paths.socket);
  failedSpawnUntil.delete(paths.socket);
  deps.spawnDaemon(paths);
  try {
    await waitUntilReachable(paths, deps, readyTimeoutMs, pollIntervalMs, signal);
  } catch (error) {
    failedSpawnUntil.set(paths.socket, deps.now() + FAILED_SPAWN_COOLDOWN_MS);
    throw error;
  }
}
async function waitUntilReachable(paths, deps, readyTimeoutMs, pollIntervalMs, signal) {
  const deadline = deps.now() + readyTimeoutMs;
  for (;; ) {
    throwIfAborted(signal);
    if (await awaitWithSignal2(deps.probe(paths, signal), signal))
      return;
    if (deps.now() >= deadline)
      throw new DaemonUnreachableError(paths.socket);
    await awaitWithSignal2(deps.sleep(pollIntervalMs, signal), signal);
  }
}
async function probeDaemon(paths, timeoutMs = PROBE_TIMEOUT_MS2, signal) {
  const token = readAuthToken(paths);
  if (!token)
    return false;
  return await pingDaemon(paths, token, timeoutMs, signal) !== null;
}
function pingDaemon(paths, token, timeoutMs = PROBE_TIMEOUT_MS2, signal) {
  return new Promise((resolve) => {
    const socket = new Socket;
    let settled = false;
    let timer;
    const finish = (value) => {
      if (settled)
        return;
      settled = true;
      if (timer !== undefined)
        clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      socket.destroy();
      resolve(value);
    };
    const onAbort = () => finish(null);
    const decoder = createLineDecoder((message) => {
      finish(parsePingResponse(message));
    });
    socket.once("connect", () => {
      socket.write(encodeJsonLine({ jsonrpc: "2.0", id: 1, method: "omo/ping", params: { _omo: authEnvelope(token) } }));
    });
    socket.on("data", (chunk) => decoder.push(chunk));
    socket.once("error", () => {
      finish(null);
    });
    timer = setTimeout(() => finish(null), timeoutMs);
    timer.unref?.();
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });
    socket.connect(paths.socket);
  });
}
function spawnDaemonProcess(paths, deps = {}) {
  mkdirSync4(dirname15(paths.log), { recursive: true });
  const logFd = openSync4(paths.log, "a");
  try {
    const spawnDaemonChild = deps.spawn ?? spawn3;
    const executable = deps.resolveExecutable?.() ?? resolveDaemonNodeExecutable();
    const child = spawnDaemonChild(executable, [paths.cliPath, "daemon"], {
      cwd: dirname15(paths.log),
      detached: true,
      stdio: ["ignore", logFd, logFd],
      windowsHide: true,
      env: { ...process.env, BUN_BE_BUN: "1" }
    });
    child.once("spawn", () => closeSync4(logFd));
    child.once("error", (error) => {
      writeSync3(logFd, `[lsp-daemon] failed to spawn daemon: ${error.message}
`);
      closeSync4(logFd);
    });
    child.unref();
  } catch (error) {
    closeSync4(logFd);
    throw error;
  }
}
function resolveDaemonNodeExecutable(cachedExecPath = execPath, originalArgv0 = argv0, pathExists = existsSync15) {
  if (pathExists(cachedExecPath))
    return cachedExecPath;
  if (isAbsolute5(originalArgv0) && pathExists(originalArgv0))
    return originalArgv0;
  return "node";
}
function defaultEnsureDaemonDeps() {
  return {
    probe: (paths, signal) => probeDaemon(paths, PROBE_TIMEOUT_MS2, signal),
    spawnDaemon: (paths) => spawnDaemonProcess(paths),
    sleep: (ms, signal) => sleepWithSignal(ms, signal),
    now: () => Date.now()
  };
}
function sleepWithSignal(ms, signal) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled)
        return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    if (signal?.aborted) {
      finish();
      return;
    }
    signal?.addEventListener("abort", finish, { once: true });
  });
}
function awaitWithSignal2(promise, signal) {
  if (!signal)
    return promise;
  if (signal.aborted)
    return Promise.reject(abortError2(signal));
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (run) => {
      if (settled)
        return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      run();
    };
    const onAbort = () => finish(() => reject(abortError2(signal)));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then((value) => finish(() => resolve(value)), (error) => finish(() => reject(error)));
  });
}
function throwIfAborted(signal) {
  if (signal?.aborted)
    throw abortError2(signal);
}
function abortError2(signal) {
  const reason = signal.reason;
  if (reason instanceof Error)
    return reason;
  const error = new Error(typeof reason === "string" ? reason : "daemon startup cancelled");
  error.name = "AbortError";
  return error;
}
function parsePingResponse(message) {
  if (!message || typeof message !== "object" || Array.isArray(message))
    return null;
  const result = Reflect.get(message, "result");
  if (!result || typeof result !== "object" || Array.isArray(result))
    return null;
  const pid = Reflect.get(result, "pid");
  const nonce = Reflect.get(result, "nonce");
  const startedAt = Reflect.get(result, "startedAt");
  const endpoint = Reflect.get(result, "endpoint");
  if (typeof pid !== "number" || typeof nonce !== "string" || typeof startedAt !== "string")
    return null;
  if (!endpoint || typeof endpoint !== "object" || Array.isArray(endpoint))
    return null;
  const path = Reflect.get(endpoint, "path");
  const kind = Reflect.get(endpoint, "kind");
  if (typeof path !== "string")
    return null;
  if (kind === "windows")
    return { pid, nonce, startedAt, endpoint: { kind, path } };
  if (kind === "missing")
    return { pid, nonce, startedAt, endpoint: { kind, path } };
  const dev = Reflect.get(endpoint, "dev");
  const ino = Reflect.get(endpoint, "ino");
  if (kind === "unix" && typeof dev === "number" && typeof ino === "number") {
    return { pid, nonce, startedAt, endpoint: { kind, path, dev, ino } };
  }
  return null;
}

// src/request-routing.ts
var CONTEXT_KEY = "_context";

class InvalidDaemonRequestError extends Error {
  constructor() {
    super(...arguments);
    this.name = "InvalidDaemonRequestError";
  }
}
function extractRequestContext(raw) {
  if (!isPlainRecord(raw) || raw["method"] !== "tools/call")
    return { input: raw, context: undefined };
  const params = raw["params"];
  if (!isPlainRecord(params))
    throw new InvalidDaemonRequestError("Daemon tools/call params must be an object.");
  const args = params["arguments"];
  if (!isPlainRecord(args))
    throw new InvalidDaemonRequestError("Daemon tools/call arguments must be an object.");
  if (!Object.hasOwn(args, CONTEXT_KEY)) {
    throw new InvalidDaemonRequestError("Daemon tools/call arguments must include _context.");
  }
  const context = parseContext(args[CONTEXT_KEY]);
  const cleanedArgs = { ...args };
  delete cleanedArgs[CONTEXT_KEY];
  const cleaned = { ...raw, params: { ...params, arguments: cleanedArgs } };
  return { input: cleaned, context };
}
function handleDaemonMessage(raw, state) {
  const authenticated = authenticateMessage(raw, state.token);
  if ("error" in authenticated)
    return Promise.resolve(authenticated);
  if (authenticated.method === "omo/ping") {
    return Promise.resolve({
      jsonrpc: "2.0",
      id: authenticated.id,
      result: { protocolVersion: OMO_DAEMON_PROTOCOL_VERSION, ...state.owner }
    });
  }
  if (authenticated.method === LEASE_METHOD) {
    if (state.attachLease?.() === true)
      return Promise.resolve({ jsonrpc: "2.0", id: authenticated.id, result: { attached: true } });
    return Promise.resolve({
      jsonrpc: "2.0",
      id: authenticated.id,
      error: { code: -32603, message: "daemon is shutting down", data: { code: "daemon_shutting_down" } }
    });
  }
  if (authenticated.method === "$/cancelRequest") {
    const targetId = cancellationTargetId(authenticated.input);
    if (targetId !== undefined)
      state.activeRequests?.get(String(targetId))?.abort();
    return Promise.resolve(undefined);
  }
  let routed;
  try {
    routed = extractRequestContext(authenticated.input);
  } catch (error) {
    const message = error instanceof Error ? error.message : "invalid daemon request";
    return Promise.resolve({
      jsonrpc: "2.0",
      id: authenticated.id,
      error: { code: -32602, message, data: { code: "invalid_daemon_request" } }
    });
  }
  const { input, context } = routed;
  const key = routeRequestKey(authenticated.id);
  if (key === undefined || !state.activeRequests) {
    if (context)
      return runWithRequestContext(context, () => handleLspMcpRequest(input));
    return handleLspMcpRequest(input);
  }
  const controller = new AbortController;
  state.activeRequests.set(key, controller);
  const options = { signal: controller.signal };
  const run = context ? runWithRequestContext(context, () => handleLspMcpRequest(input, options)) : handleLspMcpRequest(input, options);
  return run.finally(() => {
    if (state.activeRequests?.get(key) === controller)
      state.activeRequests.delete(key);
  });
}
function routeRequestKey(id) {
  return typeof id === "string" || typeof id === "number" ? String(id) : undefined;
}
function cancellationTargetId(input) {
  const params = input["params"];
  if (!isPlainRecord(params))
    return;
  const id = params["id"];
  return typeof id === "string" || typeof id === "number" ? id : undefined;
}
function parseContext(value) {
  if (!isPlainRecord(value))
    throw new InvalidDaemonRequestError("LSP request _context must be an object.");
  return parseLspRequestContext(value);
}

// src/daemon-client.ts
var DEFAULT_REQUEST_TIMEOUT_MS = 30000;
var STARTUP_BACKOFF_MS = [0, 100, 300];
var nextProxyRequestId = 1;
async function callToolViaDaemon(name, args, options) {
  const context = requireContext(options.context);
  if (name === "diagnostics") {
    const unclaimed = runWithRequestContext(context, () => unclaimedFileDiagnostics(args));
    if (unclaimed !== undefined)
      return unclaimed;
  }
  const paths = options.paths ?? daemonPaths();
  const ensure = options.ensure ?? ensureLeasedDaemon;
  const timeoutMs = options.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
  const requestArgs = withContext(args, context);
  const probe = options.probe ?? ((probePaths, signal) => probeDaemon(probePaths, undefined, signal));
  const sleep = options.sleep ?? ((ms, signal) => delay(ms, undefined, { signal }));
  let lastError;
  let authRefreshUsed = false;
  for (const [attempt, backoffMs] of STARTUP_BACKOFF_MS.entries()) {
    try {
      if (backoffMs > 0)
        await sleep(backoffMs, options.signal);
      if (options.signal?.aborted)
        throw new DaemonRequestCancelledError(false);
      if (attempt === 0) {
        await ensureDaemonAvailable(paths, ensure, options.signal);
      } else if (!await probe(paths, options.signal)) {
        throw new DaemonUnreachableError(paths.socket);
      }
      const token = readAuthToken(paths);
      if (!token)
        throw new DaemonRequestError("daemon auth token missing", false);
      const sendOptions = options.signal === undefined ? { timeoutMs } : { timeoutMs, signal: options.signal };
      return await sendToolCall(paths, token, name, requestArgs, sendOptions);
    } catch (error) {
      if (options.signal?.aborted) {
        lastError = new DaemonRequestCancelledError(false);
        break;
      }
      lastError = error;
      if (error instanceof DaemonAuthenticationRejectedError && !authRefreshUsed) {
        authRefreshUsed = true;
        continue;
      }
      if (error instanceof DaemonRequestCancelledError)
        break;
      if (error instanceof DaemonRequestError && (error.requestWritten || !isRetryableTool(name)))
        break;
    }
  }
  return daemonFailureResult(paths, lastError);
}
function callDiagnosticsViaDaemon(filePath, options) {
  return callToolViaDaemon("diagnostics", { filePath, severity: "error" }, options);
}
function callFormatViaDaemon(filePath, options) {
  return callToolViaDaemon("format", { filePath }, options);
}
function currentRequestContext(env = process.env) {
  const cwd = process.cwd();
  const home = env["HOME"] ?? homedir4();
  return parseLspRequestContext({
    cwd,
    projectConfigPaths: [join10(cwd, ".codex", "lsp-client.json")],
    userConfigPath: join10(home, ".codex", "lsp-client.json"),
    installDecisionsPath: join10(home, ".codex", "lsp-install-decisions.json"),
    capabilities: { installDecisionTool: true }
  });
}
function requireContext(context) {
  if (!context)
    throw new DaemonRequestError("daemon tool context is required", false);
  return parseLspRequestContext(context);
}
function withContext(args, context) {
  return { ...args, [CONTEXT_KEY]: context };
}
async function ensureLeasedDaemon(paths, signal) {
  for (let attempt = 0;; attempt += 1) {
    await ensureDaemonRunning(paths, undefined, signal === undefined ? {} : { signal });
    const token = readAuthToken(paths);
    if (!token)
      throw new DaemonRequestError("daemon auth token missing", false);
    try {
      await holdDaemonLease(paths, token);
      return;
    } catch (error) {
      if (attempt > 0 || signal?.aborted || error instanceof DaemonAuthenticationRejectedError)
        throw error;
    }
  }
}
function ensureDaemonAvailable(paths, ensure, signal) {
  if (!signal)
    return ensure(paths);
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (run) => {
      if (settled)
        return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      run();
    };
    const onAbort = () => finish(() => reject(new DaemonRequestCancelledError(false)));
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener("abort", onAbort, { once: true });
    Promise.resolve().then(() => ensure(paths, signal)).then(() => finish(() => resolve()), (error) => finish(() => reject(signal.aborted ? new DaemonRequestCancelledError(false) : error)));
  });
}
function sendToolCall(paths, token, name, args, options) {
  return new Promise((resolve, reject) => {
    const socket = connect2(paths.socket);
    const requestId = allocateProxyRequestId();
    let settled = false;
    let requestWritten = false;
    let cancelAfterWrite = false;
    const cancelPayload = () => encodeJsonLine({
      jsonrpc: "2.0",
      method: "$/cancelRequest",
      params: { _omo: authEnvelope(token), id: requestId }
    });
    const finish = (run) => {
      if (settled)
        return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
      destroyAfterCancel();
      run();
    };
    const sendCancel = () => {
      if (!requestWritten) {
        cancelAfterWrite = true;
        return;
      }
      if (!socket.writable)
        return;
      socket.write(cancelPayload());
    };
    const destroyAfterCancel = () => {
      socket.destroy();
    };
    const onAbort = () => {
      sendCancel();
      finish(() => reject(new DaemonRequestCancelledError(requestWritten)));
    };
    const timer = setTimeout(() => {
      sendCancel();
      finish(() => reject(new DaemonRequestTimedOutError(requestWritten, options.timeoutMs)));
    }, options.timeoutMs);
    timer.unref();
    if (options.signal?.aborted) {
      onAbort();
      return;
    }
    options.signal?.addEventListener("abort", onAbort, { once: true });
    const decoder = createLineDecoder((message) => {
      if (isAuthErrorResponse(message)) {
        finish(() => reject(new DaemonAuthenticationRejectedError));
        return;
      }
      const result = toToolResult(message, requestId);
      if (result)
        finish(() => resolve(result));
      else
        finish(() => reject(new DaemonRequestError("invalid daemon response", requestWritten)));
    });
    socket.once("connect", () => {
      const payload = encodeJsonLine({
        jsonrpc: "2.0",
        id: requestId,
        method: "tools/call",
        params: { _omo: authEnvelope(token), name, arguments: args }
      });
      socket.write(payload, () => {
        requestWritten = true;
        if (cancelAfterWrite && socket.writable)
          socket.write(cancelPayload());
      });
    });
    socket.on("data", (chunk) => decoder.push(chunk));
    socket.once("error", (error) => finish(() => reject(new DaemonRequestError(error.message, requestWritten))));
    socket.once("close", () => finish(() => reject(new DaemonRequestError("daemon connection closed", requestWritten))));
  });
}
function toToolResult(message, requestId) {
  if (!isPlainRecord(message) || message["id"] !== requestId)
    return null;
  const result = message["result"];
  if (!isPlainRecord(result) || !Array.isArray(result["content"]))
    return null;
  return {
    content: result["content"],
    isError: result["isError"] === true,
    details: result["details"]
  };
}
function allocateProxyRequestId() {
  const id = nextProxyRequestId;
  nextProxyRequestId += 1;
  if (nextProxyRequestId > Number.MAX_SAFE_INTEGER)
    nextProxyRequestId = 1;
  return id;
}
function isRetryableTool(name) {
  return name !== "rename" && name !== "lsp_rename";
}

// src/proxy.ts
var DEFAULT_STARTUP_TIMEOUT_MS = 1e4;
async function runMcpStdioProxy(options = {}) {
  const input = options.input ?? process.stdin;
  const output = options.output ?? process.stdout;
  const stderr = options.stderr ?? process.stderr;
  const startupTimeoutMs = options.startupTimeoutMs ?? DEFAULT_STARTUP_TIMEOUT_MS;
  const lifecycleController = new AbortController;
  const abortFromInput = () => lifecycleController.abort();
  let startupExpired = false;
  let startupTimer;
  const clearStartupWatchdog = () => {
    if (startupTimer === undefined)
      return;
    clearTimeout(startupTimer);
    startupTimer = undefined;
  };
  input.once("end", abortFromInput);
  input.once("close", abortFromInput);
  if (startupTimeoutMs > 0) {
    startupTimer = setTimeout(() => {
      startupExpired = true;
      input.destroy();
      try {
        stderr.write(`[lsp-daemon] no MCP request received within ${startupTimeoutMs}ms; exiting
`);
      } catch (error) {
        if (stderr !== process.stderr) {
          process.stderr.write(`[lsp-daemon] startup diagnostic failed: ${error instanceof Error ? error.message : String(error)}
`);
        }
      }
    }, startupTimeoutMs);
  }
  try {
    const paths = options.paths ?? daemonPaths();
    const env = options.env ?? process.env;
    const cwd = options.cwd ?? inferOpenCodeProjectCwd(env["LSP_TOOLS_MCP_PROJECT_CONFIG"]);
    const contextEnv = cwd === undefined ? env : canonicalizeContextEnv(env);
    const contextInput = {
      env: contextEnv,
      ...cwd === undefined ? {} : { cwd },
      ...options.homeDir === undefined ? {} : { homeDir: options.homeDir }
    };
    const context = options.context ?? createStandaloneMcpRequestContext(contextInput);
    const callOptions = {
      paths,
      context,
      ...options.ensure ? { ensure: options.ensure } : {},
      signal: lifecycleController.signal
    };
    await runJsonRpcStdioServer({
      input,
      output,
      idleTimeoutMs: 0,
      parentWatchdog: options.parentWatchdog ?? {},
      handler: (request, requestOptions) => {
        clearStartupWatchdog();
        return runWithRequestContext(context, () => handleProxyRequest(request, requestOptions));
      },
      handlerOptions: callOptions,
      onHandlerError: (error) => {
        stderr.write(`[lsp-daemon] proxy error: ${error instanceof Error ? error.message : String(error)}
`);
      }
    });
  } catch (error) {
    if (!startupExpired || !isPrematureCloseError(error))
      throw error;
  } finally {
    if (startupTimer !== undefined)
      clearTimeout(startupTimer);
    input.removeListener("end", abortFromInput);
    input.removeListener("close", abortFromInput);
  }
}
function isPrematureCloseError(error) {
  return error instanceof Error && Reflect.get(error, "code") === "ERR_STREAM_PREMATURE_CLOSE";
}
async function handleProxyRequest(parsed, callOptions) {
  const toolCall = asToolCall(parsed);
  if (!toolCall)
    return handleLspMcpRequest(parsed);
  const result = await callToolViaDaemon(toolCall.name, toolCall.args, callOptions);
  return successResponse(toolCall.id, {
    content: result.content,
    isError: result.isError ?? false,
    details: result.details
  });
}
function asToolCall(parsed) {
  if (!isPlainRecord(parsed) || parsed["method"] !== "tools/call")
    return null;
  const params = parsed["params"];
  if (!isPlainRecord(params) || typeof params["name"] !== "string")
    return null;
  const args = params["arguments"];
  return { id: jsonRpcId2(parsed["id"]), name: params["name"], args: isPlainRecord(args) ? args : {} };
}
function inferOpenCodeProjectCwd(projectConfigEnv) {
  if (!projectConfigEnv)
    return;
  for (const entry of projectConfigEnv.split(delimiter4)) {
    const projectRoot = projectRootFromOpenCodeConfigPath(entry);
    if (projectRoot)
      return projectRoot;
  }
  return;
}
function canonicalizeContextEnv(env) {
  return {
    ...env,
    LSP_TOOLS_MCP_PROJECT_CONFIG: canonicalizePathList(env["LSP_TOOLS_MCP_PROJECT_CONFIG"]),
    LSP_TOOLS_MCP_USER_CONFIG: canonicalizePath(env["LSP_TOOLS_MCP_USER_CONFIG"]),
    LSP_TOOLS_MCP_INSTALL_DECISIONS: canonicalizePath(env["LSP_TOOLS_MCP_INSTALL_DECISIONS"])
  };
}
function canonicalizePathList(value) {
  if (value === undefined)
    return;
  return value.split(delimiter4).map((entry) => canonicalizePath(entry) ?? entry).join(delimiter4);
}
function canonicalizePath(value) {
  if (value === undefined || !isAbsolute6(value) || !existsSync16(value))
    return value;
  return realpathSync8(value);
}
function projectRootFromOpenCodeConfigPath(path) {
  if (basename4(path) !== "lsp.json" && basename4(path) !== "lsp-client.json")
    return;
  const configDir = dirname16(path);
  const configDirName = basename4(configDir);
  if (configDirName !== ".opencode" && configDirName !== ".omo")
    return;
  return dirname16(configDir);
}

// src/daemon-server.ts
import { chmodSync as chmodSync2 } from "node:fs";
import { createServer as createServer2 } from "node:net";

// src/version-reap.ts
import { execFile } from "node:child_process";
import { readdir, readFile, rm } from "node:fs/promises";
import { basename as basename5, dirname as dirname17, join as join11 } from "node:path";
var TERM_GRACE_MS = 5000;
var KILL_GRACE_MS = 1000;
var VERSION_ENTRY_PATTERN = /^v([A-Za-z0-9][A-Za-z0-9._+-]{0,127})$/;
async function attestDaemonCliProcess(pid, platform, deps = {}) {
  if (platform === "win32")
    return false;
  if (platform === "linux") {
    const readProcFile = deps.readProcFile ?? defaultReadProcFile;
    const cmdline = await readProcFile(`/proc/${pid}/cmdline`).catch(() => null);
    if (cmdline === null)
      return false;
    return isNodeCliDaemonArgv(splitCmdline(cmdline));
  }
  const executeForStdout = deps.executeForStdout ?? defaultExecuteForStdout;
  const command = await executeForStdout("/bin/ps", ["-p", String(pid), "-o", "command="]);
  if (command === null)
    return false;
  return isNodeCliDaemonCommand(command.trim());
}
async function reapStaleDaemonVersions(ownPaths, deps = {}) {
  const baseDir = dirname17(ownPaths.dir);
  const platform = deps.platform ?? process.platform;
  const isAlive = deps.isAlive ?? isProcessAlive;
  const attest = deps.attest ?? ((pid) => attestDaemonCliProcess(pid, platform));
  const sendSignal = deps.sendSignal ?? defaultSendSignal;
  const waitForExit = deps.waitForExit ?? defaultWaitForExit;
  const removeDir = deps.removeDir ?? ((path) => rm(path, { recursive: true, force: true }));
  const readOwner = deps.readOwner ?? readDaemonOwner;
  const log = deps.log ?? defaultLog;
  const termGraceMs = deps.termGraceMs ?? TERM_GRACE_MS;
  const killGraceMs = deps.killGraceMs ?? KILL_GRACE_MS;
  const entries = await readdir(baseDir, { withFileTypes: true }).catch(() => []);
  const results = [];
  for (const entry of [...entries].sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.name === `v${ownPaths.version}`)
      continue;
    const version = parseVersionEntry(entry.name);
    if (version === null || !entry.isDirectory())
      continue;
    const versionDir = join11(baseDir, entry.name);
    const siblingPaths = daemonPaths({ [OMO_LSP_DAEMON_DIR]: baseDir }, { cliPath: ownPaths.cliPath, version });
    results.push(await reapOneVersion({
      version,
      versionDir,
      siblingPaths,
      platform,
      isAlive,
      attest,
      sendSignal,
      waitForExit,
      removeDir,
      readOwner,
      log,
      termGraceMs,
      killGraceMs
    }));
  }
  return results;
}
async function reapOneVersion(context) {
  const { version, versionDir } = context;
  const owner = context.readOwner(context.siblingPaths);
  if (!owner) {
    const lockPid = readLockPid(join11(versionDir, "daemon.lock"));
    if (lockPid !== null && context.isAlive(lockPid)) {
      context.log(`reap: sparing v${version}: owner metadata missing but daemon.lock is held by live pid ${lockPid}`);
      return { version, status: "spared", reason: `owner metadata missing but lock held by live pid ${lockPid}` };
    }
    await context.removeDir(versionDir);
    return { version, status: "removed", reason: "removed stale version dir without readable owner metadata" };
  }
  if (!context.isAlive(owner.pid)) {
    await context.removeDir(versionDir);
    return { version, status: "removed", reason: `removed stale version dir for dead owner pid ${owner.pid}` };
  }
  if (context.platform === "win32") {
    context.log(`reap: deferring v${version}: Windows cannot prove pid ownership safely (named-pipe policy)`);
    return {
      version,
      status: "deferred",
      reason: "Windows cannot prove pid ownership safely; named-pipe reap deferred"
    };
  }
  if (!await context.attest(owner.pid, context.platform)) {
    context.log(`reap: sparing v${version}: pid ${owner.pid} is alive but cmdline attestation failed (possible recycled pid)`);
    return {
      version,
      status: "spared",
      reason: `pid ${owner.pid} attestation failed; possible recycled pid`
    };
  }
  return await terminateAttestedOwner(context, owner.pid);
}
async function terminateAttestedOwner(context, pid) {
  const { version, versionDir } = context;
  if (!context.sendSignal(pid, "SIGTERM")) {
    await context.removeDir(versionDir);
    return {
      version,
      status: "removed",
      reason: `owner pid ${pid} exited before SIGTERM; removed stale version dir`
    };
  }
  if (await context.waitForExit(pid, context.termGraceMs)) {
    await context.removeDir(versionDir);
    return { version, status: "terminated", reason: `terminated attested older daemon pid ${pid} with SIGTERM` };
  }
  context.log(`reap: v${version} pid ${pid} survived SIGTERM; escalating to SIGKILL`);
  if (!context.sendSignal(pid, "SIGKILL") || !await context.waitForExit(pid, context.killGraceMs)) {
    context.log(`reap: deferring v${version}: pid ${pid} survived SIGKILL`);
    return { version, status: "deferred", reason: `attested daemon pid ${pid} survived SIGKILL; dir kept` };
  }
  await context.removeDir(versionDir);
  return {
    version,
    status: "terminated",
    reason: `terminated attested older daemon pid ${pid} after SIGKILL escalation`
  };
}
function parseVersionEntry(entryName) {
  const match = VERSION_ENTRY_PATTERN.exec(entryName);
  return match?.[1] ?? null;
}
function splitCmdline(buffer) {
  return buffer.toString("utf8").split("\x00").filter((value) => value.length > 0);
}
function isNodeCliDaemonArgv(argv) {
  if (argv.length < 2 || !argv.includes("daemon"))
    return false;
  const executable = basename5(argv[0] ?? "");
  if (!/^node(?:\.exe)?$/i.test(executable))
    return false;
  return argv.some((value) => value === "cli.js" || value.endsWith("/cli.js") || value.endsWith("\\cli.js"));
}
function isNodeCliDaemonCommand(command) {
  return /\bnode(?:\.exe)?\b/i.test(command) && /\bcli\.js\b/.test(command) && /\bdaemon\b/.test(command);
}
function defaultReadProcFile(path) {
  return readFile(path);
}
function defaultExecuteForStdout(file, args) {
  return new Promise((resolve) => {
    execFile(file, [...args], { encoding: "utf8", maxBuffer: 1024 * 1024, timeout: 1000, windowsHide: true }, (error, stdout) => {
      if (error !== null) {
        resolve(null);
        return;
      }
      resolve(stdout);
    });
  });
}
function defaultSendSignal(pid, signal) {
  try {
    process.kill(pid, signal);
    return true;
  } catch {
    return false;
  }
}
async function defaultWaitForExit(pid, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  for (;; ) {
    if (!isProcessAlive(pid))
      return true;
    if (Date.now() >= deadline)
      return false;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
function defaultLog(message) {
  process.stderr.write(`[lsp-daemon] ${message}
`);
}

// src/daemon-server.ts
var DEFAULT_IDLE_SHUTDOWN_MS = 30 * 60000;
var DEFAULT_IDLE_CHECK_INTERVAL_MS = 60000;
async function startDaemonServer(paths, options = {}) {
  const idleShutdownMs = options.idleShutdownMs ?? DEFAULT_IDLE_SHUTDOWN_MS;
  const idleCheckIntervalMs = options.idleCheckIntervalMs ?? DEFAULT_IDLE_CHECK_INTERVAL_MS;
  const lease = await acquireStartupLease(paths, (token) => pingDaemon(paths, token));
  const connections = new Set;
  const leases = new Set;
  let everLeased = false;
  let closed = false;
  let lastActiveAt = Date.now();
  const touch = () => {
    lastActiveAt = Date.now();
  };
  let routeOwner = lease.owner;
  const server = createServer2((socket) => {
    connections.add(socket);
    const activeRequests = new Map;
    touch();
    const decoder = createLineDecoder((message) => {
      touch();
      respond(socket, message, lease.token, routeOwner, activeRequests, () => {
        if (closed)
          return false;
        leases.add(socket);
        everLeased = true;
        return true;
      });
    });
    socket.on("data", (chunk) => decoder.push(chunk));
    socket.on("error", () => socket.destroy());
    socket.on("close", () => {
      for (const controller of activeRequests.values())
        controller.abort();
      activeRequests.clear();
      connections.delete(socket);
      touch();
      if (leases.delete(socket) && leases.size === 0)
        endWithLastLease();
    });
  });
  server.on("error", (error) => logServerError(error));
  let owner;
  try {
    await listen(server, paths.socket);
    if (process.platform !== "win32")
      chmodSync2(paths.socket, 384);
    owner = { ...lease.owner, endpoint: endpointIdentity(paths.socket) };
    routeOwner = owner;
    writeDaemonOwner(paths, owner);
    await assertSelfProbe(paths, lease.token, owner);
  } catch (error) {
    lease.lock.release();
    throw error;
  }
  lease.lock.release();
  reapStaleDaemonVersions(paths).catch((error) => logServerError(error));
  const close = async () => {
    if (closed)
      return;
    closed = true;
    clearInterval(idleTimer);
    for (const socket of connections)
      socket.destroy();
    connections.clear();
    await closeServer(server);
    removeDaemonMetadataForOwner(paths, owner);
    await disposeDefaultLspManager();
  };
  const idleTimer = setInterval(() => {
    if (connections.size > 0)
      return;
    if (getLspManager().clientCount() > 0) {
      touch();
      return;
    }
    if (Date.now() - lastActiveAt < idleShutdownMs)
      return;
    if (options.onIdleShutdown) {
      options.onIdleShutdown();
      return;
    }
    close().then(() => process.exit(0));
  }, idleCheckIntervalMs);
  idleTimer.unref();
  function endWithLastLease() {
    if (closed || !everLeased)
      return;
    if (options.onLastLeaseReleased) {
      options.onLastLeaseReleased();
      return;
    }
    close().then(() => process.exit(0));
  }
  installSignalHandlers(close);
  return { server, close };
}
async function respond(socket, message, token, owner, activeRequests, attachLease) {
  try {
    const response = await handleDaemonMessage(message, { token, owner, activeRequests, attachLease });
    if (response && socket.writable)
      socket.write(encodeJsonLine(response));
  } catch (error) {
    if (!(error instanceof Error))
      throw error;
    logServerError(error);
  }
}
async function assertSelfProbe(paths, token, owner) {
  setPrivateFileMode(paths.pid);
  setPrivateFileMode(paths.endpoint);
  setPrivateFileMode(paths.owner);
  const ping = await pingDaemon(paths, token);
  if (!ping || ping.nonce !== owner.nonce)
    throw new DaemonStartupDeferredError("self_probe_failed");
}
function listen(server, socketPath) {
  return new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once("error", onError);
    server.listen(socketPath, () => {
      server.removeListener("error", onError);
      resolve();
    });
  });
}
function closeServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}
function installSignalHandlers(close) {
  const handler = () => {
    close().then(() => process.exit(0));
  };
  process.once("SIGTERM", handler);
  process.once("SIGINT", handler);
}
function logServerError(error) {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`[lsp-daemon] ${message}
`);
}

// src/run-daemon.ts
async function runDaemon() {
  process.on("uncaughtException", (error) => logNonFatal("uncaughtException", error));
  process.on("unhandledRejection", (reason) => logNonFatal("unhandledRejection", reason));
  try {
    await startDaemonServer(daemonPaths());
  } catch (error) {
    if (error instanceof DaemonAlreadyRunningError)
      return;
    throw error;
  }
}
function logNonFatal(kind, error) {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`[lsp-daemon] ${kind}: ${message}
`);
}

// src/cli.ts
async function main() {
  const [command = "mcp"] = argv.slice(2);
  if (command === "daemon") {
    await runDaemon();
    return;
  }
  if (command === "mcp") {
    await runMcpStdioProxy();
    return;
  }
  stderr.write(`Usage: omo-lsp-daemon [mcp | daemon]
`);
  process.exitCode = 2;
}
main().catch((error) => {
  if (error instanceof DaemonStartupDeferredError) {
    stderr.write(`[lsp-daemon] startup deferred: ${error.reason}
`);
  } else {
    stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}
`);
  }
  process.exitCode = 1;
});
