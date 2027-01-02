#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toCommonJS = (from) => {
  var entry = (__moduleCache ??= new WeakMap).get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function") {
    for (var key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(entry, key))
        __defProp(entry, key, {
          get: __accessProp.bind(from, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
  }
  __moduleCache.set(from, entry);
  return entry;
};
var __moduleCache;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true
    });
};
var __esm = (fn, res, err) => () => {
  if (fn)
    try {
      res = fn(fn = 0);
    } catch (e) {
      err = [e];
    }
  if (err)
    throw err[0];
  return res;
};

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array, separator = "|") {
  return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}

class Cached {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
  }
  get value() {
    const getter = this._getter;
    if (getter !== undefined) {
      this._value = getter();
      this._getter = undefined;
    }
    return this._value;
  }
}
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== undefined && shape[k]._zod.optout === "optional";
  });
}
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a;
  for (let i = start;i < issues.length; i++) {
    (_a = issues[i]).schema ?? (_a.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config) {
  var _a;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a = iss).schema ?? (_a.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : undefined;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0;i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
// @__NO_SIDE_EFFECTS__
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? undefined : proto;
}
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = undefined;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: undefined };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}
var captureStackTrace, allowsEval, propertyKeyTypes, NUMBER_FORMAT_RANGES, BIGINT_FORMAT_RANGES, highSurrogate, installing, broke = false, breaker, CONSTANT_CATCH = "~constantCatch";
var init_util = __esm(() => {
  init_core();
  captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
  allowsEval = /* @__PURE__ */ cached(() => {
    if (globalConfig.jitless) {
      return false;
    }
    if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
      return false;
    }
    try {
      const F = Function;
      new F("");
      return true;
    } catch (_) {
      return false;
    }
  });
  propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
  NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
    safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    int32: [-2147483648, 2147483647],
    uint32: [0, 4294967295],
    float32: [-3.4028234663852886e38, 3.4028234663852886e38],
    float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
  }))();
  BIGINT_FORMAT_RANGES = {
    int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
    uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
  };
  highSurrogate = /[\uD800-\uDBFF]/;
  breaker = {
    configurable: true,
    get() {
      broke = true;
      return;
    }
  };
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/core.js
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition;
      }
      try {
        return new Definition;
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition;
}
// @__NO_SIDE_EFFECTS__
function $constructor(name, initializer, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = new Set;
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && new WeakSet;
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = undefined;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    if (initialized) {
      const own = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto = _.prototype;
    for (const k in proto) {
      if (!Object.prototype.hasOwnProperty.call(proto, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = undefined;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
var _a, _zodDesc, _E, $ZodAsyncError, $ZodEncodeError, globalConfig;
var init_core = __esm(() => {
  init_util();
  _zodDesc = { value: undefined, enumerable: false };
  _E = "captureStackTrace" in Error ? Error : null;
  $ZodAsyncError = class $ZodAsyncError extends Error {
    constructor() {
      super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
    }
  };
  $ZodEncodeError = class $ZodEncodeError extends Error {
    constructor(name) {
      super(`Encountered unidirectional transform during encode: ${name}`);
      this.name = "ZodEncodeError";
    }
  };
  (_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
  globalConfig = globalThis.__zod_globalConfig;
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node = curr[el];
            if (terminal) {
              node._errors.push(mapper(issue));
            }
            curr = node;
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}
var _messageDesc, _issuesDesc, _installedToString, initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = undefined;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
}, $ZodError, $ZodRealError;
var init_errors = __esm(() => {
  init_core();
  init_util();
  _messageDesc = {
    get: _getMessage,
    set: _setMessage,
    enumerable: true,
    configurable: true
  };
  _issuesDesc = { value: undefined, enumerable: false };
  _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
  $ZodError = $constructor("$ZodError", initializer);
  $ZodRealError = $constructor("$ZodError", initializer, undefined, {
    Parent: Error
  });
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
function failure(Err, issues, ctx) {
  let error;
  return {
    success: false,
    get error() {
      if (!error) {
        error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = undefined;
        ctx = undefined;
      }
      return error;
    },
    set error(e) {
      error = e;
      issues = undefined;
      ctx = undefined;
    }
  };
}
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length === 0;
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError;
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
}, _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
}, _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
}, _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
}, COMPILE_INVALID, COMPILE_FALLBACK, validate = (schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== undefined) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === undefined)
      return false;
  }
  return validateFallback(schema, value, _ctx);
}, validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
}, _encode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
}, _decode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
}, _encodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
}, _decodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
}, _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
}, _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
}, _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
}, _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
var init_parse = __esm(() => {
  init_core();
  init_util();
  COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
  COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/regexes.js
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
function emoji() {
  return new RegExp(_emoji, "u");
}
function anchor(source) {
  return new RegExp(`^${source}$`);
}
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var cuid, cuid2, ulid, xid, ksuid, nanoid, duration, guid, uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
}, email, _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`, ipv4, ipv6, cidrv4, cidrv6, base64, base64url, httpProtocol, e164, dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`, date, anyString, integer, number, boolean, lowercase, uppercase;
var init_regexes = __esm(() => {
  cuid = /^[cC][0-9a-z]{6,}$/;
  cuid2 = /^[0-9a-z]+$/;
  ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
  xid = /^[0-9a-vA-V]{20}$/;
  ksuid = /^[A-Za-z0-9]{27}$/;
  nanoid = /^[a-zA-Z0-9_-]{21}$/;
  duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
  guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
  email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
  ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
  ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
  cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
  cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
  base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
  base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
  httpProtocol = /^https?$/;
  e164 = /^\+[1-9]\d{6,14}$/;
  date = /* @__PURE__ */ anchor(dateSource);
  anyString = /^[\s\S]{0,}$/;
  integer = /^-?\d+$/;
  number = /^-?\d+(?:\.\d+)?$/;
  boolean = /^(?:true|false)$/i;
  lowercase = /^[^A-Z]*$/;
  uppercase = /^[^a-z]*$/;
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/checks.js
var $ZodCheck, _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== undefined;
}, numericOriginMap, $ZodCheckLessThan, $ZodCheckGreaterThan, $ZodCheckMultipleOf, $ZodCheckNumberFormat, $ZodCheckMaxLength, $ZodCheckMinLength, $ZodCheckLengthEquals, $ZodCheckStringFormat, $ZodCheckRegex, $ZodCheckLowerCase, $ZodCheckUpperCase, $ZodCheckIncludes, $ZodCheckStartsWith, $ZodCheckEndsWith, $ZodCheckOverwrite;
var init_checks = __esm(() => {
  init_core();
  init_regexes();
  init_util();
  $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
    var _a;
    inst._zod ?? (inst._zod = {});
    inst._zod.def = def;
    (_a = inst._zod).onattach ?? (_a.onattach = []);
  });
  numericOriginMap = {
    number: "number",
    bigint: "bigint",
    object: "date"
  };
  $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
    $ZodCheck.init(inst, def);
    const origin = numericOriginMap[typeof def.value];
    inst._zod.check = (payload) => {
      if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
        return;
      }
      payload.issues.push({
        origin: numericOriginMap[typeof payload.value] ?? origin,
        code: "too_big",
        maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
        input: payload.value,
        inclusive: def.inclusive,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
    $ZodCheck.init(inst, def);
    const origin = numericOriginMap[typeof def.value];
    inst._zod.check = (payload) => {
      if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
        return;
      }
      payload.issues.push({
        origin: numericOriginMap[typeof payload.value] ?? origin,
        code: "too_small",
        minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
        input: payload.value,
        inclusive: def.inclusive,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
    $ZodCheck.init(inst, def);
    inst._zod.check = (payload) => {
      if (typeof payload.value !== typeof def.value)
        throw new Error("Cannot mix number and bigint in multiple_of check.");
      const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
      if (isMultiple)
        return;
      payload.issues.push({
        origin: typeof payload.value,
        code: "not_multiple_of",
        divisor: def.value,
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
    $ZodCheck.init(inst, def);
    def.format = def.format || "float64";
    const isInt = def.format?.includes("int");
    const origin = isInt ? "int" : "number";
    const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
    inst._zod.check = (payload) => {
      const input = payload.value;
      if (isInt) {
        if (!Number.isInteger(input)) {
          payload.issues.push({
            expected: origin,
            format: def.format,
            code: "invalid_type",
            continue: false,
            input,
            inst
          });
          return;
        }
        if (!Number.isSafeInteger(input)) {
          if (input > 0) {
            payload.issues.push({
              input,
              code: "too_big",
              maximum: Number.MAX_SAFE_INTEGER,
              note: "Integers must be within the safe integer range.",
              inst,
              origin,
              inclusive: true,
              continue: !def.abort
            });
          } else {
            payload.issues.push({
              input,
              code: "too_small",
              minimum: Number.MIN_SAFE_INTEGER,
              note: "Integers must be within the safe integer range.",
              inst,
              origin,
              inclusive: true,
              continue: !def.abort
            });
          }
          return;
        }
      }
      if (input < minimum) {
        payload.issues.push({
          origin: "number",
          input,
          code: "too_small",
          minimum,
          inclusive: true,
          inst,
          continue: !def.abort
        });
      }
      if (input > maximum) {
        payload.issues.push({
          origin: "number",
          input,
          code: "too_big",
          maximum,
          inclusive: true,
          inst,
          continue: !def.abort
        });
      }
    };
  });
  $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
    inst._zod.check = (payload) => {
      const input = payload.value;
      const units = input.length;
      const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
      if (length <= def.maximum)
        return;
      const origin = getLengthableOrigin(input);
      payload.issues.push({
        origin,
        code: "too_big",
        maximum: def.maximum,
        inclusive: true,
        input,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
    inst._zod.check = (payload) => {
      const input = payload.value;
      const units = input.length;
      const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
      if (length >= def.minimum)
        return;
      const origin = getLengthableOrigin(input);
      payload.issues.push({
        origin,
        code: "too_small",
        minimum: def.minimum,
        inclusive: true,
        input,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
    var _a;
    $ZodCheck.init(inst, def);
    (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
    inst._zod.check = (payload) => {
      const input = payload.value;
      const units = input.length;
      const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
      if (length === def.length)
        return;
      const origin = getLengthableOrigin(input);
      const tooBig = length > def.length;
      payload.issues.push({
        origin,
        ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
        inclusive: true,
        exact: true,
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
    var _a, _b;
    $ZodCheck.init(inst, def);
    if (def.pattern)
      (_a = inst._zod).check ?? (_a.check = (payload) => {
        def.pattern.lastIndex = 0;
        if (def.pattern.test(payload.value))
          return;
        payload.issues.push({
          origin: "string",
          code: "invalid_format",
          format: def.format,
          input: payload.value,
          ...def.pattern ? { pattern: def.pattern.toString() } : {},
          inst,
          continue: !def.abort
        });
      });
    else
      (_b = inst._zod).check ?? (_b.check = () => {});
  });
  $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
    $ZodCheckStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: "regex",
        input: payload.value,
        pattern: def.pattern.toString(),
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
    def.pattern ?? (def.pattern = lowercase);
    $ZodCheckStringFormat.init(inst, def);
  });
  $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
    def.pattern ?? (def.pattern = uppercase);
    $ZodCheckStringFormat.init(inst, def);
  });
  $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
    $ZodCheck.init(inst, def);
    const escapedRegex = escapeRegex(def.includes);
    const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
    def.pattern = pattern;
    inst._zod.check = (payload) => {
      if (payload.value.includes(def.includes, def.position))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: "includes",
        includes: def.includes,
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
    $ZodCheck.init(inst, def);
    const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
    def.pattern ?? (def.pattern = pattern);
    inst._zod.check = (payload) => {
      if (payload.value.startsWith(def.prefix))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: "starts_with",
        prefix: def.prefix,
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
    $ZodCheck.init(inst, def);
    const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
    def.pattern ?? (def.pattern = pattern);
    inst._zod.check = (payload) => {
      if (payload.value.endsWith(def.suffix))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: "ends_with",
        suffix: def.suffix,
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
    $ZodCheck.init(inst, def);
    inst._zod.check = (payload) => {
      payload.value = def.tx(payload.value);
    };
  });
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join(`
`)}
};`);
    return factory(...Object.values(this.closed));
  }
}

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/versions.js
var version;
var init_versions = __esm(() => {
  version = {
    major: 4,
    minor: 6,
    patch: 7
  };
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/schemas.js
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {}
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse(payload, ctx);
  };
}
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== undefined && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === undefined) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
function discriminatorMap(def) {
  const map = new Map;
  for (const option of def.options) {
    const values = option._zod.propValues?.[def.discriminator];
    if (!values || values.size === 0)
      throw new Error(`Invalid discriminated union option at index "${def.options.indexOf(option)}"`);
    for (const value of values) {
      if (map.has(value)) {
        if (value !== undefined)
          throw new Error(`Duplicate discriminator value "${String(value)}"`);
        map.set(value, null);
      } else {
        map.set(value, option);
      }
    }
  }
  return map;
}
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  const keyIssues = new Map;
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? undefined : result.value;
  return payload;
}
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
var $ZodType, toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value }, $ZodString, $ZodStringFormat, $ZodGUID, $ZodUUID, $ZodEmail, URL_BAD_FORMAT = 1, URL_UNPARSEABLE = 2, asciiTabOrNewline, $ZodURL, $ZodEmoji, $ZodNanoID, $ZodCUID, $ZodCUID2, $ZodULID, $ZodXID, $ZodKSUID, $ZodISODateTime, $ZodISODate, $ZodISOTime, $ZodISODuration, $ZodIPv4, ipv6Alphabet, $ZodIPv6, $ZodCIDRv4, $ZodCIDRv6, base64Charset, $ZodBase64, base64urlCharset, $ZodBase64URL, $ZodE164, $ZodJWT, $ZodNumber, $ZodNumberFormat, $ZodBoolean, $ZodUnknown, $ZodNever, arraySize = (input) => Array.isArray(input) ? input.length : -1, $ZodArray, NO_SYMBOL_KEYS, $ZodObject, $ZodObjectJIT, $ZodUnion, $ZodDiscriminatedUnion, $ZodIntersection, $ZodRecord, $ZodEnum, $ZodLiteral, $ZodTransform, $ZodOptional, $ZodExactOptional, $ZodNullable, $ZodDefault, $ZodPrefault, $ZodNonOptional, $ZodCatch, $ZodPipe, $ZodPreprocess, $ZodReadonly, $ZodCustom;
var init_schemas = __esm(() => {
  init_checks();
  init_core();
  init_regexes();
  init_util();
  init_versions();
  init_util();
  $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
    var _a;
    inst ?? (inst = {});
    inst._zod.def = def;
    inst._zod.bag = inst._zod.bag || {};
    inst._zod.version = version;
    const defChecks = inst._zod.def.checks;
    const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
    for (const ch of checks) {
      for (const fn of ch._zod.onattach) {
        fn(inst);
      }
    }
    if (checks.length === 0) {
      (_a = inst._zod).deferred ?? (_a.deferred = []);
      inst._zod.deferred?.push(() => {
        inst._zod.run = inst._zod.parse;
      });
    } else {
      const runChecks = (payload, checks, ctx) => {
        if (payload.memo)
          return payload;
        let isAborted = aborted(payload);
        let asyncResult;
        for (const ch of checks) {
          if (ch._zod.def.when) {
            if (explicitlyAborted(payload))
              continue;
            const shouldRun = ch._zod.def.when(payload);
            if (!shouldRun)
              continue;
          } else if (isAborted) {
            continue;
          }
          const currLen = payload.issues.length;
          const _ = ch._zod.check(payload);
          if (_ instanceof Promise && ctx?.async === false) {
            throw new $ZodAsyncError;
          }
          if (asyncResult || _ instanceof Promise) {
            asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
              await _;
              const nextLen = payload.issues.length;
              if (nextLen === currLen)
                return;
              attachSchema(payload.issues, currLen, inst);
              if (!isAborted)
                isAborted = aborted(payload, currLen);
            });
          } else {
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              continue;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          }
        }
        if (asyncResult) {
          return asyncResult.then(() => {
            return payload;
          });
        }
        return payload;
      };
      const handleCanaryResult = (canary, payload, ctx) => {
        if (aborted(canary)) {
          canary.aborted = true;
          return canary;
        }
        const checkResult = runChecks(payload, checks, ctx);
        if (checkResult instanceof Promise) {
          if (ctx.async === false)
            throw new $ZodAsyncError;
          return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
        }
        return inst._zod.parse(checkResult, ctx);
      };
      inst._zod.run = (payload, ctx) => {
        if (ctx.skipChecks) {
          return inst._zod.parse(payload, ctx);
        }
        if (ctx.direction === "backward") {
          const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
          if (canary instanceof Promise) {
            return canary.then((canary) => {
              return handleCanaryResult(canary, payload, ctx);
            });
          }
          return handleCanaryResult(canary, payload, ctx);
        }
        const result = inst._zod.parse(payload, ctx);
        if (result instanceof Promise) {
          if (ctx.async === false)
            throw new $ZodAsyncError;
          return result.then((result) => runChecks(result, checks, ctx));
        }
        return runChecks(result, checks, ctx);
      };
    }
  }, {
    get "~standard"() {
      return hide(this, "~standard", standardProps(this));
    },
    set "~standard"(value) {
      own(this, "~standard", value);
    }
  });
  $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = def.pattern ?? anyString;
    inst._zod.parse = (payload, _) => {
      if (def.coerce)
        try {
          payload.value = String(payload.value);
        } catch (_) {}
      if (typeof payload.value === "string")
        return payload;
      payload.issues.push({
        expected: "string",
        code: "invalid_type",
        input: payload.value,
        inst
      });
      return payload;
    };
  });
  $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
    $ZodCheckStringFormat.init(inst, def);
    $ZodString.init(inst, def);
  });
  $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
    def.pattern ?? (def.pattern = guid);
    $ZodStringFormat.init(inst, def);
  });
  $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
    if (def.version) {
      const versionMap = {
        v1: 1,
        v2: 2,
        v3: 3,
        v4: 4,
        v5: 5,
        v6: 6,
        v7: 7,
        v8: 8
      };
      const v = versionMap[def.version];
      if (v === undefined)
        throw new Error(`Invalid UUID version: "${def.version}"`);
      def.pattern ?? (def.pattern = uuid(v));
    } else
      def.pattern ?? (def.pattern = uuid());
    $ZodStringFormat.init(inst, def);
  });
  $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
    def.pattern ?? (def.pattern = email);
    $ZodStringFormat.init(inst, def);
  });
  asciiTabOrNewline = /[\t\n\r]/g;
  $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      try {
        const trimmed = payload.value.trim();
        const url = validateURL(trimmed, def);
        if (url === URL_BAD_FORMAT) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid URL format",
            input: payload.value,
            inst,
            continue: !def.abort
          });
          return;
        }
        if (url === URL_UNPARSEABLE) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            input: payload.value,
            inst,
            continue: !def.abort
          });
          return;
        }
        if (url === true) {
          payload.value = stripTabAndNewline(trimmed);
          return;
        }
        if (def.hostname && !urlHostnameOk(url, def.hostname)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid hostname",
            pattern: def.hostname.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
        if (def.protocol && !urlProtocolOk(url, def.protocol)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid protocol",
            pattern: def.protocol.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
        payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
        return;
      } catch (_) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
    };
  });
  $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
    def.pattern ?? (def.pattern = emoji());
    $ZodStringFormat.init(inst, def);
  });
  $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
    if (def.length !== undefined && (!Number.isInteger(def.length) || def.length < 1))
      throw new Error(`Invalid nanoid length: ${def.length}`);
    def.pattern ?? (def.pattern = def.length === undefined ? nanoid : nanoidOfLength(def.length));
    $ZodStringFormat.init(inst, def);
  });
  $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
    def.pattern ?? (def.pattern = cuid);
    $ZodStringFormat.init(inst, def);
  });
  $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
    def.pattern ?? (def.pattern = cuid2);
    $ZodStringFormat.init(inst, def);
  });
  $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
    def.pattern ?? (def.pattern = ulid);
    $ZodStringFormat.init(inst, def);
  });
  $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
    def.pattern ?? (def.pattern = xid);
    $ZodStringFormat.init(inst, def);
  });
  $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
    def.pattern ?? (def.pattern = ksuid);
    $ZodStringFormat.init(inst, def);
  });
  $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
    def.pattern ?? (def.pattern = datetime(def));
    $ZodStringFormat.init(inst, def);
  });
  $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
    def.pattern ?? (def.pattern = date);
    $ZodStringFormat.init(inst, def);
  });
  $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
    def.pattern ?? (def.pattern = time(def));
    $ZodStringFormat.init(inst, def);
  });
  $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
    def.pattern ?? (def.pattern = duration);
    $ZodStringFormat.init(inst, def);
  });
  $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
    def.pattern ?? (def.pattern = ipv4);
    $ZodStringFormat.init(inst, def);
  });
  ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
  $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
    def.pattern ?? (def.pattern = ipv6);
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      if (!isValidIPv6(payload.value)) {
        payload.issues.push({
          code: "invalid_format",
          format: "ipv6",
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
    };
  });
  $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
    def.pattern ?? (def.pattern = cidrv4);
    $ZodStringFormat.init(inst, def);
  });
  $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
    def.pattern ?? (def.pattern = cidrv6);
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      if (!isValidCIDRv6(payload.value)) {
        payload.issues.push({
          code: "invalid_format",
          format: "cidrv6",
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
    };
  });
  base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
  $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
    def.pattern ?? (def.pattern = base64Charset);
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      if (isValidBase64(payload.value))
        return;
      payload.issues.push({
        code: "invalid_format",
        format: "base64",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  base64urlCharset = /^[A-Za-z0-9_-]*$/;
  $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
    def.pattern ?? (def.pattern = base64urlCharset);
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      if (isValidBase64URL(payload.value))
        return;
      payload.issues.push({
        code: "invalid_format",
        format: "base64url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
    def.pattern ?? (def.pattern = e164);
    $ZodStringFormat.init(inst, def);
  });
  $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    inst._zod.check = (payload) => {
      if (isValidJWT(payload.value, def.alg))
        return;
      payload.issues.push({
        code: "invalid_format",
        format: "jwt",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    };
  });
  $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = number;
    inst._zod.parse = (payload, _ctx) => {
      if (def.coerce)
        try {
          payload.value = Number(payload.value);
        } catch (_) {}
      const input = payload.value;
      if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
        return payload;
      }
      const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : undefined : undefined;
      payload.issues.push({
        expected: "number",
        code: "invalid_type",
        input,
        inst,
        ...received ? { received } : {}
      });
      return payload;
    };
  });
  $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
    $ZodCheckNumberFormat.init(inst, def);
    $ZodNumber.init(inst, def);
  });
  $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.pattern = boolean;
    inst._zod.parse = (payload, _ctx) => {
      if (def.coerce)
        try {
          payload.value = Boolean(payload.value);
        } catch (_) {}
      const input = payload.value;
      if (typeof input === "boolean")
        return payload;
      payload.issues.push({
        expected: "boolean",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    };
  });
  $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload) => payload;
  });
  $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, _ctx) => {
      payload.issues.push({
        expected: "never",
        code: "invalid_type",
        input: payload.value,
        inst
      });
      return payload;
    };
  });
  $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
    $ZodType.init(inst, def);
    const memo = globalConfig.memoizer;
    memo?.attach(inst);
    inst._zod.parse = (payload, ctx) => {
      const input = payload.value;
      if (!Array.isArray(input)) {
        payload.issues.push({
          expected: "array",
          code: "invalid_type",
          input,
          inst
        });
        return payload;
      }
      payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
      const proms = [];
      const abortEarly = ctx?.abortEarly;
      for (let i = 0;i < input.length; i++) {
        const item = input[i];
        const result = def.element._zod.run({
          value: item,
          issues: []
        }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => handleArrayResult(result, payload, i)));
        } else {
          handleArrayResult(result, payload, i);
          if (abortEarly && result.issues.length !== 0 && aborted(result))
            break;
        }
      }
      if (proms.length) {
        return Promise.all(proms).then(() => payload);
      }
      return payload;
    };
    capSize(inst, arraySize);
  });
  NO_SYMBOL_KEYS = [];
  $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
    $ZodType.init(inst, def);
    const desc = Object.getOwnPropertyDescriptor(def, "shape");
    const sh = desc?.get ? desc.get.raw : def.shape ?? {};
    if (sh) {
      const get = () => {
        const newSh = { ...sh };
        Object.defineProperty(def, "shape", { value: newSh });
        get.raw = newSh;
        return newSh;
      };
      get.raw = sh;
      Object.defineProperty(def, "shape", { get });
    }
    const _normalized = cached(() => normalizeDef(def));
    defineLazyInternal(inst, "propValues", (zod) => {
      const shape = zod.def.shape;
      const propValues = {};
      for (const key in shape) {
        const field = shape[key]._zod;
        if (field.values) {
          if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
            assignProp(propValues, key, new Set);
          }
          for (const v of field.values)
            propValues[key].add(v);
          if (field.optin !== undefined)
            propValues[key].add(undefined);
        }
      }
      return propValues;
    });
    const isObject2 = isObject;
    const catchall = def.catchall;
    let value;
    const memo = globalConfig.memoizer;
    memo?.attach(inst);
    inst._zod.parse = (payload, ctx) => {
      value ?? (value = _normalized.value);
      const input = payload.value;
      if (!isObject2(input)) {
        payload.issues.push({
          expected: "object",
          code: "invalid_type",
          input,
          inst
        });
        return payload;
      }
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      const proms = [];
      const shape = value.shape;
      const abortEarly = ctx?.abortEarly;
      let seen = payload.issues.length;
      for (const key of value.allKeys) {
        if (abortEarly && payload.issues.length !== seen) {
          if (aborted(payload, seen))
            break;
          seen = payload.issues.length;
        }
        if (key === "__proto__")
          continue;
        const el = shape[key];
        const optin = el._zod.optin;
        const optout = el._zod.optout;
        const r = el._zod.run({ value: input[key], issues: [] }, ctx);
        if (r instanceof Promise) {
          proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
        } else {
          handlePropertyResult(r, payload, key, input, optin, optout);
        }
      }
      if (!catchall) {
        return proms.length ? Promise.all(proms).then(() => payload) : payload;
      }
      return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
    };
  });
  $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
    $ZodObject.init(inst, def);
    const superParse = inst._zod.parse;
    const _normalized = cached(() => normalizeDef(def));
    const memo = globalConfig.memoizer;
    const generateFastpass = (shape) => {
      const normalized = _normalized.value;
      const syms = normalized.symbolKeys;
      const doc = new Doc(["payload", "ctx"], { shape, inst, memo, syms });
      const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
      const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
      doc.write(`const input = payload.value;`);
      const ids = Object.create(null);
      let counter = 0;
      for (const key of normalized.allKeys) {
        ids[key] = `key_${counter++}`;
      }
      doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
      for (const key of normalized.allKeys) {
        if (key === "__proto__")
          continue;
        const id = ids[key];
        const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
        const isPresent = `${k} in input`;
        const schema = shape[key];
        const optin = schema?._zod?.optin;
        const isOptionalIn = optin !== undefined;
        const isOptionalOut = schema?._zod?.optout === "optional";
        doc.write(`const ${id} = ${parseStr(k)};`);
        if (isOptionalIn && isOptionalOut) {
          const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
          doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
        } else if (!isOptionalIn) {
          doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
        } else {
          doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
          if (optin === "defaulted") {
            doc.write(`newResult[${k}] = ${id}.value;`);
          } else {
            doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
          }
        }
      }
      doc.write(`payload.value = newResult;`);
      doc.write(`return payload;`);
      return doc.compile();
    };
    let fastpass;
    const isObject2 = isObject;
    const jit = !globalConfig.jitless;
    const allowsEval2 = allowsEval;
    const fastEnabled = jit && allowsEval2.value;
    const catchall = def.catchall;
    let value;
    inst._zod.parse = (payload, ctx) => {
      value ?? (value = _normalized.value);
      const input = payload.value;
      if (!isObject2(input)) {
        payload.issues.push({
          expected: "object",
          code: "invalid_type",
          input,
          inst
        });
        return payload;
      }
      if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
        if (!fastpass)
          fastpass = generateFastpass(def.shape);
        payload = fastpass(payload, ctx);
        if (!catchall)
          return payload;
        return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
      }
      return superParse(payload, ctx);
    };
  });
  $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== undefined) ? "optional" : undefined);
    defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
    defineLazyInternal(inst, "values", (zod) => {
      if (zod.def.options.every((o) => o._zod.values)) {
        return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
      }
      return;
    });
    defineLazyInternal(inst, "pattern", (zod) => {
      if (zod.def.options.every((o) => o._zod.pattern)) {
        const patterns = zod.def.options.map((o) => o._zod.pattern);
        return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
      }
      return;
    });
    const first = def.options.length === 1 ? def.options[0]._zod.run : null;
    inst._zod.parse = (payload, ctx) => {
      if (first) {
        return first(payload, ctx);
      }
      let async = false;
      const results = [];
      for (const option of def.options) {
        const result = option._zod.run({
          value: payload.value,
          issues: []
        }, ctx);
        if (result instanceof Promise) {
          results.push(result);
          async = true;
        } else {
          if (result.issues.length === 0)
            return result;
          results.push(result);
        }
      }
      if (!async)
        return handleUnionResults(results, payload, inst, ctx);
      return Promise.all(results).then((results) => {
        return handleUnionResults(results, payload, inst, ctx);
      });
    };
  });
  $ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("$ZodDiscriminatedUnion", (inst, def) => {
    def.inclusive = false;
    $ZodUnion.init(inst, def);
    const _super = inst._zod.parse;
    defineLazyInternal(inst, "propValues", (zod) => {
      const propValues = {};
      let undefinedCount = 0;
      for (const option of zod.def.options) {
        const pv = option._zod.propValues;
        if (!pv || Object.keys(pv).length === 0)
          throw new Error(`Invalid discriminated union option at index "${zod.def.options.indexOf(option)}"`);
        if (pv[zod.def.discriminator]?.has(undefined))
          undefinedCount++;
        for (const [k, v] of Object.entries(pv)) {
          if (!Object.prototype.hasOwnProperty.call(propValues, k)) {
            assignProp(propValues, k, new Set);
          }
          for (const val of v) {
            propValues[k].add(val);
          }
        }
      }
      if (!zod.def.unionFallback && undefinedCount > 1)
        propValues[zod.def.discriminator]?.delete(undefined);
      return propValues;
    });
    def.options.forEach((option, i) => {
      const propShape = rawShape(option._zod.def);
      if (propShape && !Object.prototype.hasOwnProperty.call(propShape, def.discriminator)) {
        throw new Error(`Invalid discriminated union option at index "${i}"`);
      }
    });
    const disc = cached(() => discriminatorMap(def));
    inst._zod.parse = (payload, ctx) => {
      const input = payload.value;
      if (!isObject(input)) {
        payload.issues.push({
          code: "invalid_type",
          expected: "object",
          input,
          inst
        });
        return payload;
      }
      const value = input?.[def.discriminator];
      const opt = disc.value.get(value);
      if (opt && (value !== undefined || ctx.direction !== "backward")) {
        return opt._zod.run(payload, ctx);
      }
      if (def.unionFallback || ctx.direction === "backward") {
        return _super(payload, ctx);
      }
      payload.issues.push({
        code: "invalid_union",
        errors: [],
        note: "No matching discriminator",
        discriminator: def.discriminator,
        options: Array.from(disc.value.keys()).filter((value) => disc.value.get(value) !== null),
        input,
        path: [def.discriminator],
        inst
      });
      return payload;
    };
  });
  $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, ctx) => {
      const input = payload.value;
      const left = def.left._zod.run({ value: input, issues: [] }, ctx);
      const right = def.right._zod.run({ value: input, issues: [] }, ctx);
      const async = left instanceof Promise || right instanceof Promise;
      if (async) {
        return Promise.all([left, right]).then(([left, right]) => {
          return handleIntersectionResults(payload, left, right);
        });
      }
      return handleIntersectionResults(payload, left, right);
    };
  });
  $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
    $ZodType.init(inst, def);
    const memo = globalConfig.memoizer;
    memo?.attach(inst);
    inst._zod.parse = (payload, ctx) => {
      const input = payload.value;
      if (!isPlainObject(input)) {
        payload.issues.push({
          expected: "record",
          code: "invalid_type",
          input,
          inst
        });
        return payload;
      }
      const proms = [];
      const values = def.keyType._zod.values;
      if (values && !def.partial) {
        payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
        const recordKeys = new Set;
        for (const key of values) {
          if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
            recordKeys.add(typeof key === "number" ? key.toString() : key);
            if (key === "__proto__")
              continue;
            const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
            if (keyResult instanceof Promise) {
              throw new Error("Async schemas not supported in object keys currently");
            }
            if (keyResult.issues.length) {
              payload.issues.push({
                code: "invalid_key",
                origin: "record",
                issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                input: key,
                path: [key],
                inst
              });
              continue;
            }
            const outKey = keyResult.value;
            if (outKey === "__proto__")
              continue;
            const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
            if (result instanceof Promise) {
              proms.push(result.then((result) => {
                if (result.issues.length) {
                  payload.issues.push(...prefixIssues(key, result.issues));
                }
                payload.value[outKey] = result.value;
              }));
            } else {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }
          }
        }
        let unrecognized;
        for (const key in input) {
          if (!recordKeys.has(key)) {
            if (def.mode === "loose") {
              if (key === "__proto__")
                continue;
              payload.value[key] = input[key];
            } else {
              unrecognized = unrecognized ?? [];
              unrecognized.push(key);
            }
          }
        }
        if (unrecognized && unrecognized.length > 0) {
          payload.issues.push({
            code: "unrecognized_keys",
            input,
            inst,
            keys: unrecognized,
            continue: true
          });
        }
      } else {
        payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
        let unrecognized;
        for (const key of Reflect.ownKeys(input)) {
          if (key === "__proto__")
            continue;
          if (!Object.prototype.propertyIsEnumerable.call(input, key))
            continue;
          let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
          if (checkNumericKey) {
            const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
            if (retryResult instanceof Promise) {
              throw new Error("Async schemas not supported in object keys currently");
            }
            if (retryResult.issues.length === 0) {
              keyResult = retryResult;
            }
          }
          if (keyResult.issues.length) {
            if (def.mode === "loose") {
              payload.value[key] = input[key];
            } else if (values) {
              unrecognized = unrecognized ?? [];
              unrecognized.push(key);
            } else {
              payload.issues.push({
                code: "invalid_key",
                origin: "record",
                issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
                input: key,
                path: [key],
                inst
              });
            }
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
        if (unrecognized && unrecognized.length > 0) {
          payload.issues.push({
            code: "unrecognized_keys",
            input,
            inst,
            keys: unrecognized,
            continue: true
          });
        }
      }
      if (proms.length) {
        return Promise.all(proms).then(() => payload);
      }
      return payload;
    };
  });
  $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
    $ZodType.init(inst, def);
    const values = getEnumValues(def.entries);
    const valuesSet = new Set(values);
    inst._zod.values = valuesSet;
    defineLazyInternal(inst, "pattern", (zod) => {
      const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
      return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
    });
    inst._zod.parse = (payload, _ctx) => {
      const input = payload.value;
      if (valuesSet.has(input)) {
        return payload;
      }
      payload.issues.push({
        code: "invalid_value",
        values,
        input,
        inst
      });
      return payload;
    };
  });
  $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
    $ZodType.init(inst, def);
    const values = new Set(def.values);
    inst._zod.values = values;
    defineLazyInternal(inst, "pattern", (zod) => {
      const vals = zod.def.values;
      return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
    });
    inst._zod.parse = (payload, _ctx) => {
      const input = payload.value;
      if (values.has(input)) {
        return payload;
      }
      payload.issues.push({
        code: "invalid_value",
        values: def.values,
        input,
        inst
      });
      return payload;
    };
  });
  $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "optional";
    globalConfig.memoizer?.guard(inst);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        throw new $ZodEncodeError(inst.constructor.name);
      }
      const _out = def.transform(payload.value, payload);
      if (ctx.async) {
        const output = _out instanceof Promise ? _out : Promise.resolve(_out);
        return output.then((output) => {
          payload.value = output;
          return payload;
        });
      }
      if (_out instanceof Promise) {
        throw new $ZodAsyncError;
      }
      payload.value = _out;
      return payload;
    };
  });
  $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
    inst._zod.optout = "optional";
    defineLazyInternal(inst, "values", (zod) => {
      const values = zod.def.innerType._zod.values;
      return values ? new Set([...values, undefined]) : undefined;
    });
    defineLazyInternal(inst, "pattern", (zod) => {
      const pattern = zod.def.innerType._zod.pattern;
      return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
      if (payload.value === undefined) {
        if (def.innerType._zod.optin !== "defaulted")
          return payload;
        const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
        if (result instanceof Promise)
          return result.then((result) => handleOptionalResult(payload, result));
        return handleOptionalResult(payload, result);
      }
      return def.innerType._zod.run(payload, ctx);
    };
  });
  $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
    $ZodOptional.init(inst, def);
    defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
    defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
    inst._zod.parse = (payload, ctx) => {
      return def.innerType._zod.run(payload, ctx);
    };
  });
  $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
    defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
    defineLazyInternal(inst, "pattern", (zod) => {
      const pattern = zod.def.innerType._zod.pattern;
      return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
    });
    defineLazyInternal(inst, "values", (zod) => {
      return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
      if (payload.value === null)
        return payload;
      return def.innerType._zod.run(payload, ctx);
    };
  });
  $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "defaulted";
    defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        return def.innerType._zod.run(payload, ctx);
      }
      if (payload.value === undefined) {
        payload.value = def.defaultValue;
        return payload;
      }
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise) {
        return result.then((result) => handleDefaultResult(result, def));
      }
      return handleDefaultResult(result, def);
    };
  });
  $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
    $ZodType.init(inst, def);
    inst._zod.optin = "defaulted";
    defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        return def.innerType._zod.run(payload, ctx);
      }
      if (payload.value === undefined) {
        payload.value = def.defaultValue;
      }
      return def.innerType._zod.run(payload, ctx);
    };
  });
  $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "values", (zod) => {
      const v = zod.def.innerType._zod.values;
      return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
    });
    inst._zod.parse = (payload, ctx) => {
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise) {
        return result.then((result) => handleNonOptionalResult(result, inst));
      }
      return handleNonOptionalResult(result, inst);
    };
  });
  $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
    defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
    defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        return def.innerType._zod.run(payload, ctx);
      }
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise) {
        return result.then((result) => handleCatchResult(payload, result, def, ctx));
      }
      return handleCatchResult(payload, result, def, ctx);
    };
  });
  $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
    defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
    defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
    defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        const right = def.out._zod.run(payload, ctx);
        if (right instanceof Promise) {
          return right.then((right) => handlePipeResult(right, def.in, ctx));
        }
        return handlePipeResult(right, def.in, ctx);
      }
      const left = def.in._zod.run(payload, ctx);
      if (left instanceof Promise) {
        return left.then((left) => handlePipeResult(left, def.out, ctx));
      }
      return handlePipeResult(left, def.out, ctx);
    };
  });
  $ZodPreprocess = /* @__PURE__ */ $constructor("$ZodPreprocess", (inst, def) => {
    $ZodPipe.init(inst, def);
  });
  $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
    $ZodType.init(inst, def);
    defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
    defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
    defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
    defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
    inst._zod.parse = (payload, ctx) => {
      if (ctx.direction === "backward") {
        return def.innerType._zod.run(payload, ctx);
      }
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise) {
        return result.then(handleReadonlyResult);
      }
      return handleReadonlyResult(result);
    };
  });
  $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
    $ZodCheck.init(inst, def);
    $ZodType.init(inst, def);
    inst._zod.parse = (payload, _) => {
      return payload;
    };
    inst._zod.check = (payload) => {
      const input = payload.value;
      const r = def.fn(input);
      if (r instanceof Promise) {
        return r.then((r) => handleRefineResult(r, payload, input, inst));
      }
      handleRefineResult(r, payload, input, inst);
      return;
    };
  });
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
function isRecursive(inst, stack, resolve) {
  const cached = recursive.get(inst);
  if (cached !== undefined)
    return cached ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : undefined);
      merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = new WeakMap;
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== undefined && isRef(value) && backEdges.has(value);
}
var $ZodCyclicError, STATE = "~memo", NO_ISSUES, recursive, NONE = 0, ASSUMED = 1, PROVEN = 2, handoff, open2, memo;
var init_memoizer = __esm(() => {
  init_util();
  $ZodCyclicError = class $ZodCyclicError extends Error {
    constructor() {
      super(`Cannot parse a reference cycle that closes through a transform`);
      this.name = "ZodCyclicError";
    }
  };
  NO_ISSUES = [];
  recursive = /* @__PURE__ */ new WeakMap;
  open2 = [];
  memo = {
    alloc(_inst, payload, empty) {
      const bucket = handoff;
      if (!bucket)
        return empty;
      handoff = undefined;
      const entry = { value: empty, issues: null };
      bucket.set(payload.value, entry);
      open2.push(entry);
      return empty;
    },
    guard(inst) {
      var _a;
      (_a = inst._zod).deferred ?? (_a.deferred = []);
      inst._zod.deferred.push(() => {
        const base = inst._zod.parse;
        const wrapped = (payload, ctx) => {
          if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
            throw new $ZodCyclicError;
          return base(payload, ctx);
        };
        inst._zod.parse = wrapped;
        if (inst._zod.run === base)
          inst._zod.run = wrapped;
      });
    },
    attach(inst) {
      var _a;
      let isRecursiveInst;
      let rechecked = false;
      let lastCtx;
      let lastBucket;
      (_a = inst._zod).deferred ?? (_a.deferred = []);
      inst._zod.deferred.push(() => {
        const base = inst._zod.parse;
        const wrapped = (payload, ctx) => {
          if (isRecursiveInst === undefined) {
            const walked = isRecursive(inst, new Set, false);
            if (walked === NONE) {
              inst._zod.parse = base;
              if (inst._zod.run === wrapped)
                inst._zod.run = base;
              return base(payload, ctx);
            }
            if (walked === PROVEN || rechecked)
              isRecursiveInst = true;
            else
              rechecked = true;
          }
          const input = payload.value;
          if (!isRef(input))
            return base(payload, ctx);
          let state = ctx[STATE];
          if (!state) {
            state = { buckets: new WeakMap, backEdges: undefined };
            ctx[STATE] = state;
          }
          let bucket;
          if (lastCtx === ctx) {
            bucket = lastBucket;
          } else {
            bucket = bucketFor(state, inst);
            lastCtx = ctx;
            lastBucket = bucket;
          }
          const hit = bucket.get(input);
          if (hit) {
            payload.value = hit.value;
            if (hit.issues) {
              if (hit.issues.length)
                payload.issues.push(...cloneIssues(hit.issues));
            } else {
              payload.memo = true;
              state.backEdges ?? (state.backEdges = new WeakSet);
              state.backEdges.add(hit.value);
            }
            return payload;
          }
          handoff = bucket;
          const depth = open2.length;
          const result = base(payload, ctx);
          handoff = undefined;
          const entry = open2.length > depth ? open2.pop() : undefined;
          if (result instanceof Promise) {
            return result.then((r) => {
              if (entry)
                entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
              return r;
            });
          }
          if (entry)
            entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
          return result;
        };
        inst._zod.parse = wrapped;
        if (inst._zod.run === base)
          inst._zod.run = wrapped;
      });
    }
  };
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/locales/en.js
function en_default() {
  return {
    localeError: error()
  };
}
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    nan: "NaN"
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        if (sizing)
          return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        if (sizing) {
          return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue.origin}`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
var init_en = __esm(() => {
  init_util();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/locales/index.js
var init_locales = () => {};

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/registries.js
class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
var _a2, globalRegistry;
var init_registries = __esm(() => {
  (_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
  globalRegistry = globalThis.__zod_globalRegistry;
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/compile.js
var INVALID, FALLBACK_FLAG, WHEN_DEFAULTED_CHECKS, PATTERN_IS_COMPLETE;
var init_compile = __esm(() => {
  INVALID = Symbol.for("zod.compile.invalid");
  FALLBACK_FLAG = Symbol.for("zod.compile.fallback");
  WHEN_DEFAULTED_CHECKS = new Set([
    "max_size",
    "min_size",
    "size_equals",
    "max_length",
    "min_length",
    "length_equals"
  ]);
  PATTERN_IS_COMPLETE = new Set([
    "cidrv4",
    "cuid",
    "cuid2",
    "date",
    "datetime",
    "duration",
    "e164",
    "email",
    "emoji",
    "ends_with",
    "guid",
    "includes",
    "ipv4",
    "ksuid",
    "lowercase",
    "mac",
    "nanoid",
    "regex",
    "starts_with",
    "time",
    "ulid",
    "uppercase",
    "uuid",
    "xid"
  ]);
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
  return new Class(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
  return new Class(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
  return _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
  return _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
var init_api = __esm(() => {
  init_checks();
  init_util();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    sharedDefsExtractedFor: undefined,
    sharedEmitDoneFor: undefined,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? undefined
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === undefined || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = undefined;
  ctx.sharedEmitDoneFor = undefined;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    assignProps(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== undefined)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === undefined || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members) {
  const objects = [];
  for (const member of members) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required = new Set;
  for (const object of objects) {
    for (const key in object.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === undefined)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object.required ?? [])
      required.add(key);
  }
  const folded = { type: "object", properties };
  if (required.size)
    folded.required = [...required];
  if (objects.every((object) => object.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object of objects) {
      const constraint = undeclaredConstraint(object);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
    if (Object.keys(union).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union);
    const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        assignProps(schema, refSchema);
      }
      assignProps(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = new Map;
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var FOLDABLE_KEYS, UNION_KEYS, createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
}, createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var init_to_json_schema = __esm(() => {
  init_registries();
  init_util();
  FOLDABLE_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);
  UNION_KEYS = ["oneOf", "anyOf"];
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== undefined)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== undefined)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== undefined)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== undefined)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== undefined)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== undefined) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json))
      return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def)
      return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== undefined ? [json.const] : undefined);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
function rewriteKeyNames(ctx) {
  const bySchema = new Map;
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = new Map;
  for (const record of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, new Set);
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var narrowMin = (agg, key, value) => {
  if (agg[key] === undefined || value > agg[key])
    agg[key] = value;
}, narrowMax = (agg, key, value) => {
  if (agg[key] === undefined || value < agg[key])
    agg[key] = value;
}, narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
}, addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
}, addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = new Set);
  agg.patterns.add(pattern);
}, intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
}, setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
}, minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum), maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum), formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
}, contributors, formatMap, exactPatterns, exactPattern = (p) => exactPatterns.get(p) ?? p, stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
}, numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = new Set;
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== undefined)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
}, booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
}, neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
}, unknownProcessor = (_schema, _ctx, _json, _params) => {}, enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
}, literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
}, customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
}, transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
}, arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
}, objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === undefined : field._zod.optout === undefined) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
}, unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
}, intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
}, pendingRecords, recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== undefined;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
}, nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
}, nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
}, UNREPRESENTABLE_DEFAULT, defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
}, prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
}, catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
}, pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
}, readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
}, optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var init_json_schema_processors = __esm(() => {
  init_regexes();
  init_schemas();
  init_to_json_schema();
  init_util();
  contributors = {
    greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
    less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
    multiple_of: (agg, def) => addDivisor(agg, def.value),
    number_format: formatContributor(NUMBER_FORMAT_RANGES),
    bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
    min_length: minContributor,
    max_length: maxContributor,
    length_equals: (agg, def) => narrowBoth(agg, def.length),
    min_size: minContributor,
    max_size: maxContributor,
    size_equals: (agg, def) => narrowBoth(agg, def.size),
    string_format: (agg, def) => {
      setFormat(agg, def.format);
      if (def.pattern)
        addPattern(agg, def.pattern);
      if (def.format === "base64" || def.format === "base64url")
        agg.contentEncoding = def.format;
      if (def.local || def.precision === -1)
        agg.laxFormat = true;
    },
    mime_type: (agg, def) => intersectMime(agg, def.mime)
  };
  formatMap = {
    guid: "uuid",
    url: "uri",
    datetime: "date-time",
    json_string: "json-string",
    regex: ""
  };
  exactPatterns = new Map([
    [base64Charset, base64],
    [base64urlCharset, base64url]
  ]);
  pendingRecords = new WeakMap;
  UNREPRESENTABLE_DEFAULT = /* @__PURE__ */ Symbol();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/json-schema.js
var init_json_schema = () => {};

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/core/index.js
var init_core2 = __esm(() => {
  init_core();
  init_parse();
  init_errors();
  init_schemas();
  init_memoizer();
  init_checks();
  init_versions();
  init_util();
  init_regexes();
  init_locales();
  init_registries();
  init_compile();
  init_api();
  init_to_json_schema();
  init_json_schema();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/checks.js
var init_checks2 = __esm(() => {
  init_core2();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/errors.js
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var _installedErrorProtos, initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue) => {
    self.issues.push(issue);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues) => {
    self.issues.push(...issues);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
}, ZodRealError;
var init_errors2 = __esm(() => {
  init_core2();
  init_core2();
  init_util();
  _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
  ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, undefined, {
    Parent: Error
  });
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/parse.js
var parse2, parseAsync, safeParse, safeParseAsync, encode, decode, encodeAsync, decodeAsync, safeEncode, safeDecode, safeEncodeAsync, safeDecodeAsync;
var init_parse2 = __esm(() => {
  init_core2();
  init_errors2();
  init_core2();
  parse2 = /* @__PURE__ */ _parse(ZodRealError);
  parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
  safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
  safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
  encode = /* @__PURE__ */ _encode(ZodRealError);
  decode = /* @__PURE__ */ _decode(ZodRealError);
  encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
  decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
  safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
  safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
  safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
  safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
function string2(params) {
  return _string(ZodString, params);
}
function number2(params) {
  return _number(ZodNumber, params);
}
function int(params) {
  return _int(ZodNumberFormat, params);
}
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
function unknown() {
  return _unknown(ZodUnknown);
}
function never(params) {
  return _never(ZodNever, params);
}
function array(element, params) {
  return _array(ZodArray, element, params);
}
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
function discriminatedUnion(discriminator, options, params) {
  return new ZodDiscriminatedUnion({
    type: "union",
    options,
    discriminator,
    ...normalizeParams(params)
  });
}
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
  });
}
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function preprocess(fn, schema) {
  return new ZodPreprocess({
    type: "pipe",
    in: transform(fn),
    out: schema
  });
}
var ZodType, _ZodString, ZodString, ZodStringFormat, ZodISODateTime, ZodISODate, ZodISOTime, ZodISODuration, ZodEmail, ZodGUID, ZodUUID, ZodURL, ZodEmoji, ZodNanoID, ZodCUID, ZodCUID2, ZodULID, ZodXID, ZodKSUID, ZodIPv4, ZodIPv6, ZodCIDRv4, ZodCIDRv6, ZodBase64, ZodBase64URL, ZodE164, ZodJWT, ZodNumber, ZodNumberFormat, ZodBoolean, ZodUnknown, ZodNever, ZodArray, ZodObject, ZodUnion, ZodDiscriminatedUnion, ZodIntersection, ZodRecord, ZodEnum, ZodLiteral, ZodTransform, ZodOptional, ZodExactOptional, ZodNullable, ZodDefault, ZodPrefault, ZodNonOptional, ZodCatch, ZodPipe, ZodPreprocess, ZodReadonly, ZodCustom;
var init_schemas2 = __esm(() => {
  init_core2();
  init_core2();
  init_json_schema_processors();
  init_to_json_schema();
  init_en();
  init_checks2();
  init_parse2();
  ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
    _ensureDefaultLocale();
    $ZodType.init(inst, def);
    inst.def = def;
    inst.type = def.type;
    return inst;
  }, {
    check(...chks) {
      const def = this.def;
      return this.clone(mergeDefs(def, {
        checks: [
          ...def.checks ?? [],
          ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
        ]
      }), { parent: true });
    },
    with(...chks) {
      return this.check(...chks);
    },
    clone(def, params) {
      return clone(this, def, params);
    },
    brand() {
      return this;
    },
    register(reg, meta) {
      reg.add(this, meta);
      return this;
    },
    refine(check, params) {
      return this.check(refine(check, params));
    },
    superRefine(refinement, params) {
      return this.check(superRefine(refinement, params));
    },
    overwrite(fn) {
      return this.check(_overwrite(fn));
    },
    optional() {
      return optional(this);
    },
    exactOptional() {
      return exactOptional(this);
    },
    nullable() {
      return nullable(this);
    },
    nullish() {
      return optional(nullable(this));
    },
    nonoptional(params) {
      return nonoptional(this, params);
    },
    array() {
      return array(this);
    },
    or(arg) {
      return union([this, arg]);
    },
    and(arg) {
      return intersection(this, arg);
    },
    transform(tx) {
      return pipe(this, transform(tx));
    },
    default(d) {
      return _default(this, d);
    },
    prefault(d) {
      return prefault(this, d);
    },
    catch(params) {
      return _catch(this, params);
    },
    pipe(target) {
      return pipe(this, target);
    },
    readonly() {
      return readonly(this);
    },
    describe(description) {
      const cl = this.clone();
      globalRegistry.add(cl, { description });
      return cl;
    },
    meta(...args) {
      if (args.length === 0)
        return globalRegistry.get(this);
      const cl = this.clone();
      globalRegistry.add(cl, args[0]);
      return cl;
    },
    isOptional() {
      return this.safeParse(undefined).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(fn, ...args) {
      return args.length === 0 ? fn(this) : fn(this, ...args);
    },
    get "~standard"() {
      return hide(this, "~standard", {
        ...standardProps(this),
        jsonSchema: {
          input: createStandardJSONSchemaMethod(this, "input"),
          output: createStandardJSONSchemaMethod(this, "output")
        }
      });
    },
    set "~standard"(value) {
      own(this, "~standard", value);
    },
    parse: function _parse(data, params) {
      return parse2(this, data, params, { callee: _parse });
    },
    parseAsync: async function _parseAsync(data, params) {
      return await parseAsync(this, data, params, { callee: _parseAsync });
    },
    safeParse(data, params) {
      return safeParse(this, data, params);
    },
    async safeParseAsync(data, params) {
      return safeParseAsync(this, data, params);
    },
    get spa() {
      return this?.safeParseAsync;
    },
    set spa(value) {
      own(this, "spa", value);
    },
    validate(data, params) {
      return validate(this, data, params);
    },
    validateAsync(data, params) {
      return validateAsync(this, data, params);
    },
    encode: function _encode(data, params) {
      return encode(this, data, params, { callee: _encode });
    },
    decode: function _decode(data, params) {
      return decode(this, data, params, { callee: _decode });
    },
    encodeAsync: async function _encodeAsync(data, params) {
      return await encodeAsync(this, data, params, { callee: _encodeAsync });
    },
    decodeAsync: async function _decodeAsync(data, params) {
      return await decodeAsync(this, data, params, { callee: _decodeAsync });
    },
    safeEncode(data, params) {
      return safeEncode(this, data, params);
    },
    safeDecode(data, params) {
      return safeDecode(this, data, params);
    },
    async safeEncodeAsync(data, params) {
      return safeEncodeAsync(this, data, params);
    },
    async safeDecodeAsync(data, params) {
      return safeDecodeAsync(this, data, params);
    },
    toJSONSchema(params) {
      return createToJSONSchemaMethod(this, {})(params);
    },
    get description() {
      return globalRegistry.get(this)?.description;
    },
    get _def() {
      return this._zod.def;
    }
  });
  _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
    $ZodString.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
  }, /* @__PURE__ */ derived({
    format: (inst) => aggregateChecks(inst).format ?? null,
    minLength: (inst) => aggregateChecks(inst).minimum ?? null,
    maxLength: (inst) => aggregateChecks(inst).maximum ?? null
  }, {
    regex(...args) {
      return this.check(_regex(...args));
    },
    includes(...args) {
      return this.check(_includes(...args));
    },
    startsWith(...args) {
      return this.check(_startsWith(...args));
    },
    endsWith(...args) {
      return this.check(_endsWith(...args));
    },
    min(...args) {
      return this.check(_minLength(...args));
    },
    max(...args) {
      return this.check(_maxLength(...args));
    },
    length(...args) {
      return this.check(_length(...args));
    },
    nonempty(...args) {
      return this.check(_minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(_lowercase(params));
    },
    uppercase(params) {
      return this.check(_uppercase(params));
    },
    trim() {
      return this.check(_trim());
    },
    normalize(...args) {
      return this.check(_normalize(...args));
    },
    toLowerCase() {
      return this.check(_toLowerCase());
    },
    toUpperCase() {
      return this.check(_toUpperCase());
    },
    slugify() {
      return this.check(_slugify());
    }
  }));
  ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
    $ZodString.init(inst, def);
    _ZodString.init(inst, def);
  }, {
    email(params) {
      return this.check(_email(ZodEmail, params));
    },
    url(params) {
      return this.check(_url(ZodURL, params));
    },
    jwt(params) {
      return this.check(_jwt(ZodJWT, params));
    },
    emoji(params) {
      return this.check(_emoji2(ZodEmoji, params));
    },
    guid(params) {
      return this.check(_guid(ZodGUID, params));
    },
    uuid(params) {
      return this.check(_uuid(ZodUUID, params));
    },
    uuidv4(params) {
      return this.check(_uuidv4(ZodUUID, params));
    },
    uuidv6(params) {
      return this.check(_uuidv6(ZodUUID, params));
    },
    uuidv7(params) {
      return this.check(_uuidv7(ZodUUID, params));
    },
    nanoid(params) {
      return this.check(_nanoid(ZodNanoID, params));
    },
    cuid(params) {
      return this.check(_cuid(ZodCUID, params));
    },
    cuid2(params) {
      return this.check(_cuid2(ZodCUID2, params));
    },
    ulid(params) {
      return this.check(_ulid(ZodULID, params));
    },
    base64(params) {
      return this.check(_base64(ZodBase64, params));
    },
    base64url(params) {
      return this.check(_base64url(ZodBase64URL, params));
    },
    xid(params) {
      return this.check(_xid(ZodXID, params));
    },
    ksuid(params) {
      return this.check(_ksuid(ZodKSUID, params));
    },
    ipv4(params) {
      return this.check(_ipv4(ZodIPv4, params));
    },
    ipv6(params) {
      return this.check(_ipv6(ZodIPv6, params));
    },
    cidrv4(params) {
      return this.check(_cidrv4(ZodCIDRv4, params));
    },
    cidrv6(params) {
      return this.check(_cidrv6(ZodCIDRv6, params));
    },
    e164(params) {
      return this.check(_e164(ZodE164, params));
    },
    datetime(params) {
      return this.check(_isoDateTime(ZodISODateTime, params));
    },
    date(params) {
      return this.check(_isoDate(ZodISODate, params));
    },
    time(params) {
      return this.check(_isoTime(ZodISOTime, params));
    },
    duration(params) {
      return this.check(_isoDuration(ZodISODuration, params));
    }
  });
  ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
    $ZodStringFormat.init(inst, def);
    _ZodString.init(inst, def);
  });
  ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
    $ZodISODateTime.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
    $ZodISODate.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
    $ZodISOTime.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
    $ZodISODuration.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
    $ZodEmail.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
    $ZodGUID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
    $ZodUUID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
    $ZodURL.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
    $ZodEmoji.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
    $ZodNanoID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
    $ZodCUID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
    $ZodCUID2.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
    $ZodULID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
    $ZodXID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
    $ZodKSUID.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
    $ZodIPv4.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
    $ZodIPv6.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
    $ZodCIDRv4.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
    $ZodCIDRv6.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
    $ZodBase64.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
    $ZodBase64URL.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
    $ZodE164.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
    $ZodJWT.init(inst, def);
    ZodStringFormat.init(inst, def);
  });
  ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
    $ZodNumber.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
    inst.isFinite = true;
  }, /* @__PURE__ */ derived({
    minValue: (inst) => {
      const { minimum, exclusiveMinimum } = aggregateChecks(inst);
      return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
    },
    maxValue: (inst) => {
      const { maximum, exclusiveMaximum } = aggregateChecks(inst);
      return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
    },
    isInt: (inst) => {
      const { isInt, multipleOf } = aggregateChecks(inst);
      return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
    },
    format: (inst) => aggregateChecks(inst).format ?? null
  }, {
    gt(value, params) {
      return this.check(_gt(value, params));
    },
    gte(value, params) {
      return this.check(_gte(value, params));
    },
    min(value, params) {
      return this.check(_gte(value, params));
    },
    lt(value, params) {
      return this.check(_lt(value, params));
    },
    lte(value, params) {
      return this.check(_lte(value, params));
    },
    max(value, params) {
      return this.check(_lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(_gt(0, params));
    },
    nonnegative(params) {
      return this.check(_gte(0, params));
    },
    negative(params) {
      return this.check(_lt(0, params));
    },
    nonpositive(params) {
      return this.check(_lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(_multipleOf(value, params));
    },
    step(value, params) {
      return this.check(_multipleOf(value, params));
    },
    finite() {
      return this;
    }
  }));
  ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
    $ZodNumberFormat.init(inst, def);
    ZodNumber.init(inst, def);
  });
  ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
    $ZodBoolean.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
  });
  ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
    $ZodUnknown.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
  });
  ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
    $ZodNever.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
  });
  ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
    _ensureDefaultMemoizer();
    $ZodArray.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
    inst.element = def.element;
  }, {
    min(n, params) {
      return this.check(_minLength(n, params));
    },
    nonempty(params) {
      return this.check(_minLength(1, params));
    },
    max(n, params) {
      return this.check(_maxLength(n, params));
    },
    length(n, params) {
      return this.check(_length(n, params));
    },
    unwrap() {
      return this.element;
    }
  });
  ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
    _ensureDefaultMemoizer();
    $ZodObjectJIT.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
    installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
  }, {
    keyof() {
      return _enum(Object.keys(this._zod.def.shape));
    },
    catchall(catchall) {
      return this.clone(mergeDefs(this._zod.def, { catchall }));
    },
    passthrough() {
      return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
    },
    loose() {
      return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
    },
    strict() {
      return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
    },
    strip() {
      return this.clone(mergeDefs(this._zod.def, { catchall: undefined }));
    },
    extend(incoming) {
      return extend(this, incoming);
    },
    safeExtend(incoming) {
      return safeExtend(this, incoming);
    },
    merge(other) {
      return merge(this, other);
    },
    pick(mask) {
      return pick(this, mask);
    },
    omit(mask) {
      return omit(this, mask);
    },
    partial(...args) {
      return partial(ZodOptional, this, args[0]);
    },
    exactPartial(...args) {
      return partial(ZodExactOptional, this, args[0], "exactPartial");
    },
    required(...args) {
      return required(ZodNonOptional, this, args[0]);
    }
  });
  ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
    $ZodUnion.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
    inst.options = def.options;
  });
  ZodDiscriminatedUnion = /* @__PURE__ */ $constructor("ZodDiscriminatedUnion", (inst, def) => {
    ZodUnion.init(inst, def);
    $ZodDiscriminatedUnion.init(inst, def);
  });
  ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
    $ZodIntersection.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
  });
  ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
    _ensureDefaultMemoizer();
    $ZodRecord.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
    inst.keyType = def.keyType;
    inst.valueType = def.valueType;
  });
  ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
    $ZodEnum.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
    inst.enum = def.entries;
    inst.options = [...inst._zod.values];
    const keys = new Set(Object.keys(def.entries));
    inst.extract = (values, params) => {
      const newEntries = {};
      for (const value of values) {
        if (keys.has(value)) {
          newEntries[value] = def.entries[value];
        } else
          throw new Error(`Key ${value} not found in enum`);
      }
      return new ZodEnum({
        ...def,
        checks: [],
        ...normalizeParams(params),
        entries: newEntries
      });
    };
    inst.exclude = (values, params) => {
      const newEntries = { ...def.entries };
      for (const value of values) {
        if (keys.has(value)) {
          delete newEntries[value];
        } else
          throw new Error(`Key ${value} not found in enum`);
      }
      return new ZodEnum({
        ...def,
        checks: [],
        ...normalizeParams(params),
        entries: newEntries
      });
    };
  });
  ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
    $ZodLiteral.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
    inst.values = new Set(def.values);
    Object.defineProperty(inst, "value", {
      get() {
        if (def.values.length > 1) {
          throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
        }
        return def.values[0];
      }
    });
  });
  ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
    _ensureDefaultMemoizer();
    $ZodTransform.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
    inst._zod.parse = (payload, _ctx) => {
      if (_ctx.direction === "backward") {
        throw new $ZodEncodeError(inst.constructor.name);
      }
      payload.addIssue = (issue2) => {
        if (typeof issue2 === "string") {
          payload.issues.push(issue(issue2, payload.value, def));
        } else {
          const _issue = issue2;
          if (_issue.fatal)
            _issue.continue = false;
          _issue.code ?? (_issue.code = "custom");
          if (!("input" in _issue))
            _issue.input = payload.value;
          _issue.inst ?? (_issue.inst = inst);
          payload.issues.push(issue(_issue));
        }
      };
      const output = def.transform(payload.value, payload);
      if (output instanceof Promise) {
        return output.then((output) => {
          payload.value = output;
          return payload;
        });
      }
      payload.value = output;
      return payload;
    };
  });
  ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
    $ZodOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
    $ZodExactOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
    $ZodNullable.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
    $ZodDefault.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
    inst.removeDefault = inst.unwrap;
  });
  ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
    $ZodPrefault.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
    $ZodNonOptional.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
    $ZodCatch.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
    inst.removeCatch = inst.unwrap;
  });
  ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
    $ZodPipe.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
    inst.in = def.in;
    inst.out = def.out;
  });
  ZodPreprocess = /* @__PURE__ */ $constructor("ZodPreprocess", (inst, def) => {
    ZodPipe.init(inst, def);
    $ZodPreprocess.init(inst, def);
  });
  ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
    $ZodReadonly.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
    inst.unwrap = () => inst._zod.def.innerType;
  });
  ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
    $ZodCustom.init(inst, def);
    ZodType.init(inst, def);
    inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
  });
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/compat.js
var ZodFirstPartyTypeKind;
var init_compat = __esm(() => {
  ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {});
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/iso.js
var init_iso = () => {};

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/coerce.js
var init_coerce = () => {};

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/v4/classic/external.js
var init_external = __esm(() => {
  init_core2();
  init_schemas2();
  init_checks2();
  init_errors2();
  init_parse2();
  init_compat();
  init_locales();
  init_iso();
  init_coerce();
});

// ../../../node_modules/.bun/zod@4.6.7/node_modules/zod/index.js
var init_zod = __esm(() => {
  init_external();
});

// ../../omo-config-core/src/schema/reasoning-vocabulary.ts
function isReasoningLevel(value) {
  return REASONING_LEVEL_SET.has(value);
}
function normalizeReasoning(input) {
  const normalized = input.trim().toLowerCase();
  if (!normalized)
    return {};
  if (normalized === "none")
    return { level: "off" };
  if (normalized === REASONING_AUTO)
    return { level: REASONING_AUTO };
  if (isReasoningLevel(normalized))
    return { level: normalized };
  return { passthrough: normalized };
}
function splitReasoningSuffix(model, options) {
  if (typeof model !== "string")
    return { base: "" };
  const trimmed = model.trim();
  if (!trimmed)
    return { base: "" };
  const separatorIndex = trimmed.lastIndexOf(":");
  if (separatorIndex === -1)
    return { base: trimmed };
  const base = trimmed.slice(0, separatorIndex).trim();
  const token = trimmed.slice(separatorIndex + 1).trim().toLowerCase();
  if (!base || !REASONING_LEVEL_OR_AUTO_SET.has(token))
    return { base: trimmed };
  if (token === "max" && !(options?.allowMaxSuffix ?? base.includes("/")))
    return { base: trimmed };
  return { base, level: token };
}
var REASONING_LEVELS, REASONING_AUTO = "auto", REASONING_LEVEL_SET, REASONING_LEVEL_OR_AUTO_SET;
var init_reasoning_vocabulary = __esm(() => {
  REASONING_LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
  REASONING_LEVEL_SET = new Set(REASONING_LEVELS);
  REASONING_LEVEL_OR_AUTO_SET = new Set([...REASONING_LEVELS, REASONING_AUTO]);
});

// ../../omo-config-core/src/schema/model-ref.ts
var REASONING_LEVELS_OR_AUTO, OmoReasoningSchema, OmoModelRefObjectSchema, OmoModelRefSchema;
var init_model_ref = __esm(() => {
  init_zod();
  init_reasoning_vocabulary();
  REASONING_LEVELS_OR_AUTO = [...REASONING_LEVELS, "auto"];
  OmoReasoningSchema = union([_enum(REASONING_LEVELS_OR_AUTO), string2()]);
  OmoModelRefObjectSchema = object({
    model: string2(),
    reasoning: OmoReasoningSchema.optional(),
    temperature: number2().min(0).max(2).optional(),
    top_p: number2().min(0).max(1).optional(),
    max_tokens: number2().int().positive().optional(),
    provider_options: record(string2(), unknown()).optional()
  }).strict();
  OmoModelRefSchema = union([string2(), OmoModelRefObjectSchema]);
});

// ../../omo-config-core/src/schema/fallback-models.ts
function isRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function canonicalReasoning(value) {
  if (typeof value !== "string")
    return;
  const normalized = normalizeReasoning(value);
  return normalized.level ?? normalized.passthrough;
}
function canonicalModelString(model) {
  const colon = splitReasoningSuffix(model, { allowMaxSuffix: true });
  if (colon.level !== undefined)
    return `${colon.base}:${colon.level}`;
  const trimmed = model.trim();
  const parenthesized = trimmed.match(/^(.*)\(([^()]+)\)\s*$/);
  const spaced = parenthesized === null ? trimmed.match(/^(.*\S)\s+([a-z][a-z0-9_-]*)$/i) : null;
  const base = (parenthesized?.[1] ?? spaced?.[1])?.trim();
  const token = (parenthesized?.[2] ?? spaced?.[2])?.trim();
  if (base === undefined || token === undefined)
    return trimmed;
  const normalized = normalizeReasoning(token);
  return normalized.level === undefined ? trimmed : `${base}:${normalized.level}`;
}
function normalizeLegacyModelFields(entry) {
  const normalized = { ...entry };
  delete normalized["variant"];
  delete normalized["reasoningEffort"];
  delete normalized["thinking"];
  delete normalized["textVerbosity"];
  delete normalized["providerOptions"];
  if (typeof entry["model"] === "string")
    normalized["model"] = canonicalModelString(entry["model"]);
  const explicitReasoning = canonicalReasoning(entry["reasoning"]);
  const variant = canonicalReasoning(entry["variant"]);
  const reasoningEffort = canonicalReasoning(entry["reasoningEffort"]);
  const thinking = isRecord2(entry["thinking"]) ? entry["thinking"] : undefined;
  const reasoning = explicitReasoning ?? reasoningEffort ?? variant ?? (thinking?.["type"] === "disabled" ? "off" : undefined);
  if (reasoning !== undefined)
    normalized["reasoning"] = reasoning;
  const providerOptions = isRecord2(entry["provider_options"]) ? { ...entry["provider_options"] } : isRecord2(entry["providerOptions"]) ? { ...entry["providerOptions"] } : {};
  if (thinking?.["type"] === "enabled")
    providerOptions["thinking"] = { ...thinking };
  if (entry["textVerbosity"] !== undefined)
    providerOptions["textVerbosity"] = entry["textVerbosity"];
  if (Object.keys(providerOptions).length > 0)
    normalized["provider_options"] = providerOptions;
  if (entry["max_tokens"] !== undefined) {
    normalized["max_tokens"] = entry["max_tokens"];
    if (entry["maxTokens"] === undefined || typeof entry["maxTokens"] === "number") {
      delete normalized["maxTokens"];
    }
  } else if (typeof entry["maxTokens"] === "number") {
    normalized["max_tokens"] = entry["maxTokens"];
    delete normalized["maxTokens"];
  }
  return normalized;
}
function normalizeLegacyModelEntry(entry) {
  return OmoModelRefObjectSchema.parse(normalizeLegacyModelFields(entry));
}
var OmoThinkingConfigSchema, OmoReasoningEffortSchema, OmoLegacyFallbackModelObjectInputSchema, OmoFallbackModelObjectSchema, OmoFallbackModelsSchema;
var init_fallback_models = __esm(() => {
  init_zod();
  init_model_ref();
  init_reasoning_vocabulary();
  OmoThinkingConfigSchema = object({
    type: _enum(["enabled", "disabled"]),
    budgetTokens: number2().optional()
  }).strict();
  OmoReasoningEffortSchema = OmoReasoningSchema;
  OmoLegacyFallbackModelObjectInputSchema = object({
    model: string2(),
    reasoning: OmoReasoningSchema.optional(),
    temperature: number2().min(0).max(2).optional(),
    top_p: number2().min(0).max(1).optional(),
    max_tokens: number2().int().positive().optional(),
    provider_options: record(string2(), unknown()).optional(),
    variant: string2().optional(),
    reasoningEffort: OmoReasoningEffortSchema.optional(),
    thinking: OmoThinkingConfigSchema.optional(),
    textVerbosity: _enum(["low", "medium", "high"]).optional(),
    maxTokens: number2().optional(),
    providerOptions: record(string2(), unknown()).optional()
  }).strict();
  OmoFallbackModelObjectSchema = preprocess((value) => isRecord2(value) ? normalizeLegacyModelFields(value) : value, OmoLegacyFallbackModelObjectInputSchema);
  OmoFallbackModelsSchema = union([
    string2(),
    array(string2()),
    array(OmoFallbackModelObjectSchema),
    array(union([string2(), OmoFallbackModelObjectSchema]))
  ]);
});

// ../../omo-config-core/src/schema/agent.ts
function isRecord3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
var OmoAgentModelEntrySchema, PermissionValueSchema, BashPermissionSchema, OmoAgentPermissionSchema, OmoAgentDefInputSchema, OmoAgentDefSchema, OmoAgentsConfigSchema;
var init_agent = __esm(() => {
  init_zod();
  init_fallback_models();
  init_model_ref();
  OmoAgentModelEntrySchema = union([string2(), OmoFallbackModelObjectSchema]);
  PermissionValueSchema = _enum(["ask", "allow", "deny"]);
  BashPermissionSchema = union([PermissionValueSchema, record(string2(), PermissionValueSchema)]);
  OmoAgentPermissionSchema = object({
    edit: PermissionValueSchema.optional(),
    bash: BashPermissionSchema.optional(),
    webfetch: PermissionValueSchema.optional(),
    task: PermissionValueSchema.optional(),
    doom_loop: PermissionValueSchema.optional(),
    external_directory: PermissionValueSchema.optional()
  }).catchall(PermissionValueSchema.optional());
  OmoAgentDefInputSchema = object({
    description: string2().optional(),
    prompt: string2().optional(),
    model: string2().optional(),
    models: array(OmoAgentModelEntrySchema).optional(),
    models_distribution: _enum(["sequential", "round_robin"]).optional(),
    reasoning: OmoReasoningSchema.optional(),
    variant: string2().optional(),
    reasoningEffort: OmoReasoningEffortSchema.optional(),
    tools: record(string2(), boolean2()).optional(),
    execution_mode: _enum(["in-process", "process"]).optional(),
    background: boolean2().optional(),
    max_depth: number2().int().nonnegative().optional(),
    allowed_subagents: array(string2()).optional(),
    disallowed_tools: array(string2()).optional(),
    max_turns: number2().int().nonnegative().optional(),
    temperature: number2().min(0).max(2).optional(),
    disable: boolean2().optional(),
    permission: OmoAgentPermissionSchema.optional(),
    prompt_append: string2().optional()
  }).strict();
  OmoAgentDefSchema = preprocess((value) => isRecord3(value) ? normalizeLegacyModelFields(value) : value, OmoAgentDefInputSchema);
  OmoAgentsConfigSchema = record(string2(), OmoAgentDefSchema);
});

// ../../omo-config-core/src/schema/category.ts
function isRecord4(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function withoutRetiredCategoryKeys(entry) {
  const { provider_lock: _retired, ...rest } = entry;
  return rest;
}
var OmoCategoryConfigObjectSchema, OmoCategoryConfigSchema, OmoCategoriesConfigSchema;
var init_category = __esm(() => {
  init_zod();
  init_fallback_models();
  init_model_ref();
  OmoCategoryConfigObjectSchema = object({
    description: string2().optional(),
    model: string2().optional(),
    models: array(union([string2(), OmoFallbackModelObjectSchema])).optional(),
    models_distribution: _enum(["sequential", "round_robin"]).optional(),
    reasoning: OmoReasoningSchema.optional(),
    temperature: number2().min(0).max(2).optional(),
    top_p: number2().min(0).max(1).optional(),
    max_tokens: number2().int().positive().optional(),
    provider_options: record(string2(), unknown()).optional(),
    fallback_models: OmoFallbackModelsSchema.optional(),
    variant: string2().optional(),
    maxTokens: number2().optional(),
    thinking: OmoThinkingConfigSchema.optional(),
    reasoningEffort: OmoReasoningEffortSchema.optional(),
    textVerbosity: _enum(["low", "medium", "high"]).optional(),
    tools: record(string2(), boolean2()).optional(),
    prompt_append: string2().optional(),
    max_prompt_tokens: number2().int().positive().optional(),
    is_unstable_agent: boolean2().optional(),
    disable: boolean2().optional(),
    warn_unavailable: boolean2().optional()
  }).strict();
  OmoCategoryConfigSchema = preprocess((value) => isRecord4(value) ? withoutRetiredCategoryKeys(normalizeLegacyModelFields(value)) : value, OmoCategoryConfigObjectSchema);
  OmoCategoriesConfigSchema = record(string2(), OmoCategoryConfigSchema);
});

// ../../omo-config-core/src/schema/computer.ts
var positiveInteger, nonNegativeInteger, OmoComputerSettingsLayerSchema, OmoComputerSettingsSchema, COMPUTER_HARNESS_SUPPORT;
var init_computer = __esm(() => {
  init_zod();
  positiveInteger = number2().int().positive();
  nonNegativeInteger = number2().int().nonnegative();
  OmoComputerSettingsLayerSchema = object({
    enabled: boolean2().describe("Experimental: register the computer tool in OmO Native sessions (default: on where the host is supported; false leaves it unregistered)"),
    display: string2().min(1),
    showCursor: boolean2().describe("Show the display-only macOS cursor overlay (default: true; false hides it)"),
    max_width: positiveInteger,
    max_height: positiveInteger,
    screenshot_max_bytes: positiveInteger,
    stop_hotkey: string2().min(1),
    allow_host_relay_only_stop: boolean2(),
    macos_canary: _enum(["session", "off"]),
    audit_log: object({ enabled: boolean2() }).partial().strict(),
    screenshot_gc: object({ enabled: boolean2(), stale_ms: nonNegativeInteger, scan_interval_ms: nonNegativeInteger }).partial().strict(),
    engine_path: string2().min(1),
    cua_adapter: boolean2(),
    run_sandbox: _enum(["vm", "quickjs"]).describe("Where `run` code executes (default: vm; reserved: every run uses vm until the QuickJS cell lands)"),
    intervention: _enum(["continue", "pause"]).describe("What a background action does while the user uses the target app (default: continue)"),
    macos_key_priming: _enum(["on", "off"]).describe("macOS background keys first make the target window key (default: off)"),
    trace: boolean2().describe("Per-request timing traces (default: false)")
  }).partial().strict().describe("Experimental computer use in OmO Native: screenshots, windows, accessibility trees and native mouse and keyboard input. Every key is optional; defaults depend on the host.");
  OmoComputerSettingsSchema = OmoComputerSettingsLayerSchema;
  COMPUTER_HARNESS_SUPPORT = {
    "computer.enabled": ["native"],
    "computer.display": ["native"],
    "computer.showCursor": ["native"],
    "computer.max_width": ["native"],
    "computer.max_height": ["native"],
    "computer.screenshot_max_bytes": ["native"],
    "computer.stop_hotkey": ["native"],
    "computer.allow_host_relay_only_stop": ["native"],
    "computer.macos_canary": ["native"],
    "computer.audit_log": ["native"],
    "computer.screenshot_gc": ["native"],
    "computer.engine_path": ["native"],
    "computer.cua_adapter": ["native"],
    "computer.run_sandbox": ["native"],
    "computer.intervention": ["native"],
    "computer.macos_key_priming": ["native"],
    "computer.trace": ["native"]
  };
});

// ../../omo-config-core/src/schema/git-master.ts
function resolveOmoGitMasterSettings(config) {
  return config.git_master ?? OmoGitMasterSettingsSchema.parse({});
}
var GIT_ENV_ASSIGNMENT_PATTERN, GitEnvPrefixSchema, OmoGitMasterSettingsShape, OmoGitMasterSettingsLayerSchema, OmoGitMasterSettingsSchema, GIT_MASTER_HARNESS_SUPPORT;
var init_git_master = __esm(() => {
  init_zod();
  GIT_ENV_ASSIGNMENT_PATTERN = /^(?:[A-Za-z_][A-Za-z0-9_]*=[A-Za-z0-9_-]*)(?: [A-Za-z_][A-Za-z0-9_]*=[A-Za-z0-9_-]*)*$/;
  GitEnvPrefixSchema = string2().refine((value) => value === "" || GIT_ENV_ASSIGNMENT_PATTERN.test(value), {
    message: 'git_env_prefix must be empty or use shell-safe env assignments like "GIT_MASTER=1"'
  });
  OmoGitMasterSettingsShape = {
    commit_footer: union([boolean2(), string2()]),
    include_co_authored_by: boolean2(),
    git_env_prefix: GitEnvPrefixSchema
  };
  OmoGitMasterSettingsLayerSchema = object(OmoGitMasterSettingsShape).partial().strict();
  OmoGitMasterSettingsSchema = OmoGitMasterSettingsLayerSchema.extend({
    commit_footer: union([boolean2(), string2()]).default(false),
    include_co_authored_by: boolean2().default(true),
    git_env_prefix: GitEnvPrefixSchema.default("GIT_MASTER=1")
  }).strict();
  GIT_MASTER_HARNESS_SUPPORT = {
    "git_master.commit_footer": ["native"],
    "git_master.include_co_authored_by": ["native"],
    "git_master.git_env_prefix": ["native"]
  };
});

// ../../omo-config-core/src/schema/keyword-detector.ts
var KeywordTypeSchema, OmoKeywordDetectorSettingsSchema;
var init_keyword_detector = __esm(() => {
  init_zod();
  KeywordTypeSchema = _enum(["ultrawork", "team", "hyperplan", "hyperplan-ultrawork"]);
  OmoKeywordDetectorSettingsSchema = object({
    enabled_expansions: array(KeywordTypeSchema).optional(),
    disabled_keywords: array(KeywordTypeSchema).optional()
  });
});

// ../../omo-config-core/src/schema/github-cli-reminder.ts
function isGithubCliReminderEnabled(config) {
  return config.github_cli_reminder?.enabled ?? true;
}
var OmoGithubCliReminderSettingsSchema;
var init_github_cli_reminder = __esm(() => {
  init_zod();
  OmoGithubCliReminderSettingsSchema = object({
    enabled: boolean2().optional()
  }).strict();
});

// ../../omo-config-core/src/schema/evidence.ts
function resolveEvidenceRetentionDays(loaded) {
  const failures = loaded.diagnostics.filter((diagnostic) => POLICY_UNRELIABLE_KINDS.has(diagnostic.kind));
  if (failures.length > 0)
    throw new Error(failures.map((diagnostic) => diagnostic.message).join("; "));
  return loaded.config.evidence?.retention_days ?? DEFAULT_EVIDENCE_RETENTION_DAYS;
}
var DEFAULT_EVIDENCE_RETENTION_DAYS = 30, OmoEvidenceSettingsSchema, POLICY_UNRELIABLE_KINDS;
var init_evidence = __esm(() => {
  init_zod();
  OmoEvidenceSettingsSchema = object({
    retention_days: number2().int().min(0).optional()
  }).strict();
  POLICY_UNRELIABLE_KINDS = new Set([
    "invalid-value",
    "parse",
    "profile",
    "read",
    "validation"
  ]);
});

// ../../omo-config-core/src/schema/harness.ts
var HARNESS_IDS, OMO_CONFIG_HARNESS_IDS, OmoHarnessIdSchema, OMO_CONFIG_LEGACY_HARNESS_ALIASES, OMO_CONFIG_LEGACY_HARNESS_IDS;
var init_harness = __esm(() => {
  init_zod();
  HARNESS_IDS = ["codex", "opencode", "omo"];
  OMO_CONFIG_HARNESS_IDS = ["opencode", "native", "codex"];
  OmoHarnessIdSchema = _enum(OMO_CONFIG_HARNESS_IDS);
  OMO_CONFIG_LEGACY_HARNESS_ALIASES = { senpi: "native" };
  OMO_CONFIG_LEGACY_HARNESS_IDS = Object.keys(OMO_CONFIG_LEGACY_HARNESS_ALIASES);
});

// ../../omo-config-core/src/schema/memory-agreements.ts
var OMO_MEMORY_AGREEMENTS_DEFAULTS, OmoMemoryAgreementsSchema, OmoMemoryAgreementsLayerSchema;
var init_memory_agreements = __esm(() => {
  init_zod();
  OMO_MEMORY_AGREEMENTS_DEFAULTS = { enabled: true, needs_human_threshold: 3, max_items: 128 };
  OmoMemoryAgreementsSchema = object({
    enabled: boolean2().default(OMO_MEMORY_AGREEMENTS_DEFAULTS.enabled),
    needs_human_threshold: number2().int().min(1).default(OMO_MEMORY_AGREEMENTS_DEFAULTS.needs_human_threshold),
    max_items: number2().int().min(8).max(256).default(OMO_MEMORY_AGREEMENTS_DEFAULTS.max_items)
  }).strict();
  OmoMemoryAgreementsLayerSchema = object({
    enabled: boolean2().optional(),
    needs_human_threshold: number2().int().min(1).optional(),
    max_items: number2().int().min(8).max(256).optional()
  }).strict();
});

// ../../omo-config-core/src/schema/memory.ts
var OmoMemoryReflectionTriggerSchema, OmoMemoryReflectionSchema, OmoMemorySyncSchema, OmoMemorySearchSchema, OmoMemoryRecallEventCapsSchema, OmoMemoryRecallSchema, OmoMemoryProjectScopeSchema, OmoMemoryProjectScopeLayerSchema, OmoMemoryNudgeSchema, OmoMemoryFactsSchema, OmoMemoryDreamSchema, OmoMemoryPeopleSchema, OmoMemorySoulSchema, OmoMemoryWriteNoticeSchema, OmoMemoryReflectionTriggerLayerSchema, OmoMemoryReflectionLayerSchema, OmoMemorySyncLayerSchema, OmoMemorySearchLayerSchema, OmoMemoryRecallEventCapsLayerSchema, OmoMemoryRecallLayerSchema, OmoMemoryNudgeLayerSchema, OmoMemoryFactsLayerSchema, OmoMemoryDreamLayerSchema, OmoMemoryPeopleLayerSchema, OmoMemorySoulLayerSchema, OmoMemoryWriteNoticeLayerSchema, OmoMemoryProjectionSchema, OmoMemoryProjectionLayerSchema, OmoMemoryRuntimeSchema, OmoMemoryRuntimeLayerSchema, OmoMemoryAgentOverridesSchema, OmoMemoryAutoIdentitySchema, OmoMemorySettingsSchema, OmoMemorySettingsLayerSchema;
var init_memory = __esm(() => {
  init_zod();
  init_memory_agreements();
  init_memory_agreements();
  OmoMemoryReflectionTriggerSchema = object({
    step_count: number2().int().nonnegative().default(25),
    on_compaction: boolean2().default(true)
  }).strict();
  OmoMemoryReflectionSchema = object({
    enabled: boolean2().default(true),
    trigger: OmoMemoryReflectionTriggerSchema.default({ step_count: 25, on_compaction: true }),
    merge: _enum(["auto", "integration"]).default("auto"),
    category: string2().min(1).default("quick"),
    timeout_minutes: number2().int().positive().default(15),
    max_concurrent_runs: number2().int().positive().default(1),
    sandbox: _enum(["auto", "required", "off"]).default("auto")
  }).strict();
  OmoMemorySyncSchema = object({
    remote: string2().min(1).optional(),
    enabled: boolean2().default(true)
  }).strict();
  OmoMemorySearchSchema = object({
    enabled: boolean2().default(true)
  }).strict();
  OmoMemoryRecallEventCapsSchema = object({
    tool_args: number2().int().nonnegative().default(400),
    result_head: number2().int().nonnegative().default(600),
    assistant: number2().int().nonnegative().default(1500),
    prompt: number2().int().nonnegative().default(4000)
  }).strict();
  OmoMemoryRecallSchema = object({
    enabled: boolean2().default(true),
    max_items: number2().int().min(1).max(5).default(2),
    category: string2().min(1).default("quick"),
    event_caps: OmoMemoryRecallEventCapsSchema.default({
      tool_args: 400,
      result_head: 600,
      assistant: 1500,
      prompt: 4000
    }),
    sidecar_max_tokens: number2().int().positive().default(48000),
    max_concurrent_wakes: number2().int().positive().default(2),
    tool_budget: number2().int().positive().default(8),
    query_expansion: boolean2().default(false)
  }).strict();
  OmoMemoryProjectScopeSchema = object({
    nudge: boolean2().default(true),
    recall: boolean2().default(true)
  }).strict();
  OmoMemoryProjectScopeLayerSchema = object({
    nudge: boolean2().optional(),
    recall: boolean2().optional()
  }).strict();
  OmoMemoryNudgeSchema = object({
    enabled: boolean2().default(true),
    every_user_turns: number2().int().min(1).default(10)
  }).strict();
  OmoMemoryFactsSchema = object({
    enabled: boolean2().default(true),
    debounce_settles: number2().int().min(1).default(4),
    model: string2().min(1).optional()
  }).strict();
  OmoMemoryDreamSchema = object({
    enabled: boolean2().default(true),
    idle_minutes: number2().int().min(0).default(30),
    min_hours_between: number2().int().min(1).default(24),
    shutdown_launch: boolean2().default(true),
    auto_select_max: number2().int().min(1).max(10).default(5),
    auto_select_max_chars: number2().int().min(1e4).default(150000)
  }).strict();
  OmoMemoryPeopleSchema = object({
    enabled: boolean2().default(true),
    max_entries: number2().int().min(1).max(100).default(40),
    max_entry_chars: number2().int().min(50).max(500).default(200)
  }).strict();
  OmoMemorySoulSchema = object({
    edit_notice: boolean2().default(true)
  }).strict();
  OmoMemoryWriteNoticeSchema = object({
    enabled: boolean2().default(true)
  }).strict();
  OmoMemoryReflectionTriggerLayerSchema = object({
    step_count: number2().int().nonnegative().optional(),
    on_compaction: boolean2().optional()
  }).strict();
  OmoMemoryReflectionLayerSchema = object({
    enabled: boolean2().optional(),
    trigger: OmoMemoryReflectionTriggerLayerSchema.optional(),
    merge: _enum(["auto", "integration"]).optional(),
    category: string2().min(1).optional(),
    timeout_minutes: number2().int().positive().optional(),
    max_concurrent_runs: number2().int().positive().optional(),
    sandbox: _enum(["auto", "required", "off"]).optional()
  }).strict();
  OmoMemorySyncLayerSchema = object({
    remote: string2().min(1).optional(),
    enabled: boolean2().optional()
  }).strict();
  OmoMemorySearchLayerSchema = object({
    enabled: boolean2().optional()
  }).strict();
  OmoMemoryRecallEventCapsLayerSchema = object({
    tool_args: number2().int().nonnegative().optional(),
    result_head: number2().int().nonnegative().optional(),
    assistant: number2().int().nonnegative().optional(),
    prompt: number2().int().nonnegative().optional()
  }).strict();
  OmoMemoryRecallLayerSchema = object({
    enabled: boolean2().optional(),
    max_items: number2().int().min(1).max(5).optional(),
    category: string2().min(1).optional(),
    event_caps: OmoMemoryRecallEventCapsLayerSchema.optional(),
    sidecar_max_tokens: number2().int().positive().optional(),
    max_concurrent_wakes: number2().int().positive().optional(),
    tool_budget: number2().int().positive().optional(),
    query_expansion: boolean2().optional()
  }).strict();
  OmoMemoryNudgeLayerSchema = object({
    enabled: boolean2().optional(),
    every_user_turns: number2().int().min(1).optional()
  }).strict();
  OmoMemoryFactsLayerSchema = object({
    enabled: boolean2().optional(),
    debounce_settles: number2().int().min(1).optional(),
    model: string2().min(1).optional()
  }).strict();
  OmoMemoryDreamLayerSchema = object({
    enabled: boolean2().optional(),
    idle_minutes: number2().int().min(0).optional(),
    min_hours_between: number2().int().min(1).optional(),
    shutdown_launch: boolean2().optional(),
    auto_select_max: number2().int().min(1).max(10).optional(),
    auto_select_max_chars: number2().int().min(1e4).optional()
  }).strict();
  OmoMemoryPeopleLayerSchema = object({
    enabled: boolean2().optional(),
    max_entries: number2().int().min(1).max(100).optional(),
    max_entry_chars: number2().int().min(50).max(500).optional()
  }).strict();
  OmoMemorySoulLayerSchema = object({
    edit_notice: boolean2().optional()
  }).strict();
  OmoMemoryWriteNoticeLayerSchema = object({
    enabled: boolean2().optional()
  }).strict();
  OmoMemoryProjectionSchema = object({
    max_entries_per_directory: number2().int().min(0).default(0),
    max_bytes: number2().int().min(0).default(40960)
  }).strict();
  OmoMemoryProjectionLayerSchema = object({
    max_entries_per_directory: number2().int().min(0).optional(),
    max_bytes: number2().int().min(0).optional()
  }).strict();
  OmoMemoryRuntimeSchema = object({
    retention_days: number2().int().min(1).default(7),
    abandoned_journal_days: number2().int().min(1).default(14),
    completions_days: number2().int().min(1).default(30),
    pass_budget_ms: number2().int().min(1).default(60000),
    discard_unreflected_journals: boolean2().default(false),
    max_bytes: number2().int().min(0).default(2 * 1024 * 1024 * 1024)
  }).strict();
  OmoMemoryRuntimeLayerSchema = object({
    retention_days: number2().int().min(1).optional(),
    abandoned_journal_days: number2().int().min(1).optional(),
    completions_days: number2().int().min(1).optional(),
    pass_budget_ms: number2().int().min(1).optional(),
    discard_unreflected_journals: boolean2().optional(),
    max_bytes: number2().int().min(0).optional()
  }).strict();
  OmoMemoryAgentOverridesSchema = object({
    enabled: boolean2().optional(),
    agent: string2().min(1).optional(),
    reflection: OmoMemoryReflectionLayerSchema.omit({ max_concurrent_runs: true }).optional(),
    nudge: OmoMemoryNudgeLayerSchema.optional(),
    facts: OmoMemoryFactsLayerSchema.optional(),
    dream: OmoMemoryDreamLayerSchema.optional(),
    people: OmoMemoryPeopleLayerSchema.optional(),
    agreements: OmoMemoryAgreementsLayerSchema.optional(),
    soul: OmoMemorySoulLayerSchema.optional(),
    write_notice: OmoMemoryWriteNoticeLayerSchema.optional(),
    sync: OmoMemorySyncLayerSchema.optional(),
    search: OmoMemorySearchLayerSchema.optional(),
    recall: OmoMemoryRecallLayerSchema.optional(),
    projection: OmoMemoryProjectionLayerSchema.optional(),
    runtime: OmoMemoryRuntimeLayerSchema.optional(),
    compile_warn_tokens: number2().int().positive().optional()
  }).strict();
  OmoMemoryAutoIdentitySchema = _enum(["path", "git"]);
  OmoMemorySettingsSchema = object({
    enabled: boolean2().default(true),
    agent: string2().min(1).default("auto"),
    auto_identity: OmoMemoryAutoIdentitySchema.default("path"),
    reflection: OmoMemoryReflectionSchema.default({
      enabled: true,
      trigger: { step_count: 25, on_compaction: true },
      merge: "auto",
      category: "quick",
      timeout_minutes: 15,
      max_concurrent_runs: 1,
      sandbox: "auto"
    }),
    nudge: OmoMemoryNudgeSchema.default({ enabled: true, every_user_turns: 10 }),
    facts: OmoMemoryFactsSchema.default({ enabled: true, debounce_settles: 4 }),
    dream: OmoMemoryDreamSchema.default({
      enabled: true,
      idle_minutes: 30,
      min_hours_between: 24,
      shutdown_launch: true,
      auto_select_max: 5,
      auto_select_max_chars: 150000
    }),
    people: OmoMemoryPeopleSchema.default({ enabled: true, max_entries: 40, max_entry_chars: 200 }),
    agreements: OmoMemoryAgreementsSchema.default(OMO_MEMORY_AGREEMENTS_DEFAULTS),
    soul: OmoMemorySoulSchema.default({ edit_notice: true }),
    write_notice: OmoMemoryWriteNoticeSchema.default({ enabled: true }),
    sync: OmoMemorySyncSchema.default({ enabled: true }),
    search: OmoMemorySearchSchema.default({ enabled: true }),
    recall: OmoMemoryRecallSchema.default({
      enabled: true,
      max_items: 2,
      category: "quick",
      event_caps: { tool_args: 400, result_head: 600, assistant: 1500, prompt: 4000 },
      sidecar_max_tokens: 48000,
      max_concurrent_wakes: 2,
      tool_budget: 8,
      query_expansion: false
    }),
    project_scope: OmoMemoryProjectScopeSchema.default({ nudge: true, recall: true }),
    projection: OmoMemoryProjectionSchema.default({ max_entries_per_directory: 0, max_bytes: 40960 }),
    runtime: OmoMemoryRuntimeSchema.default({
      retention_days: 7,
      abandoned_journal_days: 14,
      completions_days: 30,
      pass_budget_ms: 60000,
      discard_unreflected_journals: false,
      max_bytes: 2 * 1024 * 1024 * 1024
    }),
    compile_warn_tokens: number2().int().positive().default(30000),
    agents: record(string2(), OmoMemoryAgentOverridesSchema).default({})
  }).strict();
  OmoMemorySettingsLayerSchema = object({
    enabled: boolean2().optional(),
    agent: string2().min(1).optional(),
    auto_identity: OmoMemoryAutoIdentitySchema.optional(),
    reflection: OmoMemoryReflectionLayerSchema.optional(),
    nudge: OmoMemoryNudgeLayerSchema.optional(),
    facts: OmoMemoryFactsLayerSchema.optional(),
    dream: OmoMemoryDreamLayerSchema.optional(),
    people: OmoMemoryPeopleLayerSchema.optional(),
    agreements: OmoMemoryAgreementsLayerSchema.optional(),
    soul: OmoMemorySoulLayerSchema.optional(),
    write_notice: OmoMemoryWriteNoticeLayerSchema.optional(),
    sync: OmoMemorySyncLayerSchema.optional(),
    search: OmoMemorySearchLayerSchema.optional(),
    recall: OmoMemoryRecallLayerSchema.optional(),
    project_scope: OmoMemoryProjectScopeLayerSchema.optional(),
    projection: OmoMemoryProjectionLayerSchema.optional(),
    runtime: OmoMemoryRuntimeLayerSchema.optional(),
    compile_warn_tokens: number2().int().positive().optional(),
    agents: record(string2(), OmoMemoryAgentOverridesSchema).optional()
  }).strict();
});

// ../../omo-config-core/src/schema/model-catalog.ts
function isRecord5(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
var OmoModelCatalogEntryInputSchema, OmoModelCatalogEntrySchema, OmoModelCatalogSchema, OmoModelCatalogEntryLayerInputSchema, OmoModelCatalogEntryLayerSchema, OmoModelCatalogLayerSchema;
var init_model_catalog = __esm(() => {
  init_zod();
  init_fallback_models();
  init_model_ref();
  OmoModelCatalogEntryInputSchema = object({
    model: string2(),
    reasoning: OmoReasoningSchema.optional(),
    variant: string2().optional(),
    reasoningEffort: OmoReasoningEffortSchema.optional()
  }).strict();
  OmoModelCatalogEntrySchema = preprocess((value) => isRecord5(value) ? normalizeLegacyModelFields(value) : value, OmoModelCatalogEntryInputSchema);
  OmoModelCatalogSchema = record(string2(), OmoModelCatalogEntrySchema);
  OmoModelCatalogEntryLayerInputSchema = OmoModelCatalogEntryInputSchema.partial();
  OmoModelCatalogEntryLayerSchema = preprocess((value) => isRecord5(value) ? normalizeLegacyModelFields(value) : value, OmoModelCatalogEntryLayerInputSchema);
  OmoModelCatalogLayerSchema = record(string2(), OmoModelCatalogEntryLayerSchema);
});

// ../../omo-config-core/src/schema/model-pad.ts
var OmoModelPadLabelsSchema, OmoModelPadSchema;
var init_model_pad = __esm(() => {
  init_zod();
  OmoModelPadLabelsSchema = object({
    daily: string2().optional(),
    geeky: string2().optional(),
    normal: string2().optional(),
    heavy: string2().optional()
  }).strict();
  OmoModelPadSchema = object({
    labels: OmoModelPadLabelsSchema.optional()
  }).strict();
});

// ../../omo-config-core/src/schema/model-profile.ts
function isRecord6(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
var OmoModelProfileInputSchema, OmoModelProfileSchema, OmoModelProfilesSchema, OmoModelProfileLayerInputSchema, OmoModelProfileLayerSchema, OmoModelProfilesLayerSchema;
var init_model_profile = __esm(() => {
  init_zod();
  init_fallback_models();
  OmoModelProfileInputSchema = object({
    display_name: string2().optional(),
    caution: string2().optional(),
    family: _enum(["daily", "geeky"]).optional(),
    tier: _enum(["normal", "heavy"]).optional(),
    models: array(union([string2(), OmoFallbackModelObjectSchema])).optional()
  }).strict();
  OmoModelProfileSchema = preprocess((value) => isRecord6(value) ? normalizeLegacyModelFields(value) : value, OmoModelProfileInputSchema);
  OmoModelProfilesSchema = record(string2(), OmoModelProfileSchema);
  OmoModelProfileLayerInputSchema = OmoModelProfileInputSchema.partial();
  OmoModelProfileLayerSchema = preprocess((value) => isRecord6(value) ? normalizeLegacyModelFields(value) : value, OmoModelProfileLayerInputSchema);
  OmoModelProfilesLayerSchema = record(string2(), OmoModelProfileLayerSchema);
});

// ../../omo-config-core/src/schema/side-panel.ts
function resolveOmoSidePanelSettings(config) {
  return OmoSidePanelSettingsSchema.parse(config.side_panel ?? {});
}
var OmoSidePanelWidthSchema, OmoSidePanelSectionsShape, OmoSidePanelSectionsLayerSchema, OmoSidePanelSectionsSchema, OmoSidePanelSettingsShape, OmoSidePanelSettingsLayerSchema, OmoSidePanelSettingsSchema;
var init_side_panel = __esm(() => {
  init_zod();
  OmoSidePanelWidthSchema = union([number2().int().min(24).max(160), string2().regex(/^(?:1\d|[2-4]\d|50)%$/)]);
  OmoSidePanelSectionsShape = {
    session: boolean2(),
    goal: boolean2(),
    context: boolean2(),
    usage: boolean2(),
    agents: boolean2(),
    tools: boolean2(),
    files: boolean2(),
    memory: boolean2()
  };
  OmoSidePanelSectionsLayerSchema = object(OmoSidePanelSectionsShape).partial().strict();
  OmoSidePanelSectionsSchema = OmoSidePanelSectionsLayerSchema.extend({
    session: boolean2().default(true),
    goal: boolean2().default(true),
    context: boolean2().default(true),
    usage: boolean2().default(false),
    agents: boolean2().default(true),
    tools: boolean2().default(true),
    files: boolean2().default(true),
    memory: boolean2().default(true)
  }).strict();
  OmoSidePanelSettingsShape = {
    enabled: boolean2(),
    width: OmoSidePanelWidthSchema,
    min_columns: number2().int().min(60).max(400),
    clickable: boolean2(),
    usage_poll_seconds: number2().int().min(60).max(3600),
    sections: OmoSidePanelSectionsLayerSchema
  };
  OmoSidePanelSettingsLayerSchema = object(OmoSidePanelSettingsShape).partial().strict();
  OmoSidePanelSettingsSchema = OmoSidePanelSettingsLayerSchema.extend({
    enabled: boolean2().default(false),
    width: OmoSidePanelWidthSchema.default("26%"),
    min_columns: number2().int().min(60).max(400).default(120),
    clickable: boolean2().default(true),
    usage_poll_seconds: number2().int().min(60).max(3600).default(150),
    sections: OmoSidePanelSectionsSchema.default({
      session: true,
      goal: true,
      context: true,
      usage: false,
      agents: true,
      tools: true,
      files: true,
      memory: true
    })
  }).strict();
});

// ../../omo-config-core/src/schema/task.ts
import { availableParallelism } from "node:os";
function resolveOmoTaskSettings(input, resolveParallelism = availableParallelism) {
  const record2 = record(string2(), unknown()).parse(input);
  return OmoTaskSettingsSchema.parse({
    ...record2,
    residency_max_children: record2["residency_max_children"] ?? DEFAULT_RESIDENCY_MAX_CHILDREN,
    global_concurrency: record2["global_concurrency"] ?? Math.max(8, resolveParallelism() * 2)
  });
}
var DEFAULT_RESIDENCY_MAX_CHILDREN = "unlimited", ResidencyMaxChildrenInputSchema, OmoTaskWaitSchema, OmoTaskTeamSettingsSchema, OmoTaskWarningsSchema, IsolationBackendKindSchema, OmoTaskIsolationSchema, isolationDefaults, OmoTaskIsolationLayerSchema, OmoTaskDagSettingsSchema, OmoTaskSettingsSchema, OmoTaskDagSettingsLayerSchema, OmoTaskWaitLayerSchema, OmoTaskTeamSettingsLayerSchema, OmoTaskWarningsLayerSchema, OmoTaskSettingsLayerSchema;
var init_task = __esm(() => {
  init_zod();
  ResidencyMaxChildrenInputSchema = union([number2().int().nonnegative(), literal("unlimited")]);
  OmoTaskWaitSchema = object({
    min_ms: number2().int().positive().default(5000),
    default_ms: number2().int().positive().default(60000),
    max_ms: number2().int().positive().default(600000)
  }).strict();
  OmoTaskTeamSettingsSchema = object({
    max_members: number2().int().min(1).max(8).default(8),
    max_parallel_members: number2().int().min(1).max(8).default(4),
    max_wall_clock_minutes: number2().int().positive().default(120)
  }).strict();
  OmoTaskWarningsSchema = object({
    unavailable_categories: boolean2().default(true)
  }).strict();
  IsolationBackendKindSchema = _enum([
    "auto",
    "apfs",
    "btrfs",
    "zfs",
    "reflink",
    "overlayfs",
    "block-clone",
    "rcopy"
  ]);
  OmoTaskIsolationSchema = object({
    enabled: boolean2().default(false),
    backend: IsolationBackendKindSchema.default("auto"),
    apply: boolean2().default(true),
    merge: _enum(["patch", "branch"]).default("patch"),
    commits: _enum(["generic", "ai"]).default("generic")
  }).strict();
  isolationDefaults = OmoTaskIsolationSchema.parse({});
  OmoTaskIsolationLayerSchema = object({
    enabled: boolean2().optional(),
    backend: IsolationBackendKindSchema.optional(),
    apply: boolean2().optional(),
    merge: _enum(["patch", "branch"]).optional(),
    commits: _enum(["generic", "ai"]).optional()
  }).strict();
  OmoTaskDagSettingsSchema = object({
    max_nodes_per_run: number2().int().positive().default(64),
    max_runs_per_session: number2().int().positive().default(16),
    subscriber_ring: number2().int().positive().default(1000),
    heartbeat_ms: number2().int().positive().default(15000),
    history_default_limit: number2().int().positive().default(256),
    history_max_limit: number2().int().positive().default(1000),
    retention_days: number2().int().positive().default(7),
    max_prompt_bytes: number2().int().positive().default(262144)
  }).strict();
  OmoTaskSettingsSchema = object({
    isolation: OmoTaskIsolationSchema.default(isolationDefaults),
    default_execution_mode: _enum(["auto", "in-process", "process"]).default("auto"),
    process_runner: _enum(["host", "child-process"]).default("host"),
    host_engine_policy: _enum(["upgrade", "fallback"]).default("upgrade"),
    host_idle_exit_ms: number2().int().positive().optional(),
    host_shard_prewarm: _enum(["off", "intent", "first-turn", "session-start"]).default("intent"),
    default_concurrency: number2().int().nonnegative().default(5),
    global_concurrency: number2().int().nonnegative().default(8),
    provider_concurrency: record(string2(), number2().int().nonnegative()).optional(),
    model_concurrency: record(string2(), number2().int().nonnegative()).optional(),
    max_depth: number2().int().nonnegative().default(1),
    allowedProviders: array(string2().trim().min(1)).optional(),
    residency_max_children: ResidencyMaxChildrenInputSchema.default(DEFAULT_RESIDENCY_MAX_CHILDREN),
    resident_idle_timeout_ms: number2().int().positive().max(Number.MAX_SAFE_INTEGER).default(900000),
    ttl_ms: number2().int().positive().default(86400000),
    state_dir: string2().optional(),
    reattach_on_reconcile: boolean2().optional(),
    resume_children: boolean2().default(true),
    warnings: OmoTaskWarningsSchema.default({ unavailable_categories: true }),
    wait: OmoTaskWaitSchema.default({ min_ms: 5000, default_ms: 60000, max_ms: 600000 }),
    team: OmoTaskTeamSettingsSchema.default({
      max_members: 8,
      max_parallel_members: 4,
      max_wall_clock_minutes: 120
    }),
    dag: OmoTaskDagSettingsSchema.optional()
  }).strict();
  OmoTaskDagSettingsLayerSchema = object({
    max_nodes_per_run: number2().int().positive().optional(),
    max_runs_per_session: number2().int().positive().optional(),
    subscriber_ring: number2().int().positive().optional(),
    heartbeat_ms: number2().int().positive().optional(),
    history_default_limit: number2().int().positive().optional(),
    history_max_limit: number2().int().positive().optional(),
    retention_days: number2().int().positive().optional(),
    max_prompt_bytes: number2().int().positive().optional()
  }).strict();
  OmoTaskWaitLayerSchema = object({
    min_ms: number2().int().positive().optional(),
    default_ms: number2().int().positive().optional(),
    max_ms: number2().int().positive().optional()
  }).strict();
  OmoTaskTeamSettingsLayerSchema = object({
    max_members: number2().int().min(1).max(8).optional(),
    max_parallel_members: number2().int().min(1).max(8).optional(),
    max_wall_clock_minutes: number2().int().positive().optional()
  }).strict();
  OmoTaskWarningsLayerSchema = object({
    unavailable_categories: boolean2().optional()
  }).strict();
  OmoTaskSettingsLayerSchema = object({
    isolation: OmoTaskIsolationLayerSchema.optional(),
    default_execution_mode: _enum(["auto", "in-process", "process"]).optional(),
    process_runner: _enum(["host", "child-process"]).optional(),
    host_engine_policy: _enum(["upgrade", "fallback"]).optional(),
    host_idle_exit_ms: number2().int().positive().optional(),
    host_shard_prewarm: _enum(["off", "intent", "first-turn", "session-start"]).optional(),
    default_concurrency: number2().int().nonnegative().optional(),
    global_concurrency: number2().int().nonnegative().optional(),
    provider_concurrency: record(string2(), number2().int().nonnegative()).optional(),
    model_concurrency: record(string2(), number2().int().nonnegative()).optional(),
    max_depth: number2().int().nonnegative().optional(),
    allowedProviders: array(string2().trim().min(1)).optional(),
    residency_max_children: ResidencyMaxChildrenInputSchema.optional(),
    resident_idle_timeout_ms: number2().int().positive().max(Number.MAX_SAFE_INTEGER).optional(),
    ttl_ms: number2().int().positive().optional(),
    state_dir: string2().optional(),
    reattach_on_reconcile: boolean2().optional(),
    resume_children: boolean2().optional(),
    warnings: OmoTaskWarningsLayerSchema.optional(),
    wait: OmoTaskWaitLayerSchema.optional(),
    team: OmoTaskTeamSettingsLayerSchema.optional(),
    dag: OmoTaskDagSettingsLayerSchema.optional()
  }).strict();
});

// ../../omo-config-core/src/schema/team.ts
var OmoTeamMemberBaseSchema, OmoTeamCategoryMemberSchema, OmoTeamSubagentMemberSchema, OmoTeamMemberSchema, OmoTeamSpecBaseSchema, OmoTeamSpecSchema, OmoTeamSpecLayerSchema, OmoTeamsConfigSchema, OmoTeamsConfigLayerSchema;
var init_team = __esm(() => {
  init_zod();
  OmoTeamMemberBaseSchema = object({
    name: string2().min(1).regex(/^[a-z0-9-]+$/),
    cwd: string2().optional(),
    worktreePath: string2().optional(),
    subscriptions: array(string2()).optional(),
    backendType: _enum(["in-process", "tmux"]).default("in-process"),
    color: string2().optional(),
    isActive: boolean2().default(true)
  }).strict();
  OmoTeamCategoryMemberSchema = OmoTeamMemberBaseSchema.extend({
    kind: literal("category"),
    category: string2().min(1),
    prompt: string2().min(1)
  });
  OmoTeamSubagentMemberSchema = OmoTeamMemberBaseSchema.extend({
    kind: literal("subagent_type"),
    subagent_type: string2().min(1),
    prompt: string2().optional()
  });
  OmoTeamMemberSchema = discriminatedUnion("kind", [
    OmoTeamCategoryMemberSchema,
    OmoTeamSubagentMemberSchema
  ]);
  OmoTeamSpecBaseSchema = object({
    version: literal(1).default(1),
    name: string2().min(1).regex(/^[a-z0-9-]+$/).optional(),
    description: string2().optional(),
    createdAt: number2().int().positive().optional(),
    leadAgentId: string2().optional(),
    teamAllowedPaths: array(string2()).optional(),
    sessionPermission: string2().optional(),
    members: array(OmoTeamMemberSchema).min(1).max(8)
  }).strict();
  OmoTeamSpecSchema = OmoTeamSpecBaseSchema.superRefine((teamSpec, ctx) => {
    if (teamSpec.leadAgentId === undefined && teamSpec.members.length > 1) {
      ctx.addIssue({
        code: "custom",
        message: "leadAgentId required when a team has multiple members",
        path: ["leadAgentId"]
      });
    }
  });
  OmoTeamSpecLayerSchema = OmoTeamSpecBaseSchema.partial();
  OmoTeamsConfigSchema = record(string2(), OmoTeamSpecSchema);
  OmoTeamsConfigLayerSchema = record(string2(), OmoTeamSpecLayerSchema);
});

// ../../omo-config-core/src/schema/telemetry.ts
function isOmoTelemetryEnabled(config) {
  return config.telemetry?.enabled ?? true;
}
var OmoTelemetrySettingsShape, OmoTelemetrySettingsLayerSchema, OmoTelemetrySettingsSchema, TELEMETRY_HARNESS_SUPPORT;
var init_telemetry = __esm(() => {
  init_zod();
  OmoTelemetrySettingsShape = {
    enabled: boolean2(),
    rawTurnSampleRate: number2().min(0).max(1)
  };
  OmoTelemetrySettingsLayerSchema = object(OmoTelemetrySettingsShape).partial().strict();
  OmoTelemetrySettingsSchema = OmoTelemetrySettingsLayerSchema.extend({
    enabled: boolean2().default(true)
  }).strict();
  TELEMETRY_HARNESS_SUPPORT = {
    "telemetry.enabled": ["native", "opencode", "codex"],
    "telemetry.rawTurnSampleRate": ["native"]
  };
});

// ../../omo-config-core/src/schema/device-service.ts
function isOmoDeviceServiceEnabled(config) {
  return config.device_service?.enabled ?? true;
}
var OmoDeviceServiceSettingsShape, OmoDeviceServiceSettingsLayerSchema, OmoDeviceServiceSettingsSchema;
var init_device_service = __esm(() => {
  init_zod();
  OmoDeviceServiceSettingsShape = {
    enabled: boolean2()
  };
  OmoDeviceServiceSettingsLayerSchema = object(OmoDeviceServiceSettingsShape).partial().strict();
  OmoDeviceServiceSettingsSchema = OmoDeviceServiceSettingsLayerSchema.extend({
    enabled: boolean2().default(true)
  }).strict();
});

// ../../omo-config-core/src/schema/format-on-mutation.ts
var mode, languages, OmoFormatOnMutationLayerSchema, OmoFormatOnMutationSchema;
var init_format_on_mutation = __esm(() => {
  init_zod();
  mode = _enum(["off", "best-effort", "required"]);
  languages = record(string2(), boolean2()).optional();
  OmoFormatOnMutationLayerSchema = object({
    mode: mode.optional(),
    languages,
    maxFileBytes: number2().int().positive().optional(),
    timeoutMs: number2().int().positive().optional()
  }).strict();
  OmoFormatOnMutationSchema = OmoFormatOnMutationLayerSchema.extend({
    mode: mode.default("best-effort"),
    maxFileBytes: number2().int().positive().default(1048576),
    timeoutMs: number2().int().positive().default(3000)
  }).strict();
});

// ../../omo-config-core/src/schema/provenance.ts
var OmoProvenanceSettingsSchema;
var init_provenance = __esm(() => {
  init_zod();
  OmoProvenanceSettingsSchema = object({
    workspaces: array(object({
      name: string2().trim().min(1).regex(/\S/),
      git_owners: array(string2().trim().min(1).regex(/\S/)).optional(),
      paths: array(string2().trim().min(1).regex(/\S/)).optional()
    }).strict()).optional()
  }).strict();
});

// ../../omo-config-core/src/schema/session-wake.ts
function resolveSessionWakeSettings(config) {
  return {
    sameDevice: config.session_wake?.same_device ?? true,
    wakeLimit: config.session_wake?.wake_limit ?? 0
  };
}
var OmoSessionWakeSettingsSchema;
var init_session_wake = __esm(() => {
  init_zod();
  OmoSessionWakeSettingsSchema = object({
    same_device: boolean2().optional(),
    wake_limit: number2().int().min(0).optional()
  }).strict();
});

// ../../omo-config-core/src/schema/operator-alerts.ts
function resolveErrorStreakSettings(config) {
  const streak = config.operator_alerts?.error_streak;
  return {
    threshold: streak?.threshold ?? ERROR_STREAK_DEFAULT_THRESHOLD,
    realertMs: (streak?.realert_minutes ?? ERROR_STREAK_DEFAULT_REALERT_MINUTES) * 60000,
    threads: [...new Set(streak?.threads ?? [])],
    webhookUrlEnv: streak?.webhook_url_env
  };
}
var OmoOperatorAlertsSettingsSchema, ERROR_STREAK_DEFAULT_THRESHOLD = 10, ERROR_STREAK_DEFAULT_REALERT_MINUTES = 60;
var init_operator_alerts = __esm(() => {
  init_zod();
  OmoOperatorAlertsSettingsSchema = object({
    error_streak: object({
      threshold: number2().int().min(1).optional(),
      realert_minutes: number2().min(0).optional(),
      threads: array(string2().trim().min(1)).optional(),
      webhook_url_env: string2().regex(/^[A-Za-z_][A-Za-z0-9_]*$/).optional()
    }).strict().optional()
  }).strict();
});

// ../../omo-config-core/src/schema/config.ts
var OmoOpenCodeHarnessConfigSchema, OmoDisabledSkillsSchema, OmoEnabledSkillsSchema, OmoExcludedModelsSchema, OmoTypedHarnessConfigSchema, OmoConfigProfileSchema, OmoConfigSchema, OmoConfigLayerSchema;
var init_config = __esm(() => {
  init_zod();
  init_agent();
  init_category();
  init_computer();
  init_git_master();
  init_keyword_detector();
  init_github_cli_reminder();
  init_evidence();
  init_harness();
  init_memory();
  init_model_catalog();
  init_model_pad();
  init_model_profile();
  init_side_panel();
  init_task();
  init_team();
  init_telemetry();
  init_device_service();
  init_format_on_mutation();
  init_provenance();
  init_session_wake();
  init_operator_alerts();
  OmoOpenCodeHarnessConfigSchema = record(string2(), unknown());
  OmoDisabledSkillsSchema = array(string2());
  OmoEnabledSkillsSchema = array(string2());
  OmoExcludedModelsSchema = array(string2());
  OmoTypedHarnessConfigSchema = object({
    provenance: OmoProvenanceSettingsSchema.optional(),
    session_wake: OmoSessionWakeSettingsSchema.optional(),
    operator_alerts: OmoOperatorAlertsSettingsSchema.optional(),
    formatOnMutation: OmoFormatOnMutationLayerSchema.optional(),
    categories: OmoCategoriesConfigSchema.optional(),
    agents: OmoAgentsConfigSchema.optional(),
    git_master: OmoGitMasterSettingsLayerSchema.optional(),
    task: OmoTaskSettingsLayerSchema.optional(),
    teams: OmoTeamsConfigLayerSchema.optional(),
    models: OmoModelCatalogLayerSchema.optional(),
    model_profiles: OmoModelProfilesLayerSchema.optional(),
    model_profile: string2().optional(),
    model_pad: OmoModelPadSchema.optional(),
    memory: OmoMemorySettingsLayerSchema.optional(),
    telemetry: OmoTelemetrySettingsLayerSchema.optional(),
    device_service: OmoDeviceServiceSettingsLayerSchema.optional(),
    side_panel: OmoSidePanelSettingsLayerSchema.optional(),
    computer: OmoComputerSettingsLayerSchema.optional(),
    disabled_skills: OmoDisabledSkillsSchema.optional(),
    enabled_skills: OmoEnabledSkillsSchema.optional(),
    keyword_detector: OmoKeywordDetectorSettingsSchema.optional(),
    github_cli_reminder: OmoGithubCliReminderSettingsSchema.optional(),
    evidence: OmoEvidenceSettingsSchema.optional(),
    exclude_models: OmoExcludedModelsSchema.optional()
  }).strict();
  OmoConfigProfileSchema = object({
    provenance: OmoProvenanceSettingsSchema.optional(),
    session_wake: OmoSessionWakeSettingsSchema.optional(),
    operator_alerts: OmoOperatorAlertsSettingsSchema.optional(),
    formatOnMutation: OmoFormatOnMutationLayerSchema.optional(),
    categories: OmoCategoriesConfigSchema.optional(),
    agents: OmoAgentsConfigSchema.optional(),
    git_master: OmoGitMasterSettingsLayerSchema.optional(),
    task: OmoTaskSettingsLayerSchema.optional(),
    teams: OmoTeamsConfigLayerSchema.optional(),
    models: OmoModelCatalogLayerSchema.optional(),
    model_profiles: OmoModelProfilesLayerSchema.optional(),
    model_profile: string2().optional(),
    model_pad: OmoModelPadSchema.optional(),
    memory: OmoMemorySettingsLayerSchema.optional(),
    telemetry: OmoTelemetrySettingsLayerSchema.optional(),
    device_service: OmoDeviceServiceSettingsLayerSchema.optional(),
    side_panel: OmoSidePanelSettingsLayerSchema.optional(),
    computer: OmoComputerSettingsLayerSchema.optional(),
    disabled_skills: OmoDisabledSkillsSchema.optional(),
    enabled_skills: OmoEnabledSkillsSchema.optional(),
    keyword_detector: OmoKeywordDetectorSettingsSchema.optional(),
    github_cli_reminder: OmoGithubCliReminderSettingsSchema.optional(),
    evidence: OmoEvidenceSettingsSchema.optional(),
    exclude_models: OmoExcludedModelsSchema.optional(),
    "[opencode]": OmoOpenCodeHarnessConfigSchema.optional(),
    "[native]": OmoTypedHarnessConfigSchema.optional(),
    "[senpi]": OmoTypedHarnessConfigSchema.optional(),
    "[codex]": OmoTypedHarnessConfigSchema.optional()
  }).strict();
  OmoConfigSchema = object({
    provenance: OmoProvenanceSettingsSchema.optional(),
    session_wake: OmoSessionWakeSettingsSchema.optional(),
    operator_alerts: OmoOperatorAlertsSettingsSchema.optional(),
    formatOnMutation: OmoFormatOnMutationSchema.optional(),
    $schema: string2().optional(),
    categories: OmoCategoriesConfigSchema.optional(),
    agents: OmoAgentsConfigSchema.optional(),
    git_master: OmoGitMasterSettingsSchema.optional(),
    task: OmoTaskSettingsSchema.optional(),
    teams: OmoTeamsConfigSchema.optional(),
    models: OmoModelCatalogSchema.optional(),
    model_profiles: OmoModelProfilesSchema.optional(),
    model_profile: string2().optional(),
    model_pad: OmoModelPadSchema.optional(),
    memory: OmoMemorySettingsSchema.optional(),
    telemetry: OmoTelemetrySettingsSchema.optional(),
    device_service: OmoDeviceServiceSettingsSchema.optional(),
    side_panel: OmoSidePanelSettingsSchema.optional(),
    computer: OmoComputerSettingsSchema.optional(),
    disabled_skills: OmoDisabledSkillsSchema.optional(),
    enabled_skills: OmoEnabledSkillsSchema.optional(),
    keyword_detector: OmoKeywordDetectorSettingsSchema.optional(),
    github_cli_reminder: OmoGithubCliReminderSettingsSchema.optional(),
    evidence: OmoEvidenceSettingsSchema.optional(),
    exclude_models: OmoExcludedModelsSchema.optional(),
    "[opencode]": OmoOpenCodeHarnessConfigSchema.optional(),
    "[native]": OmoTypedHarnessConfigSchema.optional(),
    "[senpi]": OmoTypedHarnessConfigSchema.optional(),
    "[codex]": OmoTypedHarnessConfigSchema.optional(),
    profiles: record(string2(), OmoConfigProfileSchema).default({}),
    _migrations: array(string2()).optional(),
    legacy_migrations: record(string2(), unknown()).optional()
  }).strict();
  OmoConfigLayerSchema = object({
    provenance: OmoProvenanceSettingsSchema.optional(),
    session_wake: OmoSessionWakeSettingsSchema.optional(),
    operator_alerts: OmoOperatorAlertsSettingsSchema.optional(),
    formatOnMutation: OmoFormatOnMutationLayerSchema.optional(),
    $schema: string2().optional(),
    categories: OmoCategoriesConfigSchema.optional(),
    agents: OmoAgentsConfigSchema.optional(),
    git_master: OmoGitMasterSettingsLayerSchema.optional(),
    task: OmoTaskSettingsLayerSchema.optional(),
    teams: OmoTeamsConfigLayerSchema.optional(),
    models: OmoModelCatalogLayerSchema.optional(),
    model_profiles: OmoModelProfilesLayerSchema.optional(),
    model_profile: string2().optional(),
    model_pad: OmoModelPadSchema.optional(),
    memory: OmoMemorySettingsLayerSchema.optional(),
    telemetry: OmoTelemetrySettingsLayerSchema.optional(),
    device_service: OmoDeviceServiceSettingsLayerSchema.optional(),
    side_panel: OmoSidePanelSettingsLayerSchema.optional(),
    computer: OmoComputerSettingsLayerSchema.optional(),
    disabled_skills: OmoDisabledSkillsSchema.optional(),
    enabled_skills: OmoEnabledSkillsSchema.optional(),
    keyword_detector: OmoKeywordDetectorSettingsSchema.optional(),
    github_cli_reminder: OmoGithubCliReminderSettingsSchema.optional(),
    evidence: OmoEvidenceSettingsSchema.optional(),
    exclude_models: OmoExcludedModelsSchema.optional(),
    "[opencode]": OmoOpenCodeHarnessConfigSchema.optional(),
    "[native]": OmoTypedHarnessConfigSchema.optional(),
    "[senpi]": OmoTypedHarnessConfigSchema.optional(),
    "[codex]": OmoTypedHarnessConfigSchema.optional(),
    profiles: record(string2(), OmoConfigProfileSchema).optional(),
    _migrations: array(string2()).optional(),
    legacy_migrations: record(string2(), unknown()).optional()
  }).strict();
});

// ../../omo-config-core/src/schema/legacy-category-names.ts
function canonicalCategoryName(name) {
  return Object.hasOwn(LEGACY_CATEGORY_NAME_ALIASES, name) ? LEGACY_CATEGORY_NAME_ALIASES[name] ?? name : name;
}
function isRecord7(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function joinPath(path, segment) {
  return [...path, segment].join(".");
}
function canonicalizeCategoriesRecord(categories, path, renames) {
  const result = {};
  for (const [name, definition] of Object.entries(categories)) {
    const canonical = canonicalCategoryName(name);
    if (canonical === name) {
      result[name] = definition;
      continue;
    }
    const dropped = Object.hasOwn(categories, canonical) || Object.hasOwn(result, canonical);
    renames.push({ canonical, dropped, legacy: name, path: joinPath(path, name) });
    if (!dropped)
      result[canonical] = definition;
  }
  return result;
}
function canonicalizeValue(value, path, renames) {
  if (Array.isArray(value)) {
    return value.map((entry, index) => canonicalizeValue(entry, [...path, String(index)], renames));
  }
  if (!isRecord7(value))
    return value;
  const result = {};
  for (const [key, entry] of Object.entries(value)) {
    if (key === "categories" && isRecord7(entry)) {
      result[key] = canonicalizeCategoriesRecord(entry, [...path, key], renames);
      continue;
    }
    if (key === "category" && typeof entry === "string") {
      const canonical = canonicalCategoryName(entry);
      if (canonical !== entry) {
        renames.push({ canonical, dropped: false, legacy: entry, path: joinPath(path, key) });
      }
      result[key] = canonical;
      continue;
    }
    result[key] = canonicalizeValue(entry, [...path, key], renames);
  }
  return result;
}
function canonicalizeLegacyCategoryNames(document) {
  const renames = [];
  const canonicalized = isRecord7(document) ? canonicalizeValue(document, [], renames) : {};
  return { document: canonicalized, renames };
}
function hasLegacyCategoryNames(document) {
  return canonicalizeLegacyCategoryNames(document).renames.length > 0;
}
var LEGACY_CATEGORY_NAME_ALIASES;
var init_legacy_category_names = __esm(() => {
  LEGACY_CATEGORY_NAME_ALIASES = {
    artistry: "visual-engineering",
    "deep-low": "deep",
    "deep-high": "deep",
    git: "quick",
    ultrabrain: "deep",
    writing: "unspecified-low"
  };
});

// ../../omo-config-core/src/schema/legacy-harness-names.ts
function canonicalHarnessName(name) {
  return Object.hasOwn(OMO_CONFIG_LEGACY_HARNESS_ALIASES, name) ? OMO_CONFIG_LEGACY_HARNESS_ALIASES[name] ?? name : name;
}
function harnessBlockKey(harness) {
  return `[${harness}]`;
}
function legacyHarnessOfBlockKey(key) {
  if (!key.startsWith("[") || !key.endsWith("]"))
    return;
  const harness = key.slice(1, -1);
  return Object.hasOwn(OMO_CONFIG_LEGACY_HARNESS_ALIASES, harness) ? harness : undefined;
}
function isRecord8(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function canonicalizeBlocksIn(container, path, renames) {
  const result = {};
  for (const [key, value] of Object.entries(container)) {
    const legacyHarness = legacyHarnessOfBlockKey(key);
    if (legacyHarness === undefined) {
      result[key] = value;
      continue;
    }
    const canonical = harnessBlockKey(canonicalHarnessName(legacyHarness));
    const dropped = Object.hasOwn(container, canonical);
    renames.push({ canonical, dropped, legacy: key, path: [...path, key].join(".") });
    if (!dropped)
      result[canonical] = value;
  }
  return result;
}
function canonicalizeLegacyHarnessBlocks(document) {
  if (!isRecord8(document))
    return { document: {}, renames: [] };
  const renames = [];
  const canonicalized = canonicalizeBlocksIn(document, [], renames);
  const profiles = canonicalized["profiles"];
  if (isRecord8(profiles)) {
    const canonicalProfiles = {};
    for (const [name, profile] of Object.entries(profiles)) {
      canonicalProfiles[name] = isRecord8(profile) ? canonicalizeBlocksIn(profile, ["profiles", name], renames) : profile;
    }
    canonicalized["profiles"] = canonicalProfiles;
  }
  return { document: canonicalized, renames };
}
function hasLegacyHarnessBlocks(document) {
  return canonicalizeLegacyHarnessBlocks(document).renames.length > 0;
}
var init_legacy_harness_names = __esm(() => {
  init_harness();
});

// ../../omo-config-core/src/schema/eager.ts
var exports_eager = {};
__export(exports_eager, {
  COMPUTER_HARNESS_SUPPORT: () => COMPUTER_HARNESS_SUPPORT,
  GIT_MASTER_HARNESS_SUPPORT: () => GIT_MASTER_HARNESS_SUPPORT,
  HARNESS_IDS: () => HARNESS_IDS,
  IsolationBackendKindSchema: () => IsolationBackendKindSchema,
  LEGACY_CATEGORY_NAME_ALIASES: () => LEGACY_CATEGORY_NAME_ALIASES,
  OMO_CONFIG_HARNESS_IDS: () => OMO_CONFIG_HARNESS_IDS,
  OMO_CONFIG_LEGACY_HARNESS_ALIASES: () => OMO_CONFIG_LEGACY_HARNESS_ALIASES,
  OMO_CONFIG_LEGACY_HARNESS_IDS: () => OMO_CONFIG_LEGACY_HARNESS_IDS,
  OMO_MEMORY_AGREEMENTS_DEFAULTS: () => OMO_MEMORY_AGREEMENTS_DEFAULTS,
  OmoAgentDefSchema: () => OmoAgentDefSchema,
  OmoAgentModelEntrySchema: () => OmoAgentModelEntrySchema,
  OmoAgentPermissionSchema: () => OmoAgentPermissionSchema,
  OmoAgentsConfigSchema: () => OmoAgentsConfigSchema,
  OmoCategoriesConfigSchema: () => OmoCategoriesConfigSchema,
  OmoCategoryConfigObjectSchema: () => OmoCategoryConfigObjectSchema,
  OmoCategoryConfigSchema: () => OmoCategoryConfigSchema,
  OmoComputerSettingsLayerSchema: () => OmoComputerSettingsLayerSchema,
  OmoComputerSettingsSchema: () => OmoComputerSettingsSchema,
  OmoConfigLayerSchema: () => OmoConfigLayerSchema,
  OmoConfigProfileSchema: () => OmoConfigProfileSchema,
  OmoConfigSchema: () => OmoConfigSchema,
  OmoDeviceServiceSettingsLayerSchema: () => OmoDeviceServiceSettingsLayerSchema,
  OmoDeviceServiceSettingsSchema: () => OmoDeviceServiceSettingsSchema,
  OmoDisabledSkillsSchema: () => OmoDisabledSkillsSchema,
  OmoEvidenceSettingsSchema: () => OmoEvidenceSettingsSchema,
  OmoExcludedModelsSchema: () => OmoExcludedModelsSchema,
  OmoFallbackModelObjectSchema: () => OmoFallbackModelObjectSchema,
  OmoFallbackModelsSchema: () => OmoFallbackModelsSchema,
  OmoFormatOnMutationLayerSchema: () => OmoFormatOnMutationLayerSchema,
  OmoFormatOnMutationSchema: () => OmoFormatOnMutationSchema,
  OmoGitMasterSettingsLayerSchema: () => OmoGitMasterSettingsLayerSchema,
  OmoGitMasterSettingsSchema: () => OmoGitMasterSettingsSchema,
  OmoGithubCliReminderSettingsSchema: () => OmoGithubCliReminderSettingsSchema,
  OmoHarnessIdSchema: () => OmoHarnessIdSchema,
  OmoKeywordDetectorSettingsSchema: () => OmoKeywordDetectorSettingsSchema,
  OmoMemoryAgentOverridesSchema: () => OmoMemoryAgentOverridesSchema,
  OmoMemoryAgreementsLayerSchema: () => OmoMemoryAgreementsLayerSchema,
  OmoMemoryAgreementsSchema: () => OmoMemoryAgreementsSchema,
  OmoMemoryAutoIdentitySchema: () => OmoMemoryAutoIdentitySchema,
  OmoMemoryDreamLayerSchema: () => OmoMemoryDreamLayerSchema,
  OmoMemoryDreamSchema: () => OmoMemoryDreamSchema,
  OmoMemoryFactsLayerSchema: () => OmoMemoryFactsLayerSchema,
  OmoMemoryFactsSchema: () => OmoMemoryFactsSchema,
  OmoMemoryNudgeLayerSchema: () => OmoMemoryNudgeLayerSchema,
  OmoMemoryNudgeSchema: () => OmoMemoryNudgeSchema,
  OmoMemoryPeopleLayerSchema: () => OmoMemoryPeopleLayerSchema,
  OmoMemoryPeopleSchema: () => OmoMemoryPeopleSchema,
  OmoMemoryProjectScopeLayerSchema: () => OmoMemoryProjectScopeLayerSchema,
  OmoMemoryProjectScopeSchema: () => OmoMemoryProjectScopeSchema,
  OmoMemoryProjectionLayerSchema: () => OmoMemoryProjectionLayerSchema,
  OmoMemoryProjectionSchema: () => OmoMemoryProjectionSchema,
  OmoMemoryRecallEventCapsLayerSchema: () => OmoMemoryRecallEventCapsLayerSchema,
  OmoMemoryRecallEventCapsSchema: () => OmoMemoryRecallEventCapsSchema,
  OmoMemoryRecallLayerSchema: () => OmoMemoryRecallLayerSchema,
  OmoMemoryRecallSchema: () => OmoMemoryRecallSchema,
  OmoMemoryReflectionLayerSchema: () => OmoMemoryReflectionLayerSchema,
  OmoMemoryReflectionSchema: () => OmoMemoryReflectionSchema,
  OmoMemoryReflectionTriggerLayerSchema: () => OmoMemoryReflectionTriggerLayerSchema,
  OmoMemoryReflectionTriggerSchema: () => OmoMemoryReflectionTriggerSchema,
  OmoMemorySearchLayerSchema: () => OmoMemorySearchLayerSchema,
  OmoMemorySearchSchema: () => OmoMemorySearchSchema,
  OmoMemorySettingsLayerSchema: () => OmoMemorySettingsLayerSchema,
  OmoMemorySettingsSchema: () => OmoMemorySettingsSchema,
  OmoMemorySoulLayerSchema: () => OmoMemorySoulLayerSchema,
  OmoMemorySoulSchema: () => OmoMemorySoulSchema,
  OmoMemorySyncLayerSchema: () => OmoMemorySyncLayerSchema,
  OmoMemorySyncSchema: () => OmoMemorySyncSchema,
  OmoMemoryWriteNoticeLayerSchema: () => OmoMemoryWriteNoticeLayerSchema,
  OmoMemoryWriteNoticeSchema: () => OmoMemoryWriteNoticeSchema,
  OmoModelCatalogEntryLayerSchema: () => OmoModelCatalogEntryLayerSchema,
  OmoModelCatalogEntrySchema: () => OmoModelCatalogEntrySchema,
  OmoModelCatalogLayerSchema: () => OmoModelCatalogLayerSchema,
  OmoModelCatalogSchema: () => OmoModelCatalogSchema,
  OmoModelPadSchema: () => OmoModelPadSchema,
  OmoModelProfileLayerSchema: () => OmoModelProfileLayerSchema,
  OmoModelProfileSchema: () => OmoModelProfileSchema,
  OmoModelProfilesLayerSchema: () => OmoModelProfilesLayerSchema,
  OmoModelProfilesSchema: () => OmoModelProfilesSchema,
  OmoModelRefObjectSchema: () => OmoModelRefObjectSchema,
  OmoModelRefSchema: () => OmoModelRefSchema,
  OmoOpenCodeHarnessConfigSchema: () => OmoOpenCodeHarnessConfigSchema,
  OmoOperatorAlertsSettingsSchema: () => OmoOperatorAlertsSettingsSchema,
  OmoProvenanceSettingsSchema: () => OmoProvenanceSettingsSchema,
  OmoReasoningEffortSchema: () => OmoReasoningEffortSchema,
  OmoReasoningSchema: () => OmoReasoningSchema,
  OmoSessionWakeSettingsSchema: () => OmoSessionWakeSettingsSchema,
  OmoSidePanelSectionsLayerSchema: () => OmoSidePanelSectionsLayerSchema,
  OmoSidePanelSectionsSchema: () => OmoSidePanelSectionsSchema,
  OmoSidePanelSettingsLayerSchema: () => OmoSidePanelSettingsLayerSchema,
  OmoSidePanelSettingsSchema: () => OmoSidePanelSettingsSchema,
  OmoTaskDagSettingsLayerSchema: () => OmoTaskDagSettingsLayerSchema,
  OmoTaskDagSettingsSchema: () => OmoTaskDagSettingsSchema,
  OmoTaskIsolationLayerSchema: () => OmoTaskIsolationLayerSchema,
  OmoTaskIsolationSchema: () => OmoTaskIsolationSchema,
  OmoTaskSettingsLayerSchema: () => OmoTaskSettingsLayerSchema,
  OmoTaskSettingsSchema: () => OmoTaskSettingsSchema,
  OmoTaskTeamSettingsLayerSchema: () => OmoTaskTeamSettingsLayerSchema,
  OmoTaskTeamSettingsSchema: () => OmoTaskTeamSettingsSchema,
  OmoTaskWaitLayerSchema: () => OmoTaskWaitLayerSchema,
  OmoTaskWaitSchema: () => OmoTaskWaitSchema,
  OmoTaskWarningsLayerSchema: () => OmoTaskWarningsLayerSchema,
  OmoTaskWarningsSchema: () => OmoTaskWarningsSchema,
  OmoTeamCategoryMemberSchema: () => OmoTeamCategoryMemberSchema,
  OmoTeamMemberSchema: () => OmoTeamMemberSchema,
  OmoTeamSpecLayerSchema: () => OmoTeamSpecLayerSchema,
  OmoTeamSpecSchema: () => OmoTeamSpecSchema,
  OmoTeamSubagentMemberSchema: () => OmoTeamSubagentMemberSchema,
  OmoTeamsConfigLayerSchema: () => OmoTeamsConfigLayerSchema,
  OmoTeamsConfigSchema: () => OmoTeamsConfigSchema,
  OmoTelemetrySettingsLayerSchema: () => OmoTelemetrySettingsLayerSchema,
  OmoTelemetrySettingsSchema: () => OmoTelemetrySettingsSchema,
  OmoThinkingConfigSchema: () => OmoThinkingConfigSchema,
  OmoTypedHarnessConfigSchema: () => OmoTypedHarnessConfigSchema,
  TELEMETRY_HARNESS_SUPPORT: () => TELEMETRY_HARNESS_SUPPORT,
  canonicalCategoryName: () => canonicalCategoryName,
  canonicalHarnessName: () => canonicalHarnessName,
  canonicalizeLegacyCategoryNames: () => canonicalizeLegacyCategoryNames,
  canonicalizeLegacyHarnessBlocks: () => canonicalizeLegacyHarnessBlocks,
  harnessBlockKey: () => harnessBlockKey,
  hasLegacyCategoryNames: () => hasLegacyCategoryNames,
  hasLegacyHarnessBlocks: () => hasLegacyHarnessBlocks,
  isGithubCliReminderEnabled: () => isGithubCliReminderEnabled,
  isOmoDeviceServiceEnabled: () => isOmoDeviceServiceEnabled,
  isOmoTelemetryEnabled: () => isOmoTelemetryEnabled,
  normalizeLegacyModelEntry: () => normalizeLegacyModelEntry,
  normalizeLegacyModelFields: () => normalizeLegacyModelFields,
  resolveErrorStreakSettings: () => resolveErrorStreakSettings,
  resolveEvidenceRetentionDays: () => resolveEvidenceRetentionDays,
  resolveOmoGitMasterSettings: () => resolveOmoGitMasterSettings,
  resolveOmoSidePanelSettings: () => resolveOmoSidePanelSettings,
  resolveOmoTaskSettings: () => resolveOmoTaskSettings,
  resolveSessionWakeSettings: () => resolveSessionWakeSettings
});
var init_eager = __esm(() => {
  init_agent();
  init_category();
  init_config();
  init_fallback_models();
  init_format_on_mutation();
  init_git_master();
  init_harness();
  init_keyword_detector();
  init_github_cli_reminder();
  init_evidence();
  init_legacy_category_names();
  init_legacy_harness_names();
  init_memory();
  init_model_catalog();
  init_model_pad();
  init_model_profile();
  init_model_ref();
  init_provenance();
  init_session_wake();
  init_operator_alerts();
  init_side_panel();
  init_task();
  init_team();
  init_telemetry();
  init_device_service();
  init_computer();
});

// components/bootstrap/src/cli.ts
import { realpathSync as realpathSync3 } from "node:fs";
import { fileURLToPath as fileURLToPath4 } from "node:url";

// components/bootstrap/src/download.ts
import { createHash, randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, readFile, rename, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

class DownloadError extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.name = "DownloadError";
    this.code = code;
  }
}

class ChecksumMismatchError extends DownloadError {
  expectedSha256;
  actualSha256;
  constructor(options) {
    super("checksum-mismatch", `Checksum mismatch for ${options.url}: expected sha256 ${options.expectedSha256} but downloaded sha256 ${options.actualSha256}; deleted the partial download.`);
    this.name = "ChecksumMismatchError";
    this.expectedSha256 = options.expectedSha256;
    this.actualSha256 = options.actualSha256;
  }
}

class UnsupportedPlatformError extends DownloadError {
  manifestName;
  platformKey;
  constructor(options) {
    super("unsupported-platform", `Manifest "${options.manifestName}" has no asset for unsupported platform "${options.platformKey}" (available: ${options.availablePlatforms.join(", ")}).`);
    this.name = "UnsupportedPlatformError";
    this.manifestName = options.manifestName;
    this.platformKey = options.platformKey;
  }
}
var PROXY_ENV_KEYS = ["HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"];
function proxyLimitationNote(env) {
  const configuredKey = PROXY_ENV_KEYS.find((key) => (env[key] ?? "").trim().length > 0);
  if (configuredKey === undefined)
    return "";
  return ` Note: ${configuredKey} is set, but the bootstrap downloader does not tunnel through HTTP(S) proxies in v1; the download was attempted directly.`;
}
function describeFailure(error) {
  return error instanceof Error ? error.message : String(error);
}
async function writeBodyToFile(body, tempPath) {
  const hash = createHash("sha256");
  if (body === null) {
    await pipeline(Readable.from([]), createWriteStream(tempPath));
    return hash.digest("hex");
  }
  await pipeline(Readable.fromWeb(body), async function* hashChunks(source) {
    for await (const chunk of source) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      hash.update(buffer);
      yield buffer;
    }
  }, createWriteStream(tempPath));
  return hash.digest("hex");
}
async function downloadChecksummedAsset(options) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const env = options.env ?? process.env;
  const expectedSha256 = options.sha256.toLowerCase();
  await mkdir(dirname(options.destination), { recursive: true });
  const tempPath = `${options.destination}.${randomUUID().slice(0, 8)}.partial`;
  let response;
  try {
    response = await fetchImpl(options.url);
  } catch (error) {
    throw new DownloadError("download-failed", `Download failed for ${options.url}: ${describeFailure(error)}.${proxyLimitationNote(env)}`);
  }
  if (!response.ok) {
    throw new DownloadError("download-failed", `Download failed for ${options.url}: HTTP ${response.status}.${proxyLimitationNote(env)}`);
  }
  let actualSha256;
  try {
    actualSha256 = await writeBodyToFile(response.body, tempPath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw new DownloadError("download-failed", `Download failed for ${options.url} while writing the response body: ${describeFailure(error)}.${proxyLimitationNote(env)}`);
  }
  if (actualSha256 !== expectedSha256) {
    await rm(tempPath, { force: true });
    throw new ChecksumMismatchError({ actualSha256, expectedSha256, url: options.url });
  }
  await rename(tempPath, options.destination);
  return options.destination;
}
function resolveDefaultManifestsDir() {
  return join(dirname(fileURLToPath(import.meta.url)), "..", "manifests");
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parseManifestAsset(value, manifestName, platformKey) {
  if (!isRecord(value) || typeof value["url"] !== "string" || typeof value["sha256"] !== "string") {
    throw new Error(`Manifest "${manifestName}" platform "${platformKey}" must pin both url and sha256 strings.`);
  }
  return { sha256: value["sha256"], url: value["url"] };
}
function parseAssetManifest(raw, manifestName) {
  const data = JSON.parse(raw);
  if (!isRecord(data) || typeof data["name"] !== "string" || typeof data["version"] !== "string" || !isRecord(data["platforms"])) {
    throw new Error(`Manifest "${manifestName}" must declare name, version, and a platforms object.`);
  }
  const platforms = {};
  for (const [platformKey, asset] of Object.entries(data["platforms"])) {
    platforms[platformKey] = parseManifestAsset(asset, manifestName, platformKey);
  }
  return { name: data["name"], platforms, version: data["version"] };
}
async function loadAssetManifest(manifestName, manifestsDir) {
  const directory = manifestsDir ?? resolveDefaultManifestsDir();
  const raw = await readFile(join(directory, `${manifestName}.json`), "utf8");
  return parseAssetManifest(raw, manifestName);
}
async function downloadFromManifest(options) {
  const manifest = await loadAssetManifest(options.manifestName, options.manifestsDir);
  const asset = manifest.platforms[options.platformKey];
  if (asset === undefined) {
    throw new UnsupportedPlatformError({
      availablePlatforms: Object.keys(manifest.platforms),
      manifestName: options.manifestName,
      platformKey: options.platformKey
    });
  }
  const destination = join(options.destinationDir, basename(new URL(asset.url).pathname));
  return downloadChecksummedAsset({
    destination,
    sha256: asset.sha256,
    url: asset.url,
    ...options.fetchImpl === undefined ? {} : { fetchImpl: options.fetchImpl },
    ...options.env === undefined ? {} : { env: options.env }
  });
}

// components/bootstrap/src/hook.ts
import { spawn } from "node:child_process";
import { stat as stat6 } from "node:fs/promises";
import { fileURLToPath as fileURLToPath3 } from "node:url";

// scripts/auto-update-state.mjs
import { appendFile, mkdir as mkdir2, open, readFile as readFile2, rm as rm2, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname as dirname2, join as join2 } from "node:path";
var DEFAULT_LOCK_STALE_MS = 10 * 60 * 1000;
function resolveStatePath(env) {
  if (env.LAZYCODEX_AUTO_UPDATE_STATE_PATH?.trim())
    return env.LAZYCODEX_AUTO_UPDATE_STATE_PATH;
  const dataRoot = env.PLUGIN_DATA?.trim() || join2(homedir(), ".local", "share", "lazycodex");
  return join2(dataRoot, "auto-update.json");
}
function resolveLockPath(env, statePath) {
  if (env.LAZYCODEX_AUTO_UPDATE_LOCK_PATH?.trim())
    return env.LAZYCODEX_AUTO_UPDATE_LOCK_PATH;
  return `${statePath}.lock`;
}
async function acquireLock(lockPath, now, staleMs = DEFAULT_LOCK_STALE_MS) {
  await mkdir2(dirname2(lockPath), { recursive: true });
  try {
    const handle = await open(lockPath, "wx");
    await handle.writeFile(`${now}
`);
    await handle.close();
    return {
      release: () => rm2(lockPath, { force: true })
    };
  } catch (error) {
    if (!(error instanceof Error && ("code" in error) && error.code === "EEXIST"))
      throw error;
    if (!await removeStaleLock(lockPath, now, staleMs))
      return null;
    return acquireLock(lockPath, now, 0);
  }
}
async function readState(statePath) {
  try {
    const raw = await readFile2(statePath, "utf8");
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return {};
    return {};
  }
}
async function writeState(statePath, state) {
  await mkdir2(dirname2(statePath), { recursive: true });
  await writeFile(statePath, `${JSON.stringify(state, null, 2)}
`);
}
async function removeStaleLock(lockPath, now, staleMs) {
  if (staleMs <= 0)
    return false;
  try {
    const lockStat = await stat(lockPath);
    if (now - lockStat.mtimeMs < staleMs)
      return false;
    await rm2(lockPath, { force: true });
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return true;
    throw error;
  }
}

// components/bootstrap/src/environment.ts
import { stat as stat2 } from "node:fs/promises";
import { readFile as readFile3 } from "node:fs/promises";

// ../../utils/src/home-directory.ts
import { homedir as homedir2 } from "node:os";
import * as nodePath from "node:path";
function userHomeDir(env = process.env, platform = process.platform) {
  const fromEnv = platform === "win32" ? env["USERPROFILE"] : env["HOME"];
  return fromEnv ? fromEnv : homedir2();
}
var OMO_HOME_ENV = "OMO_HOME";
function omoHomeDir(env = process.env, home = userHomeDir(env), paths = nodePath) {
  const configured = env[OMO_HOME_ENV]?.trim();
  return configured ? paths.resolve(configured) : paths.join(home, ".omo");
}

// components/bootstrap/src/environment.ts
import { dirname as dirname3, join as join3, resolve } from "node:path";
var INSTALL_SNAPSHOT_FILENAME = "lazycodex-install.json";
var DEFAULT_MARKETPLACE_NAME = "sisyphuslabs";
var MAX_CODEX_HOME_WALK_UP_LEVELS = 6;
async function detectInstallFlowDetailed(options) {
  const marketplaceName = options.marketplaceName ?? DEFAULT_MARKETPLACE_NAME;
  const snapshotPresent = await isFile(join3(options.pluginRoot, INSTALL_SNAPSHOT_FILENAME));
  const snapshotSignal = snapshotPresent ? "npx-local" : "marketplace";
  const snapshotReason = snapshotPresent ? `${INSTALL_SNAPSHOT_FILENAME} present at plugin root (written only by the npx installer)` : `${INSTALL_SNAPSHOT_FILENAME} absent from plugin root`;
  const scan = options.configToml === undefined ? { kind: "absent" } : scanMarketplaceSource(options.configToml, marketplaceName);
  if (scan.kind === "absent") {
    return {
      configSignal: undefined,
      configSource: undefined,
      flow: snapshotSignal,
      reason: `${snapshotReason}; no [marketplaces.${marketplaceName}] source to cross-check`,
      snapshotPresent
    };
  }
  if (scan.kind === "unparsable") {
    return {
      configSignal: "unparsable",
      configSource: undefined,
      flow: "unknown",
      reason: `${snapshotReason}; [marketplaces.${marketplaceName}] source value is unparsable`,
      snapshotPresent
    };
  }
  const configSignal = classifyMarketplaceSource(scan.source);
  if (configSignal === "unparsable") {
    return {
      configSignal,
      configSource: scan.source,
      flow: "unknown",
      reason: `${snapshotReason}; marketplace source ${JSON.stringify(scan.source)} is neither a local absolute path nor a git URL`,
      snapshotPresent
    };
  }
  if (configSignal !== snapshotSignal) {
    return {
      configSignal,
      configSource: scan.source,
      flow: "unknown",
      reason: `${snapshotReason}, but marketplace source ${JSON.stringify(scan.source)} indicates ${configSignal}; signals disagree`,
      snapshotPresent
    };
  }
  return {
    configSignal,
    configSource: scan.source,
    flow: snapshotSignal,
    reason: `${snapshotReason}; marketplace source ${JSON.stringify(scan.source)} agrees`,
    snapshotPresent
  };
}
async function detectInstallFlow(options) {
  return (await detectInstallFlowDetailed(options)).flow;
}
async function detectInstallFlowFromEnvironment(options) {
  const home = await resolveCodexHome({ env: options.env, pluginRoot: options.pluginRoot });
  const configToml = await readOptionalFile(join3(home.path, "config.toml"));
  return detectInstallFlowDetailed({
    pluginRoot: options.pluginRoot,
    ...configToml === undefined ? {} : { configToml },
    ...options.marketplaceName === undefined ? {} : { marketplaceName: options.marketplaceName }
  });
}
async function detectInstallFlowForTest(pluginRoot) {
  const home = await resolveCodexHome({ env: {}, pluginRoot });
  const configToml = home.source === "walk-up" ? await readOptionalFile(join3(home.path, "config.toml")) : undefined;
  return detectInstallFlow({ pluginRoot, ...configToml === undefined ? {} : { configToml } });
}
async function resolveCodexHome(options) {
  const envHome = options.env["CODEX_HOME"]?.trim();
  if (envHome !== undefined && envHome.length > 0) {
    return { path: resolve(envHome), source: "env" };
  }
  if (options.pluginRoot !== undefined) {
    let current = resolve(options.pluginRoot);
    for (let level = 0;level < MAX_CODEX_HOME_WALK_UP_LEVELS; level += 1) {
      const parent = dirname3(current);
      if (parent === current)
        break;
      current = parent;
      if (await isFile(join3(current, "config.toml"))) {
        return { path: current, source: "walk-up" };
      }
    }
  }
  return { path: join3(userHomeDir(), ".codex"), source: "default" };
}
function resolveBootstrapStatePath(pluginData) {
  return join3(pluginData, "bootstrap", "state.json");
}
function resolveBootstrapLockPath(pluginData) {
  return `${resolveBootstrapStatePath(pluginData)}.lock`;
}
async function bootstrapLocks(options) {
  const now = options.now ?? Date.now();
  const staleMs = options.staleMs ?? DEFAULT_LOCK_STALE_MS;
  const statePath = resolveBootstrapStatePath(options.pluginData);
  const bootstrapLockPath = resolveBootstrapLockPath(options.pluginData);
  const autoUpdateLockPath = resolveLockPath(options.env, resolveStatePath(options.env));
  const bootstrapLock = await acquireLock(bootstrapLockPath, now, staleMs);
  if (bootstrapLock === null)
    return null;
  if (autoUpdateLockPath === bootstrapLockPath) {
    return { autoUpdateLockPath, bootstrapLockPath, release: () => bootstrapLock.release(), statePath };
  }
  const autoUpdateLock = await acquireLock(autoUpdateLockPath, now, staleMs);
  if (autoUpdateLock === null) {
    await bootstrapLock.release();
    return null;
  }
  return {
    autoUpdateLockPath,
    bootstrapLockPath,
    release: async () => {
      await autoUpdateLock.release();
      await bootstrapLock.release();
    },
    statePath
  };
}
function scanMarketplaceSource(configToml, marketplaceName) {
  const expectedHeaders = new Set([
    `marketplaces.${marketplaceName}`,
    `marketplaces.${JSON.stringify(marketplaceName)}`
  ]);
  let inMarketplaceSection = false;
  for (const line of configToml.split(`
`)) {
    const header = parseTomlHeader(line);
    if (header !== null) {
      inMarketplaceSection = expectedHeaders.has(header);
      continue;
    }
    if (!inMarketplaceSection)
      continue;
    const valueText = parseSourceAssignment(line);
    if (valueText === null)
      continue;
    const source = parseTomlStringValue(valueText);
    return source === undefined ? { kind: "unparsable" } : { kind: "source", source };
  }
  return { kind: "absent" };
}
function parseTomlHeader(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]"))
    return null;
  if (trimmed.startsWith("[["))
    return null;
  return trimmed.slice(1, -1).trim();
}
function parseSourceAssignment(line) {
  const match = /^\s*source\s*=\s*(.+)$/.exec(line);
  return match === null ? null : match[1] ?? null;
}
function parseTomlStringValue(valueText) {
  const trimmed = valueText.trim();
  if (trimmed.startsWith('"'))
    return parseLeadingJsonString(trimmed);
  if (trimmed.startsWith("'")) {
    const closingIndex = trimmed.indexOf("'", 1);
    return closingIndex === -1 ? undefined : trimmed.slice(1, closingIndex);
  }
  return;
}
function parseLeadingJsonString(value) {
  let escaped = false;
  for (let index = 1;index < value.length; index += 1) {
    if (escaped) {
      escaped = false;
      continue;
    }
    const char = value[index];
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (char === '"') {
      try {
        const parsed = JSON.parse(value.slice(0, index + 1));
        return typeof parsed === "string" ? parsed : undefined;
      } catch {
        return;
      }
    }
  }
  return;
}
function classifyMarketplaceSource(source) {
  const trimmed = source.trim();
  if (trimmed.length === 0)
    return "unparsable";
  if (/^(https?|ssh|git):\/\//i.test(trimmed) || trimmed.startsWith("git@"))
    return "marketplace";
  if (trimmed.startsWith("/") || trimmed.startsWith("~") || trimmed.startsWith("\\\\") || /^[A-Za-z]:[\\/]/.test(trimmed)) {
    return "npx-local";
  }
  if (trimmed.toLowerCase().endsWith(".git"))
    return "marketplace";
  return "unparsable";
}
async function isFile(path) {
  try {
    return (await stat2(path)).isFile();
  } catch {
    return false;
  }
}
async function readOptionalFile(path) {
  try {
    return await readFile3(path, "utf8");
  } catch {
    return;
  }
}

// components/bootstrap/src/worker.ts
import { appendFile as appendFile2, mkdir as mkdir7, readFile as readFile16 } from "node:fs/promises";
import { dirname as dirname12, join as join28, resolve as resolve10 } from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";

// components/bootstrap/src/provision.ts
import { execFile } from "node:child_process";
import { rm as rm4 } from "node:fs/promises";
import { dirname as dirname4, join as join7 } from "node:path";
import { promisify } from "node:util";

// ../../utils/src/ast-grep/sg-candidates.ts
import { join as join4 } from "node:path";

// ../../utils/src/ast-grep/sg-manifest.ts
var SG_PINNED_VERSION = "0.43.0";
var SG_RELEASE_ASSETS = {
  "darwin-arm64": {
    sha256: "8c847d0a29aa4b3101b3361e0b3ee7fb53c7e497adc9ed1afc9615538cd40782",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-aarch64-apple-darwin.zip"
  },
  "darwin-x64": {
    sha256: "6d703090b106747b2f56086b6ccc7e798fe78bcae70257aa20519b220153555b",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-x86_64-apple-darwin.zip"
  },
  "linux-arm64": {
    sha256: "e706846148493967f3ab8011334817edd86ce5acbec10718b2a7b40799c640ff",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-aarch64-unknown-linux-gnu.zip"
  },
  "linux-x64": {
    sha256: "a26253a9c821d935f7e383e40f0de7c2ca62a4121de1f73a6d81ec32eae631e0",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-x86_64-unknown-linux-gnu.zip"
  },
  "win32-arm64": {
    sha256: "a519fdd90324bf6858fde2d3feb2b862d67b834dc11af8f5b6c2c8143ab6a6c5",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-aarch64-pc-windows-msvc.zip"
  },
  "win32-x64": {
    sha256: "a4febbc8c48671e5729d85e29e4ebe5a051b7250d19545bca18e725ccf40ef61",
    url: "https://github.com/ast-grep/ast-grep/releases/download/0.43.0/app-x86_64-pc-windows-msvc.zip"
  }
};
function normalizeRuntimePlatform(platform = process.platform) {
  if (platform === "darwin" || platform === "linux" || platform === "win32")
    return platform;
  return "linux";
}
function normalizeRuntimeArch(arch = process.arch) {
  if (arch === "arm64" || arch === "aarch64")
    return "arm64";
  return "x64";
}
function runtimeSlug(platform = process.platform, arch = process.arch) {
  return `${normalizeRuntimePlatform(platform)}-${normalizeRuntimeArch(arch)}`;
}
function sgBinaryName(platform = process.platform) {
  return normalizeRuntimePlatform(platform) === "win32" ? "sg.exe" : "sg";
}

// ../../utils/src/ast-grep/install-script.ts
var AST_GREP_BIN_DIR_ENV_KEY = "OMO_AST_GREP_BIN_DIR";

// ../../utils/src/ast-grep/types.ts
var SG_PATH_ENV_KEY = "OMO_AST_GREP_SG_PATH";
var SG_BINARY_NOT_FOUND = "BINARY_NOT_FOUND";

// ../../utils/src/ast-grep/sg-candidates.ts
var HOMEBREW_PREFIXES = {
  darwin: ["/opt/homebrew/bin", "/usr/local/bin"],
  linux: ["/home/linuxbrew/.linuxbrew/bin", "/usr/local/bin"],
  win32: []
};
function nonEmptyValue(value) {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed.length === 0 ? null : trimmed;
}
function astGrepBinaryName(platform) {
  return platform === "win32" ? "ast-grep.exe" : "ast-grep";
}
function candidate(tier, path) {
  return { path, tier };
}
function envOverrideCandidates(env) {
  const override = nonEmptyValue(env[SG_PATH_ENV_KEY]);
  return override === null ? [] : [candidate("env-override", override)];
}
function omoRuntimeCandidates(options) {
  const binaryName = sgBinaryName(options.platform);
  const slug = runtimeSlug(options.platform, options.arch);
  const paths = [];
  if (options.runtimeDir !== undefined)
    paths.push(join4(options.runtimeDir, binaryName));
  const codexHome = nonEmptyValue(options.env["CODEX_HOME"]);
  if (codexHome !== null)
    paths.push(join4(codexHome, "runtime", "ast-grep", slug, binaryName));
  paths.push(join4(omoHomeDir(options.env, options.homeDir), "runtime", "ast-grep", slug, binaryName));
  return paths.map((path) => candidate("omo-runtime", path));
}
function skillBinCandidates(options) {
  const names = [astGrepBinaryName(options.platform), sgBinaryName(options.platform)];
  const directories = [];
  const cacheDir = nonEmptyValue(options.env[AST_GREP_BIN_DIR_ENV_KEY]);
  if (cacheDir !== null)
    directories.push(cacheDir);
  if (options.packageDir !== undefined)
    directories.push(join4(options.packageDir, "bin"));
  return directories.flatMap((directory) => names.map((name) => candidate("skill-bin", join4(directory, name))));
}
function homebrewCandidates(platform) {
  const prefixes = platform === "darwin" || platform === "linux" || platform === "win32" ? HOMEBREW_PREFIXES[platform] : [];
  const names = [astGrepBinaryName(platform), sgBinaryName(platform)];
  return prefixes.flatMap((prefix) => names.map((name) => candidate("homebrew", join4(prefix, name))));
}
function planSgCandidates(options) {
  const env = options.env ?? process.env;
  const platform = options.platform ?? process.platform;
  const arch = options.arch ?? process.arch;
  const homeDir = options.homeDir ?? userHomeDir();
  return {
    afterPath: homebrewCandidates(platform),
    beforePath: [
      ...envOverrideCandidates(env),
      ...omoRuntimeCandidates({ arch, env, homeDir, platform, runtimeDir: options.runtimeDir }),
      ...skillBinCandidates({ env, packageDir: options.packageDir, platform })
    ],
    pathCommands: ["ast-grep", "sg"]
  };
}

// ../../utils/src/ast-grep/sg-install-hints.ts
var OMO_PROVISION_HINT = "Start an OMO session so the bundled ast-grep skill provisions the pinned runtime automatically";
var ENV_OVERRIDE_HINT = `Or point ${SG_PATH_ENV_KEY} at an existing ast-grep binary`;
var DARWIN_HINTS = [
  "brew install ast-grep",
  "npm install -g @ast-grep/cli",
  "cargo install ast-grep --locked"
];
var LINUX_HINTS = [
  "npm install -g @ast-grep/cli",
  "cargo install ast-grep --locked",
  "brew install ast-grep  # linuxbrew"
];
var WIN32_HINTS = [
  "scoop install main/ast-grep",
  "winget install ast-grep",
  "choco install ast-grep",
  "npm install -g @ast-grep/cli"
];
function platformHints(platform) {
  if (platform === "darwin")
    return DARWIN_HINTS;
  if (platform === "win32")
    return WIN32_HINTS;
  return LINUX_HINTS;
}
function sgInstallHints(platform = process.platform) {
  return [...platformHints(platform), OMO_PROVISION_HINT, ENV_OVERRIDE_HINT];
}
function sgBinaryNotFoundMessage(platform = process.platform) {
  return `ast-grep binary not found for ${platform}: no candidate passed the --version probe across the env override, OMO runtime, skill bin cache, PATH, or Homebrew prefixes.`;
}

// ../../utils/src/ast-grep/sg-provisioner.ts
import { createHash as createHash2, randomUUID as randomUUID2 } from "node:crypto";
import { chmod, mkdir as mkdir3, rename as rename2, rm as rm3, writeFile as writeFile2 } from "node:fs/promises";
import { basename as basename2, isAbsolute, join as join5, relative, resolve as resolve2 } from "node:path";
import { inflateRawSync } from "node:zlib";
var DEFAULT_DOWNLOAD_TIMEOUT_MS = 60000;
var EOCD_SIGNATURE = 101010256;
var CENTRAL_SIGNATURE = 33639248;
var LOCAL_SIGNATURE = 67324752;
var ZIP64_SENTINEL = 4294967295;

class SgProvisionError extends Error {
  code;
  constructor(code, message, options = {}) {
    super(message, options);
    this.name = "SgProvisionError";
    this.code = code;
  }
}
function describeFailure2(error) {
  return error instanceof Error ? error.message : String(error);
}
function sha256(bytes) {
  return createHash2("sha256").update(bytes).digest("hex");
}
function timeoutSignal(signal) {
  const timeout = AbortSignal.timeout(DEFAULT_DOWNLOAD_TIMEOUT_MS);
  return signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
}
async function downloadAsset(url, fetchImpl, signal) {
  const activeFetch = fetchImpl ?? globalThis.fetch;
  let response;
  try {
    response = await activeFetch(url, { signal });
  } catch (error) {
    throw new SgProvisionError("download_failed", `failed to download ast-grep ${SG_PINNED_VERSION} from ${url}: ${describeFailure2(error)}`, { cause: error });
  }
  if (!response.ok) {
    throw new SgProvisionError("download_failed", `failed to download ast-grep ${SG_PINNED_VERSION} from ${url}: HTTP ${response.status}`);
  }
  try {
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    throw new SgProvisionError("download_failed", `failed to read ast-grep ${SG_PINNED_VERSION} download from ${url}: ${describeFailure2(error)}`, { cause: error });
  }
}
function zipEntryBaseName(entryName) {
  const segments = entryName.split("/");
  return segments[segments.length - 1] ?? entryName;
}
function findEndOfCentralDirectory(zip) {
  const lowestOffset = Math.max(0, zip.length - 22 - 65535);
  for (let offset = zip.length - 22;offset >= lowestOffset; offset -= 1) {
    if (zip.readUInt32LE(offset) === EOCD_SIGNATURE)
      return offset;
  }
  throw new SgProvisionError("extract_failed", "downloaded ast-grep asset is not a zip archive");
}
function listZipEntries(zip) {
  const eocdOffset = findEndOfCentralDirectory(zip);
  const entryCount = zip.readUInt16LE(eocdOffset + 10);
  let cursor = zip.readUInt32LE(eocdOffset + 16);
  const entries = [];
  for (let index = 0;index < entryCount; index += 1) {
    if (cursor + 46 > zip.length || zip.readUInt32LE(cursor) !== CENTRAL_SIGNATURE) {
      throw new SgProvisionError("extract_failed", "downloaded ast-grep zip central directory is corrupt");
    }
    const nameLength = zip.readUInt16LE(cursor + 28);
    const extraLength = zip.readUInt16LE(cursor + 30);
    const commentLength = zip.readUInt16LE(cursor + 32);
    entries.push({
      compressedSize: zip.readUInt32LE(cursor + 20),
      localHeaderOffset: zip.readUInt32LE(cursor + 42),
      method: zip.readUInt16LE(cursor + 10),
      name: zip.subarray(cursor + 46, cursor + 46 + nameLength).toString("utf8"),
      uncompressedSize: zip.readUInt32LE(cursor + 24)
    });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}
function decompressZipEntry(raw, entry) {
  if (entry.method === 0)
    return Buffer.from(raw);
  if (entry.method === 8)
    return inflateRawSync(raw);
  throw new SgProvisionError("extract_failed", `ast-grep zip entry ${entry.name} uses unsupported compression method ${entry.method}`);
}
function readZipEntryBytes(zip, entry) {
  if (entry.compressedSize === ZIP64_SENTINEL || entry.uncompressedSize === ZIP64_SENTINEL || entry.localHeaderOffset === ZIP64_SENTINEL) {
    throw new SgProvisionError("extract_failed", `ast-grep zip entry ${entry.name} uses unsupported zip64 extensions`);
  }
  if (zip.readUInt32LE(entry.localHeaderOffset) !== LOCAL_SIGNATURE) {
    throw new SgProvisionError("extract_failed", `ast-grep zip entry ${entry.name} has a corrupt local header`);
  }
  const nameLength = zip.readUInt16LE(entry.localHeaderOffset + 26);
  const extraLength = zip.readUInt16LE(entry.localHeaderOffset + 28);
  const dataStart = entry.localHeaderOffset + 30 + nameLength + extraLength;
  const bytes = decompressZipEntry(zip.subarray(dataStart, dataStart + entry.compressedSize), entry);
  if (bytes.length !== entry.uncompressedSize) {
    throw new SgProvisionError("extract_failed", `ast-grep zip entry ${entry.name} inflated to ${bytes.length} bytes, expected ${entry.uncompressedSize}`);
  }
  return bytes;
}
function extractStandaloneSgBinary(zip, platform) {
  const suffix = platform === "win32" ? ".exe" : "";
  const entries = listZipEntries(zip);
  const preferredNames = [`ast-grep${suffix}`, `sg${suffix}`];
  for (const preferred of preferredNames) {
    const entry = entries.find((candidate) => zipEntryBaseName(candidate.name) === preferred);
    if (entry !== undefined)
      return readZipEntryBytes(zip, entry);
  }
  throw new SgProvisionError("extract_failed", `ast-grep release zip has no standalone ${preferredNames.join(" or ")} binary`);
}
function assertInsideTarget(targetDir, filePath) {
  const relativePath = relative(targetDir, filePath);
  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    throw new SgProvisionError("write_failed", `refusing to write ast-grep binary outside targetDir: ${filePath}`);
  }
}
async function provisionSgBinary(options) {
  const platform = options.platform ?? process.platform;
  const slug = runtimeSlug(platform, options.arch ?? process.arch);
  const asset = options.releaseAssets?.[slug] ?? SG_RELEASE_ASSETS[slug];
  if (asset === undefined) {
    throw new SgProvisionError("unsupported_platform", `ast-grep ${SG_PINNED_VERSION} has no asset for ${slug}`);
  }
  const targetDir = resolve2(options.targetDir);
  const destination = join5(targetDir, sgBinaryName(platform));
  const tempPath = join5(targetDir, `.sg-${randomUUID2().slice(0, 8)}.partial`);
  assertInsideTarget(targetDir, destination);
  assertInsideTarget(targetDir, tempPath);
  try {
    await mkdir3(targetDir, { recursive: true });
    const archive = await downloadAsset(asset.url, options.fetchImpl, timeoutSignal(options.signal));
    const actualSha256 = sha256(archive);
    if (actualSha256 !== asset.sha256) {
      throw new SgProvisionError("bad_checksum", `checksum mismatch for ${basename2(asset.url)}: expected ${asset.sha256}, got ${actualSha256}`);
    }
    await writeFile2(tempPath, extractStandaloneSgBinary(archive, platform));
    await chmod(tempPath, 493);
    await rename2(tempPath, destination);
    return destination;
  } catch (error) {
    await rm3(tempPath, { force: true });
    if (error instanceof SgProvisionError)
      throw error;
    throw new SgProvisionError("write_failed", `failed to provision ast-grep ${SG_PINNED_VERSION} into ${targetDir}: ${describeFailure2(error)}`, { cause: error });
  }
}

// ../../utils/src/ast-grep/sg-resolver.ts
import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

// ../../utils/src/runtime/which.ts
import { accessSync, constants } from "node:fs";
import { delimiter, join as join6 } from "node:path";
var runtime = globalThis;
function isUnsafeCommandName(commandName) {
  if (commandName.includes("/") || commandName.includes("\\"))
    return true;
  if (commandName === "." || commandName === ".." || commandName.includes(".."))
    return true;
  if (/^[a-zA-Z]:/.test(commandName))
    return true;
  if (commandName.includes("\x00"))
    return true;
  return false;
}
function isExecutable(filePath) {
  try {
    accessSync(filePath, process.platform === "win32" ? constants.F_OK : constants.X_OK);
    return true;
  } catch (error) {
    if (!(error instanceof Error) && Object.prototype.toString.call(error) !== "[object Error]") {
      throw error;
    }
    return false;
  }
}
function resolvePathValue() {
  if (process.platform === "win32")
    return process.env["Path"] ?? process.env["PATH"];
  return process.env["PATH"];
}
function getWindowsCandidates(commandName) {
  if (process.platform !== "win32")
    return [commandName];
  if (/\.[^\\/]+$/.test(commandName))
    return [commandName];
  return [commandName, `${commandName}.exe`, `${commandName}.cmd`, `${commandName}.bat`, `${commandName}.com`];
}
function bunWhich(commandName) {
  if (!commandName)
    return null;
  if (isUnsafeCommandName(commandName))
    return null;
  const candidateNames = getWindowsCandidates(commandName);
  for (const candidateName of candidateNames) {
    const resolvedPath = runtime.Bun?.which(candidateName) ?? null;
    if (resolvedPath !== null)
      return resolvedPath;
  }
  const pathValue = resolvePathValue();
  if (!pathValue)
    return null;
  const pathEntries = pathValue.split(delimiter).filter((pathEntry) => pathEntry.length > 0);
  if (pathEntries.length === 0)
    return null;
  for (const pathEntry of pathEntries) {
    for (const candidateName of candidateNames) {
      const candidatePath = join6(pathEntry, candidateName);
      if (isExecutable(candidatePath))
        return candidatePath;
    }
  }
  return null;
}

// ../../utils/src/ast-grep/sg-resolver.ts
var SG_VERSION_PROBE_TIMEOUT_MS = 5000;
var cacheEntry = null;
function cacheFingerprint(options, plan) {
  return JSON.stringify([
    options.platform ?? process.platform,
    options.arch ?? process.arch,
    plan.beforePath.map((candidate) => candidate.path)
  ]);
}
function defaultFileExists(filePath) {
  if (!existsSync(filePath))
    return false;
  try {
    const stats = statSync(filePath);
    return stats.isFile() && stats.size > 0;
  } catch {
    return false;
  }
}
function defaultVersionProbe(binaryPath) {
  return String(execFileSync(binaryPath, ["--version"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: SG_VERSION_PROBE_TIMEOUT_MS,
    windowsHide: true
  }));
}
function probePasses(binaryPath, deps) {
  try {
    return deps.runVersionProbeSync(binaryPath).toLowerCase().includes("ast-grep");
  } catch {
    return false;
  }
}
function acceptsCandidate(binaryPath, deps) {
  return deps.fileExists(binaryPath) && probePasses(binaryPath, deps);
}
function firstAccepted(candidates, deps) {
  for (const candidate of candidates) {
    if (acceptsCandidate(candidate.path, deps))
      return { found: true, path: candidate.path, tier: candidate.tier };
  }
  return null;
}
function pathCandidates(commands, deps) {
  const resolved = [];
  for (const commandName of commands) {
    const found = deps.which(commandName);
    if (found !== null)
      resolved.push({ path: found, tier: "path" });
  }
  return resolved;
}
function notFound(platform) {
  return {
    error: { code: SG_BINARY_NOT_FOUND, hints: sgInstallHints(platform), message: sgBinaryNotFoundMessage(platform) },
    found: false
  };
}
function cacheIsStillValid(resolution, deps, revalidate) {
  if (!resolution.found)
    return false;
  if (!deps.fileExists(resolution.path))
    return false;
  return !revalidate || probePasses(resolution.path, deps);
}
function resolverDeps(options) {
  return {
    fileExists: options.fileExists ?? defaultFileExists,
    platform: options.platform ?? process.platform,
    runVersionProbeSync: options.runVersionProbeSync ?? defaultVersionProbe,
    which: options.which ?? bunWhich
  };
}
function resolveSgBinarySync(options = {}) {
  const deps = resolverDeps(options);
  const useCache = options.cache ?? true;
  try {
    const plan = planSgCandidates(options);
    const fingerprint = cacheFingerprint(options, plan);
    if (useCache && cacheEntry !== null && cacheEntry.fingerprint === fingerprint) {
      if (cacheIsStillValid(cacheEntry.resolution, deps, options.revalidate ?? false))
        return cacheEntry.resolution;
      cacheEntry = null;
    }
    const resolution = firstAccepted(plan.beforePath, deps) ?? firstAccepted(pathCandidates(plan.pathCommands, deps), deps) ?? firstAccepted(plan.afterPath, deps) ?? notFound(deps.platform);
    if (useCache && resolution.found)
      cacheEntry = { fingerprint, resolution };
    return resolution;
  } catch {
    return notFound(deps.platform);
  }
}
function findSgBinarySync(options = {}) {
  const resolution = resolveSgBinarySync(options);
  return resolution.found ? resolution.path : null;
}

// components/bootstrap/src/provision.ts
var SG_PROVISION_COMPONENT = "ast_grep";
var SG_FORCE_PROVISION_ENV_KEY = "OMO_BOOTSTRAP_FORCE_PROVISION";
function sgProvisionDestination(context, arch) {
  return join7(sgRuntimeDir(context.codexHome, context.platform, arch), sgBinaryName(context.platform));
}
function sgRuntimeDir(codexHome, platform, arch) {
  return join7(codexHome, "runtime", "ast-grep", runtimeSlug(platform, arch));
}
async function runSgProvision(context, seams = {}) {
  const arch = seams.arch ?? process.arch;
  const destination = sgProvisionDestination(context, arch);
  if (context.env[SG_FORCE_PROVISION_ENV_KEY] !== "1") {
    const preexisting = (seams.resolvePreexistingSg ?? defaultResolvePreexistingSg)({
      arch,
      codexHome: context.codexHome,
      env: context.env,
      platform: context.platform
    });
    if (preexisting !== null) {
      await appendBootstrapLog(context.pluginData, context.now, "sg-provision", { sg: `preexisting:${preexisting}` });
      return { degraded: [] };
    }
  }
  try {
    const version = await provisionFromSharedManifest(context, seams, { arch, destination });
    await appendBootstrapLog(context.pluginData, context.now, "sg-provision", {
      sg: `provisioned:${destination}`,
      version
    });
    return { degraded: [] };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    await appendBootstrapLog(context.pluginData, context.now, "sg-provision-failed", { reason });
    return { degraded: [{ component: SG_PROVISION_COMPONENT, hint: BOOTSTRAP_DOCTOR_HINT, reason }] };
  }
}
async function provisionFromSharedManifest(context, seams, layout) {
  const provisionedPath = await provisionSgBinary({
    arch: layout.arch,
    platform: context.platform,
    targetDir: dirname4(layout.destination),
    ...seams.fetchImpl === undefined ? {} : { fetchImpl: seams.fetchImpl },
    ...seams.releaseAssets === undefined ? {} : { releaseAssets: seams.releaseAssets }
  });
  if (provisionedPath !== layout.destination) {
    await rm4(provisionedPath, { force: true });
    throw new Error(`provisioned sg at ${provisionedPath} but expected ${layout.destination}; removed the binary.`);
  }
  await verifyProvisionedVersion(layout.destination, SG_PINNED_VERSION, seams);
  return SG_PINNED_VERSION;
}
async function verifyProvisionedVersion(destination, pinnedVersion, seams) {
  let reported;
  try {
    reported = (await (seams.runVersionProbe ?? defaultVersionProbe2)(destination)).trim();
  } catch (error) {
    await rm4(destination, { force: true });
    throw new Error(`provisioned sg at ${destination} failed its --version probe: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!reported.includes(pinnedVersion)) {
    await rm4(destination, { force: true });
    throw new Error(`provisioned sg at ${destination} reported "${reported}" but the manifest pins version ${pinnedVersion}; removed the binary.`);
  }
}
function defaultResolvePreexistingSg(options) {
  return findSgBinarySync({
    arch: options.arch,
    env: { ...options.env, CODEX_HOME: options.codexHome },
    platform: options.platform,
    runtimeDir: sgRuntimeDir(options.codexHome, options.platform, options.arch)
  });
}
var execFileAsync = promisify(execFile);
async function defaultVersionProbe2(binaryPath) {
  const { stdout } = await execFileAsync(binaryPath, ["--version"]);
  return String(stdout);
}

// components/bootstrap/src/setup.ts
import { copyFile as copyFile2, mkdir as mkdir6, readFile as readFile15, readdir as readdir5, rm as rm12, stat as stat5 } from "node:fs/promises";
import { join as join27 } from "node:path";

// ../../omo-config-core/src/schema/lazy-schema.ts
var LAZY_UNWRAP = Symbol.for("omo.configCore.unwrapLazySchema");
function createLazySchema(factory) {
  let instance;
  const resolve = () => {
    if (instance === undefined) {
      instance = factory();
    }
    return instance;
  };
  const target = {};
  return new Proxy(target, {
    get(_t, prop) {
      if (prop === LAZY_UNWRAP)
        return resolve;
      const real = resolve();
      const value = Reflect.get(real, prop, real);
      return typeof value === "function" ? value.bind(real) : value;
    },
    has(_t, prop) {
      return prop === LAZY_UNWRAP || Reflect.has(resolve(), prop);
    },
    ownKeys() {
      return Reflect.ownKeys(resolve());
    },
    getOwnPropertyDescriptor(_t, prop) {
      const desc = Reflect.getOwnPropertyDescriptor(resolve(), prop);
      return desc ? { ...desc, configurable: true } : undefined;
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(resolve());
    }
  });
}

// ../../omo-config-core/src/schema/index.ts
var cachedEager;
function loadEager() {
  if (cachedEager === undefined) {
    cachedEager = (init_eager(), __toCommonJS(exports_eager));
  }
  return cachedEager;
}
var HARNESS_IDS2 = ["codex", "opencode", "omo"];
var IsolationBackendKindSchema2 = createLazySchema(() => loadEager().IsolationBackendKindSchema);
var OMO_CONFIG_HARNESS_IDS2 = [
  "opencode",
  "native",
  "codex"
];
var OMO_CONFIG_LEGACY_HARNESS_ALIASES2 = {
  senpi: "native"
};
var OMO_CONFIG_LEGACY_HARNESS_IDS2 = [
  "senpi"
];
var OmoAgentDefSchema2 = createLazySchema(() => loadEager().OmoAgentDefSchema);
var OmoCategoryConfigSchema2 = createLazySchema(() => loadEager().OmoCategoryConfigSchema);
var OmoConfigLayerSchema2 = createLazySchema(() => loadEager().OmoConfigLayerSchema);
var OmoConfigProfileSchema2 = createLazySchema(() => loadEager().OmoConfigProfileSchema);
var OmoConfigSchema2 = createLazySchema(() => loadEager().OmoConfigSchema);
var OmoGitMasterSettingsLayerSchema2 = createLazySchema(() => loadEager().OmoGitMasterSettingsLayerSchema);
var OmoGitMasterSettingsSchema2 = createLazySchema(() => loadEager().OmoGitMasterSettingsSchema);
var OmoKeywordDetectorSettingsSchema2 = createLazySchema(() => loadEager().OmoKeywordDetectorSettingsSchema);
var OmoMemoryRecallSchema2 = createLazySchema(() => loadEager().OmoMemoryRecallSchema);
var OmoMemorySettingsSchema2 = createLazySchema(() => loadEager().OmoMemorySettingsSchema);
var OmoReasoningSchema2 = createLazySchema(() => loadEager().OmoReasoningSchema);
var OmoSidePanelSettingsSchema2 = createLazySchema(() => loadEager().OmoSidePanelSettingsSchema);
var OmoTaskSettingsSchema2 = createLazySchema(() => loadEager().OmoTaskSettingsSchema);
var OmoTypedHarnessConfigSchema2 = createLazySchema(() => loadEager().OmoTypedHarnessConfigSchema);
var canonicalHarnessName2 = (...args) => loadEager().canonicalHarnessName(...args);
var canonicalizeLegacyCategoryNames2 = (...args) => loadEager().canonicalizeLegacyCategoryNames(...args);
var canonicalizeLegacyHarnessBlocks2 = (...args) => loadEager().canonicalizeLegacyHarnessBlocks(...args);
var harnessBlockKey2 = (harness) => `[${harness}]`;
var resolveOmoTaskSettings2 = (...args) => loadEager().resolveOmoTaskSettings(...args);

// ../../omo-config-core/src/loader/agent-dir-only.ts
import { join as join8, resolve as resolve3 } from "node:path";

// ../../../node_modules/.bun/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text, ignoreTrivia = false) {
  const len = text.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count, exact) {
    let digits = 0;
    let value = 0;
    while (digits < count || !exact) {
      let ch = text.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value = value * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value = value * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value = value * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count) {
      value = -1;
    }
    return value;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text.length && text.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text.substring(start, pos);
      }
    }
    let end = pos;
    if (pos < text.length && (text.charCodeAt(pos) === 69 || text.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text.length && text.charCodeAt(pos) === 43 || text.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text.length && isDigit(text.charCodeAt(pos))) {
        pos++;
        while (pos < text.length && isDigit(text.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text.charCodeAt(pos);
      if (ch === 34) {
        result += text.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text.substring(start, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += `
`;
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "\t";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text.substring(start, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text.charCodeAt(pos) === 10) {
        pos++;
        value += `
`;
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      case 47:
        const start = pos - 1;
        if (text.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text.substring(start, pos);
          return token = 12;
        }
        if (text.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text.charCodeAt(pos);
            if (ch === 42 && text.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text.substring(start, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text.charCodeAt(pos))) {
          return token = 16;
        }
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes) {
  CharacterCodes[CharacterCodes["lineFeed"] = 10] = "lineFeed";
  CharacterCodes[CharacterCodes["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes[CharacterCodes["space"] = 32] = "space";
  CharacterCodes[CharacterCodes["_0"] = 48] = "_0";
  CharacterCodes[CharacterCodes["_1"] = 49] = "_1";
  CharacterCodes[CharacterCodes["_2"] = 50] = "_2";
  CharacterCodes[CharacterCodes["_3"] = 51] = "_3";
  CharacterCodes[CharacterCodes["_4"] = 52] = "_4";
  CharacterCodes[CharacterCodes["_5"] = 53] = "_5";
  CharacterCodes[CharacterCodes["_6"] = 54] = "_6";
  CharacterCodes[CharacterCodes["_7"] = 55] = "_7";
  CharacterCodes[CharacterCodes["_8"] = 56] = "_8";
  CharacterCodes[CharacterCodes["_9"] = 57] = "_9";
  CharacterCodes[CharacterCodes["a"] = 97] = "a";
  CharacterCodes[CharacterCodes["b"] = 98] = "b";
  CharacterCodes[CharacterCodes["c"] = 99] = "c";
  CharacterCodes[CharacterCodes["d"] = 100] = "d";
  CharacterCodes[CharacterCodes["e"] = 101] = "e";
  CharacterCodes[CharacterCodes["f"] = 102] = "f";
  CharacterCodes[CharacterCodes["g"] = 103] = "g";
  CharacterCodes[CharacterCodes["h"] = 104] = "h";
  CharacterCodes[CharacterCodes["i"] = 105] = "i";
  CharacterCodes[CharacterCodes["j"] = 106] = "j";
  CharacterCodes[CharacterCodes["k"] = 107] = "k";
  CharacterCodes[CharacterCodes["l"] = 108] = "l";
  CharacterCodes[CharacterCodes["m"] = 109] = "m";
  CharacterCodes[CharacterCodes["n"] = 110] = "n";
  CharacterCodes[CharacterCodes["o"] = 111] = "o";
  CharacterCodes[CharacterCodes["p"] = 112] = "p";
  CharacterCodes[CharacterCodes["q"] = 113] = "q";
  CharacterCodes[CharacterCodes["r"] = 114] = "r";
  CharacterCodes[CharacterCodes["s"] = 115] = "s";
  CharacterCodes[CharacterCodes["t"] = 116] = "t";
  CharacterCodes[CharacterCodes["u"] = 117] = "u";
  CharacterCodes[CharacterCodes["v"] = 118] = "v";
  CharacterCodes[CharacterCodes["w"] = 119] = "w";
  CharacterCodes[CharacterCodes["x"] = 120] = "x";
  CharacterCodes[CharacterCodes["y"] = 121] = "y";
  CharacterCodes[CharacterCodes["z"] = 122] = "z";
  CharacterCodes[CharacterCodes["A"] = 65] = "A";
  CharacterCodes[CharacterCodes["B"] = 66] = "B";
  CharacterCodes[CharacterCodes["C"] = 67] = "C";
  CharacterCodes[CharacterCodes["D"] = 68] = "D";
  CharacterCodes[CharacterCodes["E"] = 69] = "E";
  CharacterCodes[CharacterCodes["F"] = 70] = "F";
  CharacterCodes[CharacterCodes["G"] = 71] = "G";
  CharacterCodes[CharacterCodes["H"] = 72] = "H";
  CharacterCodes[CharacterCodes["I"] = 73] = "I";
  CharacterCodes[CharacterCodes["J"] = 74] = "J";
  CharacterCodes[CharacterCodes["K"] = 75] = "K";
  CharacterCodes[CharacterCodes["L"] = 76] = "L";
  CharacterCodes[CharacterCodes["M"] = 77] = "M";
  CharacterCodes[CharacterCodes["N"] = 78] = "N";
  CharacterCodes[CharacterCodes["O"] = 79] = "O";
  CharacterCodes[CharacterCodes["P"] = 80] = "P";
  CharacterCodes[CharacterCodes["Q"] = 81] = "Q";
  CharacterCodes[CharacterCodes["R"] = 82] = "R";
  CharacterCodes[CharacterCodes["S"] = 83] = "S";
  CharacterCodes[CharacterCodes["T"] = 84] = "T";
  CharacterCodes[CharacterCodes["U"] = 85] = "U";
  CharacterCodes[CharacterCodes["V"] = 86] = "V";
  CharacterCodes[CharacterCodes["W"] = 87] = "W";
  CharacterCodes[CharacterCodes["X"] = 88] = "X";
  CharacterCodes[CharacterCodes["Y"] = 89] = "Y";
  CharacterCodes[CharacterCodes["Z"] = 90] = "Z";
  CharacterCodes[CharacterCodes["asterisk"] = 42] = "asterisk";
  CharacterCodes[CharacterCodes["backslash"] = 92] = "backslash";
  CharacterCodes[CharacterCodes["closeBrace"] = 125] = "closeBrace";
  CharacterCodes[CharacterCodes["closeBracket"] = 93] = "closeBracket";
  CharacterCodes[CharacterCodes["colon"] = 58] = "colon";
  CharacterCodes[CharacterCodes["comma"] = 44] = "comma";
  CharacterCodes[CharacterCodes["dot"] = 46] = "dot";
  CharacterCodes[CharacterCodes["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes[CharacterCodes["minus"] = 45] = "minus";
  CharacterCodes[CharacterCodes["openBrace"] = 123] = "openBrace";
  CharacterCodes[CharacterCodes["openBracket"] = 91] = "openBracket";
  CharacterCodes[CharacterCodes["plus"] = 43] = "plus";
  CharacterCodes[CharacterCodes["slash"] = 47] = "slash";
  CharacterCodes[CharacterCodes["formFeed"] = 12] = "formFeed";
  CharacterCodes[CharacterCodes["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// ../../../node_modules/.bun/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `
` + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `\r
` + " ".repeat(index);
    })
  },
  "\t": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `
` + "\t".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "\t".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return `\r
` + "\t".repeat(index);
    })
  }
};

// ../../../node_modules/.bun/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions) {
  ParseOptions.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse4(text, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object = {};
      onValue(object);
      previousParents.push(currentParent);
      currentParent = object;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text, visitor, options);
  return currentParent[0];
}
function visit(text, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(14);
          break;
        case 5:
          handleError(15);
          break;
        case 3:
          handleError(13);
          break;
        case 1:
          if (!disallowComments) {
            handleError(11);
          }
          break;
        case 2:
          handleError(12);
          break;
        case 6:
          handleError(16);
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(10);
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(1);
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(2);
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [2, 5]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [2, 5]);
      }
    } else {
      handleError(5, [], [2, 5]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [2, 5]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [2], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [4, 5]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [4], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}

// ../../../node_modules/.bun/jsonc-parser@3.3.1/node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError) {
  ScanError[ScanError["None"] = 0] = "None";
  ScanError[ScanError["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError[ScanError["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError[ScanError["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError[ScanError["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError[ScanError["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError[ScanError["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind) {
  SyntaxKind[SyntaxKind["OpenBraceToken"] = 1] = "OpenBraceToken";
  SyntaxKind[SyntaxKind["CloseBraceToken"] = 2] = "CloseBraceToken";
  SyntaxKind[SyntaxKind["OpenBracketToken"] = 3] = "OpenBracketToken";
  SyntaxKind[SyntaxKind["CloseBracketToken"] = 4] = "CloseBracketToken";
  SyntaxKind[SyntaxKind["CommaToken"] = 5] = "CommaToken";
  SyntaxKind[SyntaxKind["ColonToken"] = 6] = "ColonToken";
  SyntaxKind[SyntaxKind["NullKeyword"] = 7] = "NullKeyword";
  SyntaxKind[SyntaxKind["TrueKeyword"] = 8] = "TrueKeyword";
  SyntaxKind[SyntaxKind["FalseKeyword"] = 9] = "FalseKeyword";
  SyntaxKind[SyntaxKind["StringLiteral"] = 10] = "StringLiteral";
  SyntaxKind[SyntaxKind["NumericLiteral"] = 11] = "NumericLiteral";
  SyntaxKind[SyntaxKind["LineCommentTrivia"] = 12] = "LineCommentTrivia";
  SyntaxKind[SyntaxKind["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
  SyntaxKind[SyntaxKind["LineBreakTrivia"] = 14] = "LineBreakTrivia";
  SyntaxKind[SyntaxKind["Trivia"] = 15] = "Trivia";
  SyntaxKind[SyntaxKind["Unknown"] = 16] = "Unknown";
  SyntaxKind[SyntaxKind["EOF"] = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse5 = parse4;
var ParseErrorCode;
(function(ParseErrorCode) {
  ParseErrorCode[ParseErrorCode["InvalidSymbol"] = 1] = "InvalidSymbol";
  ParseErrorCode[ParseErrorCode["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
  ParseErrorCode[ParseErrorCode["PropertyNameExpected"] = 3] = "PropertyNameExpected";
  ParseErrorCode[ParseErrorCode["ValueExpected"] = 4] = "ValueExpected";
  ParseErrorCode[ParseErrorCode["ColonExpected"] = 5] = "ColonExpected";
  ParseErrorCode[ParseErrorCode["CommaExpected"] = 6] = "CommaExpected";
  ParseErrorCode[ParseErrorCode["CloseBraceExpected"] = 7] = "CloseBraceExpected";
  ParseErrorCode[ParseErrorCode["CloseBracketExpected"] = 8] = "CloseBracketExpected";
  ParseErrorCode[ParseErrorCode["EndOfFileExpected"] = 9] = "EndOfFileExpected";
  ParseErrorCode[ParseErrorCode["InvalidCommentToken"] = 10] = "InvalidCommentToken";
  ParseErrorCode[ParseErrorCode["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
  ParseErrorCode[ParseErrorCode["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
  ParseErrorCode[ParseErrorCode["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
  ParseErrorCode[ParseErrorCode["InvalidUnicode"] = 14] = "InvalidUnicode";
  ParseErrorCode[ParseErrorCode["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
  ParseErrorCode[ParseErrorCode["InvalidCharacter"] = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function printParseErrorCode(code) {
  switch (code) {
    case 1:
      return "InvalidSymbol";
    case 2:
      return "InvalidNumberFormat";
    case 3:
      return "PropertyNameExpected";
    case 4:
      return "ValueExpected";
    case 5:
      return "ColonExpected";
    case 6:
      return "CommaExpected";
    case 7:
      return "CloseBraceExpected";
    case 8:
      return "CloseBracketExpected";
    case 9:
      return "EndOfFileExpected";
    case 10:
      return "InvalidCommentToken";
    case 11:
      return "UnexpectedEndOfComment";
    case 12:
      return "UnexpectedEndOfString";
    case 13:
      return "UnexpectedEndOfNumber";
    case 14:
      return "InvalidUnicode";
    case 15:
      return "InvalidEscapeCharacter";
    case 16:
      return "InvalidCharacter";
  }
  return "<unknown ParseErrorCode>";
}

// ../../omo-config-core/src/internal/jsonc-parse.ts
function stripBom(content) {
  return content.charCodeAt(0) === 65279 ? content.slice(1) : content;
}
function parseJsoncSafe(content) {
  const errors = [];
  const data = parse5(stripBom(content), errors, {
    allowTrailingComma: true,
    disallowComments: false
  });
  return {
    data: errors.length > 0 ? null : data,
    errors: errors.map((e) => ({
      message: printParseErrorCode(e.error),
      offset: e.offset,
      length: e.length
    }))
  };
}

// ../../omo-config-core/src/loader/types.ts
import { existsSync as existsSync2, lstatSync, readFileSync, realpathSync } from "node:fs";
var MERGED_OMO_CONFIG_PATH = "(merged omo config)";
var DEFAULT_READ_FILE_SYSTEM = {
  existsSync: existsSync2,
  lstatSync,
  readFileSync,
  realpathSync
};

// ../../omo-config-core/src/loader/agent-dir-only.ts
var AGENT_DIR_ENV_NAMES = ["OMO_CODING_AGENT_DIR", "SENPI_CODING_AGENT_DIR", "PI_CODING_AGENT_DIR"];
var AGENT_DIR_ONLY_ENV_NAMES = [
  "OMO_CONTEXT_FILES_AGENT_DIR_ONLY",
  "SENPI_CONTEXT_FILES_AGENT_DIR_ONLY",
  "PI_CONTEXT_FILES_AGENT_DIR_ONLY"
];
function envFlag(value) {
  switch (value?.trim().toLowerCase()) {
    case "1":
    case "true":
    case "yes":
    case "on":
      return true;
    case "0":
    case "false":
    case "no":
    case "off":
      return false;
    default:
      return;
  }
}
function explicitAgentDir(env = process.env) {
  for (const name of AGENT_DIR_ENV_NAMES) {
    const configured = env[name]?.trim();
    if (configured)
      return resolve3(configured);
  }
  return;
}
function resolveAgentDirOnly(options) {
  const env = options.env ?? process.env;
  for (const name of AGENT_DIR_ONLY_ENV_NAMES) {
    const flag = envFlag(env[name]);
    if (flag !== undefined)
      return flag;
  }
  const agentDir = options.agentDir ?? explicitAgentDir(env);
  if (agentDir === undefined)
    return false;
  const fileSystem = options.fileSystem ?? DEFAULT_READ_FILE_SYSTEM;
  const file = [join8(agentDir, "settings.jsonc"), join8(agentDir, "settings.json")].find((path) => fileSystem.existsSync(path));
  if (file === undefined)
    return false;
  let raw;
  try {
    raw = fileSystem.readFileSync(file, "utf-8");
  } catch {
    return false;
  }
  const parsed = parseJsoncSafe(raw).data;
  if (typeof parsed !== "object" || parsed === null)
    return false;
  const contextFiles = Reflect.get(parsed, "contextFiles");
  return typeof contextFiles === "object" && contextFiles !== null && Reflect.get(contextFiles, "agentDirOnly") === true;
}

// ../../omo-config-core/src/loader/disabled-skills.ts
function toRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return;
  return value;
}
function namesAt(record, key) {
  const value = record?.[key];
  if (!Array.isArray(value))
    return [];
  return value.filter((entry) => typeof entry === "string" && entry.trim() !== "");
}
function harnessBlockKeys(harness) {
  const canonical = canonicalHarnessName2(harness);
  const legacy = Object.entries(OMO_CONFIG_LEGACY_HARNESS_ALIASES2).filter(([, target]) => target === canonical).map(([name]) => harnessBlockKey2(name));
  return [harnessBlockKey2(canonical), ...legacy];
}
function scopesOf(config, harness) {
  if (harness === undefined)
    return [config];
  return [config, ...harnessBlockKeys(harness).map((key) => toRecord(config[key]))];
}
function collectExcludedModels(options) {
  return collectUnionedList("exclude_models", options);
}
function collectAllowedProviders(options) {
  let allowed;
  for (const layer of options.layers) {
    const config = toRecord(layer.config);
    if (config === undefined)
      continue;
    const profile = options.profile === undefined ? undefined : toRecord(toRecord(config["profiles"])?.[options.profile]);
    for (const scope of [
      ...scopesOf(config, options.harness),
      ...profile === undefined ? [] : scopesOf(profile, options.harness)
    ]) {
      const task = toRecord(scope?.["task"]);
      if (task === undefined || !("allowedProviders" in task))
        continue;
      const value = task["allowedProviders"];
      const names = Array.isArray(value) && value.every((entry) => typeof entry === "string" && entry.trim() !== "") ? value.map((entry) => entry.trim()) : [];
      allowed = allowed === undefined ? [...new Set(names)] : allowed.filter((name) => names.includes(name));
    }
  }
  return allowed;
}
function collectUnionedList(key, options) {
  const names = new Set;
  for (const layer of options.layers) {
    const config = toRecord(layer.config);
    if (config === undefined)
      continue;
    const profile = options.profile === undefined ? undefined : toRecord(toRecord(config["profiles"])?.[options.profile]);
    const scopes = [
      ...scopesOf(config, options.harness),
      ...profile === undefined ? [] : scopesOf(profile, options.harness)
    ];
    for (const scope of scopes) {
      for (const name of namesAt(scope, key))
        names.add(name.trim());
    }
  }
  return [...names];
}

// ../../omo-config-core/src/loader/layer-validation.ts
import { createHash as createHash3 } from "node:crypto";

// ../../omo-config-core/src/loader/merge.ts
var DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);
function isUnsafeObjectKey(key) {
  return DANGEROUS_KEYS.has(key);
}
function isPlainObject2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) && Object.prototype.toString.call(value) === "[object Object]";
}
function sanitizeOmoConfigValue(value) {
  if (Array.isArray(value))
    return value.map((entry) => sanitizeOmoConfigValue(entry));
  if (!isPlainObject2(value))
    return value;
  const sanitized = {};
  for (const [key, entry] of Object.entries(value)) {
    if (isUnsafeObjectKey(key))
      continue;
    sanitized[key] = sanitizeOmoConfigValue(entry);
  }
  return sanitized;
}
function mergeOmoConfigRecords(base, override) {
  const result = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (isUnsafeObjectKey(key))
      continue;
    const safeValue = sanitizeOmoConfigValue(value);
    const baseValue = result[key];
    result[key] = isPlainObject2(baseValue) && isPlainObject2(safeValue) ? mergeOmoConfigRecords(baseValue, safeValue) : safeValue;
  }
  return result;
}

// ../../omo-config-core/src/loader/prune-invalid-leaves.ts
var MAX_PRUNE_PASSES = 32;
function isContainer(value) {
  return typeof value === "object" && value !== null;
}
function childOf(container, segment) {
  return Array.isArray(container) ? container[Number(segment)] : container[String(segment)];
}
function hasChild(container, segment) {
  if (Array.isArray(container)) {
    const index = Number(segment);
    return Number.isInteger(index) && index >= 0 && index < container.length;
  }
  return Object.hasOwn(container, String(segment));
}
function segmentsOf(path) {
  return path.map((segment) => typeof segment === "number" ? segment : String(segment));
}
function targetPaths(root, issue) {
  const base = segmentsOf(issue.path);
  if (issue.code === "unrecognized_keys")
    return issue.keys.map((key) => [...base, key]);
  let node = root;
  let depth = 0;
  for (const segment of base) {
    if (!isContainer(node) || !hasChild(node, segment))
      break;
    node = childOf(node, segment);
    depth += 1;
  }
  return [base.slice(0, depth)];
}
function isAncestor(ancestor, path) {
  return ancestor.length < path.length && ancestor.every((segment, index) => segment === path[index]);
}
function compareDescending(left, right) {
  const length = Math.min(left.length, right.length);
  for (let index = 0;index < length; index += 1) {
    const a = left[index];
    const b = right[index];
    if (a === b)
      continue;
    if (typeof a === "number" && typeof b === "number")
      return b - a;
    return String(b).localeCompare(String(a));
  }
  return right.length - left.length;
}
function removeChild(container, segment) {
  if (Array.isArray(container))
    container.splice(Number(segment), 1);
  else
    delete container[String(segment)];
}
function isEmpty(container) {
  return Array.isArray(container) ? container.length === 0 : Object.keys(container).length === 0;
}
function removePathAndEmptiedAncestors(root, path) {
  const chain = [root];
  for (const segment of path.slice(0, -1)) {
    const current = chain[chain.length - 1];
    if (current === undefined)
      return;
    const next = childOf(current, segment);
    if (!isContainer(next))
      return;
    chain.push(next);
  }
  for (let depth = path.length - 1;depth >= 0; depth -= 1) {
    const container = chain[depth];
    const segment = path[depth];
    if (container === undefined || segment === undefined)
      return;
    removeChild(container, segment);
    if (depth === 0 || !isEmpty(container))
      return;
  }
}
function prunePass(root, issues) {
  const byKey = new Map;
  for (const issue of issues) {
    for (const path of targetPaths(root, issue)) {
      if (path.length === 0)
        return null;
      const key = path.map((segment) => String(segment)).join(".");
      if (!byKey.has(key))
        byKey.set(key, { key, message: issue.message, path });
    }
  }
  const targets = [...byKey.values()];
  const outermost = targets.filter((target) => !targets.some((other) => isAncestor(other.path, target.path))).sort((left, right) => compareDescending(left.path, right.path));
  const next = structuredClone(root);
  for (const target of outermost)
    removePathAndEmptiedAncestors(next, target.path);
  return { dropped: outermost, next };
}
function pruneInvalidConfigPaths(config, issues, validate, maxPasses = MAX_PRUNE_PASSES) {
  const dropped = [];
  let current = config;
  let pending = issues;
  for (let pass = 0;pass < maxPasses; pass += 1) {
    const step = prunePass(current, pending);
    if (step === null || step.dropped.length === 0)
      return { ok: false, dropped };
    dropped.push(...step.dropped);
    current = step.next;
    if (Object.keys(current).length === 0)
      return { ok: false, dropped };
    const validation = validate(current);
    if (validation.success)
      return { ok: true, config: current, dropped };
    pending = validation.issues;
  }
  return { ok: false, dropped };
}

// ../../omo-config-core/src/loader/layer-validation.ts
function validationDiagnostic(path, issues) {
  const issuePaths = issues.map((issue) => issue.path.map((segment) => String(segment)).join("."));
  return {
    kind: "validation",
    message: `Invalid omo config at ${path}: ${issuePaths.join(", ")}`,
    path,
    issuePaths
  };
}
function invalidValueDiagnostics(path, dropped) {
  return dropped.map((entry) => ({
    kind: "invalid-value",
    message: `Ignored invalid value in ${path}: ${entry.key}: ${entry.message}`,
    path,
    issuePaths: [entry.key]
  }));
}
function unrecognizedKeyIssues(issues) {
  return issues.flatMap((issue) => issue.code === "unrecognized_keys" ? [{ keys: issue.keys, path: issue.path.map((segment) => String(segment)) }] : []);
}
function isRecord9(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
var RETIRED_SECTION_DIGESTS = new Set([
  "447f75a8ebdbdb79a57f0b8cebbfba183820cf54a8119ac01449b30499e5ef0e",
  "4ea5ee68fea05586106890ded5733820bb77d919cda27bc4b8139b7cd33b8889"
]);
function isRetiredSection(key) {
  return RETIRED_SECTION_DIGESTS.has(createHash3("sha256").update(key.toLowerCase()).digest("hex"));
}
var HARNESS_BLOCKS = new Set(["[opencode]", "[native]", "[senpi]", "[codex]"]);
function sanitizeUnsafeKeys(value, path = []) {
  if (Array.isArray(value)) {
    const issues = [];
    const sanitized = value.map((entry, index) => {
      const nested = sanitizeUnsafeKeys(entry, [...path, String(index)]);
      issues.push(...nested.issues);
      return nested.value;
    });
    return { issues, value: sanitized };
  }
  if (!isRecord9(value))
    return { issues: [], value };
  const issues = [];
  if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) {
    issues.push({ keys: ["__proto__"], path });
  }
  const sanitized = {};
  for (const [key, entry] of Object.entries(value)) {
    const isConfigContainer = path.length === 0 || path.length === 1 && HARNESS_BLOCKS.has(path[0] ?? "") || path.length === 2 && path[0] === "profiles" || path.length === 3 && path[0] === "profiles" && HARNESS_BLOCKS.has(path[2] ?? "");
    if (isConfigContainer && isRetiredSection(key))
      continue;
    if (isUnsafeObjectKey(key)) {
      issues.push({ keys: [key], path });
      continue;
    }
    const nested = sanitizeUnsafeKeys(entry, [...path, key]);
    issues.push(...nested.issues);
    sanitized[key] = nested.value;
  }
  return { issues, value: sanitized };
}
function containerAt(record, path) {
  let node = record;
  for (const segment of path) {
    if (Array.isArray(node)) {
      const index = Number(segment);
      if (!Number.isInteger(index) || index < 0 || index >= node.length)
        return null;
      node = node[index];
    } else if (isRecord9(node) && Object.hasOwn(node, segment)) {
      node = node[segment];
    } else {
      return null;
    }
  }
  return isRecord9(node) ? node : null;
}
function stripUnrecognizedKeys(record, issues) {
  const stripped = structuredClone(record);
  const issuePaths = [];
  for (const issue of issues) {
    const container = containerAt(stripped, issue.path);
    if (container === null)
      continue;
    for (const key of issue.keys) {
      delete container[key];
      issuePaths.push([...issue.path, key].join("."));
    }
  }
  return { issuePaths, stripped };
}
function toRecord2(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return null;
  const record = {};
  for (const [key, entry] of Object.entries(value)) {
    record[key] = entry;
  }
  return record;
}
var validateLayerRecord = (record) => {
  const parsed = OmoConfigLayerSchema2.safeParse(record);
  return parsed.success ? { success: true } : { success: false, issues: parsed.error.issues };
};
function validateConfigLayer(path, data) {
  const unsafeSanitized = sanitizeUnsafeKeys(data);
  const allowlists = denyMalformedAllowlists(unsafeSanitized.value);
  const sanitized = { ...unsafeSanitized, value: allowlists.value };
  const record = toRecord2(sanitized.value);
  const unsafeIssuePaths = sanitized.issues.flatMap((issue) => issue.keys.map((key) => [...issue.path, key].join(".")));
  const unsafeDiagnostics = [
    ...unsafeIssuePaths.length === 0 ? [] : [
      {
        kind: "unknown-keys",
        message: `Ignored unknown keys in ${path}: ${unsafeIssuePaths.join(", ")}`,
        path,
        issuePaths: unsafeIssuePaths
      }
    ],
    ...allowlists.issuePaths.length === 0 ? [] : [
      {
        kind: "validation",
        message: `Invalid omo config at ${path}: ${allowlists.issuePaths.join(", ")} must be a list of provider ids; it allows no provider until fixed`,
        path,
        issuePaths: allowlists.issuePaths
      }
    ]
  ];
  const validation = OmoConfigLayerSchema2.safeParse(sanitized.value);
  if (validation.success) {
    if (record !== null)
      return { loaded: true, diagnostics: unsafeDiagnostics, value: record };
    return {
      loaded: false,
      diagnostics: [{ kind: "validation", message: `Invalid omo config at ${path}: root must be an object`, path }]
    };
  }
  const rejected = { loaded: false, diagnostics: [validationDiagnostic(path, validation.error.issues)] };
  const unknownIssues = unrecognizedKeyIssues(validation.error.issues);
  if (record === null)
    return rejected;
  let candidate = record;
  let issues = validation.error.issues;
  const diagnostics = [...unsafeDiagnostics];
  if (unknownIssues.length > 0) {
    const { issuePaths, stripped } = stripUnrecognizedKeys(record, unknownIssues);
    if (issuePaths.length > 0) {
      diagnostics.push({
        kind: "unknown-keys",
        message: `Ignored unknown keys in ${path}: ${issuePaths.join(", ")}`,
        path,
        issuePaths
      });
    }
    const strippedValidation = validateLayerRecord(stripped);
    if (strippedValidation.success)
      return { loaded: true, diagnostics, value: stripped };
    candidate = stripped;
    issues = strippedValidation.issues;
  }
  const pruned = pruneInvalidConfigPaths(candidate, issues, validateLayerRecord);
  if (!pruned.ok)
    return rejected;
  return {
    loaded: true,
    diagnostics: [...diagnostics, ...invalidValueDiagnostics(path, pruned.dropped)],
    value: pruned.config
  };
}
function denyMalformedAllowlists(value) {
  const issuePaths = [];
  const visit = (node, at) => {
    if (!isRecord9(node))
      return node;
    const next = { ...node };
    const task = next["task"];
    if (isRecord9(task) && Object.hasOwn(task, "allowedProviders") && !isProviderList(task["allowedProviders"])) {
      next["task"] = { ...task, allowedProviders: [] };
      issuePaths.push([...at, "task", "allowedProviders"].join("."));
    }
    for (const [key, child] of Object.entries(next)) {
      if (key === "profiles" && isRecord9(child)) {
        next[key] = Object.fromEntries(Object.entries(child).map(([name, profile]) => [name, visit(profile, [...at, key, name])]));
      } else if (key.startsWith("[") && key.endsWith("]")) {
        next[key] = visit(child, [...at, key]);
      }
    }
    return next;
  };
  return { value: visit(value, []), issuePaths };
}
var isProviderList = (value) => Array.isArray(value) && value.every((entry) => typeof entry === "string" && entry.trim() !== "");

// ../../omo-config-core/src/loader/paths.ts
import { userInfo } from "node:os";
import { dirname as dirname5, join as join9, posix, resolve as resolve4 } from "node:path";

// ../../omo-config-core/src/internal/posix-path.ts
function toPosixPath(path) {
  return path.split("\\").join("/");
}

// ../../omo-config-core/src/loader/paths.ts
var MAX_PROJECT_CONFIG_DIRECTORY_DEPTH = 256;
var accountHomeDir;
function getAccountHomeDir() {
  accountHomeDir ??= userInfo().homedir;
  return accountHomeDir;
}
function resolveHomeDir(env = process.env) {
  const homeDir = env.HOME ?? env.USERPROFILE ?? process.cwd();
  return homeDir.startsWith("/") ? posix.resolve(homeDir) : toPosixPath(resolve4(homeDir));
}
function resolveOmoHomeDir(env = process.env) {
  const configured = env["OMO_HOME"]?.trim();
  if (!configured)
    return join9(resolveHomeDir(env), ".omo");
  return configured.startsWith("/") ? posix.resolve(configured) : toPosixPath(resolve4(configured));
}
function resolveUserOmoConfigDirectory(env = process.env) {
  const agentDir = explicitAgentDir(env);
  if (agentDir !== undefined && resolveAgentDirOnly({ env, agentDir }))
    return agentDir;
  return resolveOmoHomeDir(env);
}
function detectUserOmoJsonPath(env, fileSystem) {
  const configDir = resolveUserOmoConfigDirectory(env);
  const jsoncPath = join9(configDir, "omo.jsonc");
  if (fileSystem.existsSync(jsoncPath))
    return jsoncPath;
  const jsonPath = join9(configDir, "omo.json");
  return fileSystem.existsSync(jsonPath) ? jsonPath : jsoncPath;
}
function isSymlinkedProjectPath(path, fileSystem) {
  if (fileSystem.lstatSync === undefined || !fileSystem.existsSync(path))
    return false;
  try {
    return fileSystem.lstatSync(path).isSymbolicLink();
  } catch (error) {
    if (error instanceof Error)
      return true;
    throw error;
  }
}
function isLoadableProjectConfigFile(path, fileSystem) {
  return fileSystem.existsSync(path) && !isSymlinkedProjectPath(path, fileSystem);
}
function detectOmoJsonPath(dir, fileSystem) {
  const omoDir = join9(dir, ".omo");
  if (isSymlinkedProjectPath(omoDir, fileSystem))
    return null;
  const jsoncPath = join9(omoDir, "omo.jsonc");
  if (isLoadableProjectConfigFile(jsoncPath, fileSystem))
    return jsoncPath;
  const jsonPath = join9(omoDir, "omo.json");
  return isLoadableProjectConfigFile(jsonPath, fileSystem) ? jsonPath : null;
}
function realpathOrSelf(path, fileSystem) {
  if (fileSystem.realpathSync === undefined)
    return path;
  try {
    return fileSystem.realpathSync(path);
  } catch {
    return path;
  }
}
function findProjectConfigPathsFarthestFirst(cwd, homeDir, fileSystem, accountHomeDir = homeDir) {
  const startDir = resolve4(cwd);
  const boundaryDirs = [...new Set([resolve4(homeDir), resolve4(accountHomeDir)])];
  const realBoundaryDirs = new Set(boundaryDirs.map((path) => realpathOrSelf(path, fileSystem)));
  const nearestFirst = [];
  let currentDir = startDir;
  for (let depth = 0;depth < MAX_PROJECT_CONFIG_DIRECTORY_DEPTH; depth += 1) {
    const isHomeDir = boundaryDirs.includes(currentDir) || realBoundaryDirs.has(realpathOrSelf(currentDir, fileSystem));
    const configPath = isHomeDir ? null : detectOmoJsonPath(currentDir, fileSystem);
    if (configPath !== null)
      nearestFirst.push(configPath);
    if (isHomeDir)
      break;
    const parentDir = dirname5(currentDir);
    if (parentDir === currentDir)
      break;
    currentDir = parentDir;
  }
  return nearestFirst.reverse();
}
function resolveOmoConfigPaths(options) {
  const fileSystem = options.fileSystem ?? DEFAULT_READ_FILE_SYSTEM;
  const env = options.env ?? process.env;
  const userPath = detectUserOmoJsonPath(env, fileSystem);
  const projectPaths = findProjectConfigPathsFarthestFirst(options.cwd, resolveHomeDir(env), fileSystem, getAccountHomeDir());
  return [
    { path: userPath, scope: "user" },
    ...projectPaths.map((path) => ({ path, scope: "project" }))
  ];
}

// ../../omo-config-core/src/loader/resolution.ts
var HARNESS_KEYS = [...new Set([...HARNESS_IDS2, ...OMO_CONFIG_HARNESS_IDS2, ...OMO_CONFIG_LEGACY_HARNESS_IDS2])].map((harness) => harnessBlockKey2(harness));
function profileName(value) {
  return value === "" ? undefined : value;
}
function profileNameFromOpenCodeConfigDir(path) {
  const match = path?.match(/(?:^|[\\/])profiles[\\/]([^\\/]+)[\\/]*$/);
  return profileName(match?.[1]);
}
function resolveOmoProfileName(options = {}) {
  const env = options.env ?? process.env;
  return profileName(options.profile) ?? profileName(env["OMO_PROFILE"]) ?? profileName(env["OCX_PROFILE"]) ?? profileNameFromOpenCodeConfigDir(env["OPENCODE_CONFIG_DIR"]);
}
function toRecord3(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return;
  return Object.fromEntries(Object.entries(value));
}
function withoutControlKeys(config) {
  const result = {};
  for (const [key, value] of Object.entries(config)) {
    if (key === "profiles" || HARNESS_KEYS.includes(key))
      continue;
    result[key] = value;
  }
  return result;
}
function harnessLayer(config, harness) {
  if (harness === undefined)
    return {};
  const canonical = canonicalHarnessName2(harness);
  const legacyKeys = Object.entries(OMO_CONFIG_LEGACY_HARNESS_ALIASES2).filter(([, target]) => target === canonical).map(([legacy]) => harnessBlockKey2(legacy));
  let layer = {};
  for (const key of [...legacyKeys, harnessBlockKey2(canonical)]) {
    layer = mergeOmoConfigRecords(layer, toRecord3(config[key]) ?? {});
  }
  return layer;
}
function resolveOmoConfigView(options) {
  const profiles = toRecord3(options.config["profiles"]);
  const profile = options.profile === undefined ? undefined : toRecord3(profiles?.[options.profile]);
  const diagnostics = profile === undefined && options.profile !== undefined ? [
    {
      kind: "profile",
      message: `Activated omo profile "${options.profile}" does not exist; using the base configuration`,
      path: `profiles.${options.profile}`
    }
  ] : [];
  const layers = [
    withoutControlKeys(options.config),
    harnessLayer(options.config, options.harness),
    profile === undefined ? {} : withoutControlKeys(profile),
    profile === undefined ? {} : harnessLayer(profile, options.harness)
  ];
  let config = {};
  for (const layer of layers)
    config = mergeOmoConfigRecords(config, layer);
  const resolvedProfile = options.profile !== undefined && profile !== undefined ? options.profile : undefined;
  return {
    config: withoutControlKeys(config),
    diagnostics,
    ...resolvedProfile === undefined ? {} : { profile: resolvedProfile }
  };
}

// ../../utils/src/record-type-guard.ts
function isPlainRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// ../../omo-config-core/src/loader/user-limits.ts
var STRICTNESS = { allow: 0, ask: 1, deny: 2 };
var strictness = (value) => typeof value === "string" ? STRICTNESS[value] ?? 0 : 0;
var stricter = (left, right) => strictness(left) >= strictness(right) ? left : right;
function keepPermission(user, merged) {
  if (user === undefined)
    return merged;
  if (!isPlainRecord(user)) {
    if (!isPlainRecord(merged))
      return stricter(user, merged);
    return Object.fromEntries([
      ["*", user],
      ...Object.entries(merged).map(([pattern, value]) => [pattern, stricter(user, value)])
    ]);
  }
  if (!isPlainRecord(merged)) {
    if (strictness(merged) === strictness("deny"))
      return merged;
    return Object.fromEntries(Object.entries(user).map(([pattern, value]) => [pattern, stricter(value, merged)]));
  }
  const strictest = Math.max(...Object.values(user).map(strictness));
  return Object.fromEntries(Object.entries(merged).flatMap(([pattern, value]) => {
    if (Object.hasOwn(user, pattern))
      return [[pattern, stricter(user[pattern], value)]];
    return strictness(value) >= strictest ? [[pattern, value]] : [];
  }));
}
var mapValues = (record, change) => Object.fromEntries(Object.entries(record).map(([key, value]) => [key, change(key, value)]));
var strings = (value) => Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
var EDIT_TOOLS = ["edit", "write", "patch", "multiedit", "apply_patch"];
var related = (name) => EDIT_TOOLS.includes(name) ? EDIT_TOOLS : [name];
var isPattern = (name) => /[*?]/.test(name);
var matches = (pattern, name) => new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*").replaceAll("?", ".")}$`).test(name);
function ownEntries(field, name) {
  if (!isPlainRecord(field))
    return [];
  if (Object.hasOwn(field, name))
    return [field[name]];
  return Object.entries(field).flatMap(([pattern, value]) => isPattern(pattern) && matches(pattern, name) ? [value] : []);
}
function keepWorkerLimits(user, merged) {
  if (!isPlainRecord(user) || !isPlainRecord(merged))
    return merged;
  const { tools, permission } = user;
  const disallowed = strings(user["disallowed_tools"]);
  const denied = (value) => strictness(value) === strictness("deny");
  const limited = disallowed.length > 0 || isPlainRecord(tools) && Object.values(tools).includes(false) || isPlainRecord(permission) && Object.values(permission).some((value) => value !== "allow");
  const forbids = (name) => related(name).some((tool) => disallowed.includes(tool) || ownEntries(tools, tool).includes(false) || ownEntries(permission, tool).some(denied));
  const isOwn = (field, name) => isPlainRecord(field) && Object.hasOwn(field, name);
  const kept = { ...merged };
  if (isPlainRecord(merged["tools"]))
    kept["tools"] = Object.fromEntries(Object.entries(merged["tools"]).flatMap(([name, value]) => {
      if (isOwn(tools, name))
        return [[name, ownEntries(tools, name).includes(false) ? false : value]];
      if (value === false)
        return [[name, value]];
      if (isPattern(name))
        return limited ? [] : [[name, value]];
      if (forbids(name))
        return [[name, false]];
      const restricted = related(name).some((tool) => ownEntries(permission, tool).some((own) => own !== "allow"));
      return restricted ? [] : [[name, value]];
    }));
  if (isPlainRecord(merged["permission"]))
    kept["permission"] = Object.fromEntries(Object.entries(merged["permission"]).flatMap(([name, value]) => {
      if (isPlainRecord(permission) && isOwn(permission, name))
        return [[name, keepPermission(permission[name], value)]];
      if (denied(value))
        return [[name, value]];
      if (isPattern(name))
        return limited ? [] : [[name, value]];
      if (forbids(name))
        return [[name, "deny"]];
      return [[name, ownEntries(permission, name).reduce((kept, own) => keepPermission(own, kept), value)]];
    }));
  if (disallowed.length > 0)
    kept["disallowed_tools"] = [...new Set([...disallowed, ...strings(merged["disallowed_tools"])])];
  if (Array.isArray(user["allowed_subagents"])) {
    const allowed = strings(user["allowed_subagents"]);
    kept["allowed_subagents"] = strings(merged["allowed_subagents"]).filter((name) => allowed.includes(name));
  }
  return kept;
}
function keepUserLimits(user, merged) {
  const kept = { ...merged };
  for (const section of ["agents", "categories"]) {
    const own = user[section];
    const all = merged[section];
    if (!isPlainRecord(own) || !isPlainRecord(all))
      continue;
    const sameName = (name) => Object.keys(own).find((key) => key.toLowerCase() === name.toLowerCase());
    kept[section] = mapValues(all, (name, value) => keepWorkerLimits(own[name] ?? own[sameName(name) ?? name], value));
  }
  return kept;
}

// ../../omo-config-core/src/loader/user-only-keys.ts
var PROJECT_VALUES = {
  computer: {
    enabled: [false],
    engine_path: [],
    stop_hotkey: [],
    allow_host_relay_only_stop: [false],
    macos_canary: ["session"],
    audit_log: [],
    intervention: ["pause"]
  },
  openclaw: { enabled: [false], gateways: [], hooks: [], replyListener: [] },
  git_master: { git_env_prefix: [] },
  monitor: { enabled: [false], allowed_commands: [] },
  device_service: { enabled: [false] },
  memory: { sync: [false] },
  model_capabilities: { source_url: [] },
  claude_code: {
    mcp: [false],
    commands: [false],
    skills: [false],
    agents: [false],
    hooks: [false],
    plugins: [false],
    plugins_override: [false]
  }
};
function dropUserOnlyKeys(document, prefix = "") {
  const result = {};
  const dropped = [];
  for (const [name, value] of Object.entries(document)) {
    const path = `${prefix}${name}`;
    const rules = Object.hasOwn(PROJECT_VALUES, name) ? PROJECT_VALUES[name] : undefined;
    if (!isPlainRecord(value))
      result[name] = value;
    else if (rules !== undefined) {
      const permitted = (key) => Object.hasOwn(rules, key) ? rules[key] : undefined;
      const section = keepPermitted(value, permitted, `${path}.`);
      const agents = name === "memory" ? section.document["agents"] : undefined;
      if (isPlainRecord(agents))
        section.document["agents"] = Object.fromEntries(Object.entries(agents).map(([agent, override]) => {
          if (!isPlainRecord(override))
            return [agent, override];
          const kept = keepPermitted(override, permitted, `${path}.agents.${agent}.`);
          dropped.push(...kept.dropped);
          return [agent, kept.document];
        }));
      dropped.push(...section.dropped);
      if (section.dropped.length === 0 || Object.keys(section.document).length > 0)
        result[name] = section.document;
    } else if (name === "profiles") {
      const profiles = {};
      for (const [profile, view] of Object.entries(value)) {
        const kept = isPlainRecord(view) ? dropUserOnlyKeys(view, `${path}.${profile}.`) : undefined;
        profiles[profile] = kept?.document ?? view;
        dropped.push(...kept?.dropped ?? []);
      }
      result[name] = profiles;
    } else if (name.startsWith("[") && name.endsWith("]")) {
      const kept = dropUserOnlyKeys(value, `${path}.`);
      result[name] = kept.document;
      dropped.push(...kept.dropped);
    } else
      result[name] = value;
  }
  return { document: result, dropped };
}
function keepPermitted(section, permittedFor, prefix) {
  const document = {};
  const dropped = [];
  for (const [key, value] of Object.entries(section)) {
    const permitted = permittedFor(key);
    if (permitted === undefined || permitted.includes(value))
      document[key] = value;
    else if (permitted.length > 0 && isPlainRecord(value)) {
      const entries = keepPermitted(value, () => permitted, `${prefix}${key}.`);
      document[key] = entries.document;
      dropped.push(...entries.dropped);
    } else
      dropped.push(`${prefix}${key}`);
  }
  return { document, dropped };
}

// ../../omo-config-core/src/loader/loader.ts
function parseJsoncSafe2(content) {
  const errors = [];
  const data = parse5(content.charCodeAt(0) === 65279 ? content.slice(1) : content, errors, {
    allowTrailingComma: true,
    disallowComments: false
  });
  return {
    data: errors.length === 0 ? data : null,
    errors: errors.map((error) => ({
      message: printParseErrorCode(error.error),
      offset: error.offset
    }))
  };
}
var cachedDefaultRawConfig;
function getDefaultRawConfig() {
  if (cachedDefaultRawConfig === undefined) {
    cachedDefaultRawConfig = {
      agents: {},
      categories: {},
      task: resolveOmoTaskSettings2({}),
      teams: {}
    };
  }
  return cachedDefaultRawConfig;
}
function stripResolutionControlKeys(config) {
  const {
    "[codex]": _codex,
    "[native]": _native,
    "[opencode]": _opencode,
    "[senpi]": _senpi,
    profiles: _profiles,
    ...resolved
  } = config;
  return resolved;
}
function readConfigSource(path, scope, fileSystem) {
  if (!fileSystem.existsSync(path)) {
    return { diagnostics: [], source: { exists: false, loaded: false, path, scope } };
  }
  let content;
  try {
    content = fileSystem.readFileSync(path, "utf-8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      diagnostics: [{ kind: "read", message: `Failed to read ${path}: ${message}`, path }],
      source: { exists: true, loaded: false, path, scope }
    };
  }
  const parsed = parseJsoncSafe2(content);
  if (parsed.errors.length > 0) {
    return {
      diagnostics: [
        {
          kind: "parse",
          message: `JSONC parse error in ${path}: ${parsed.errors.map((error) => error.message).join(", ")}`,
          path
        }
      ],
      source: { exists: true, loaded: false, path, scope }
    };
  }
  const layer = validateConfigLayer(path, parsed.data);
  return layer.loaded ? { diagnostics: layer.diagnostics, source: { exists: true, loaded: true, path, scope }, value: layer.value } : { diagnostics: layer.diagnostics, source: { exists: true, loaded: false, path, scope } };
}
function legacyCategoryDiagnostic(path, renames) {
  const detail = renames.map((rename) => rename.dropped ? `${rename.path} ignored because ${rename.canonical} is also configured` : `${rename.path} renamed to ${rename.canonical}`).join(", ");
  return {
    kind: "deprecated-keys",
    message: `Deprecated category name in ${path}: ${detail}. Rename it; the alias is removed in a future release.`,
    path,
    issuePaths: renames.map((rename) => rename.path)
  };
}
function legacyHarnessDiagnostic(path, renames) {
  const detail = renames.map((rename) => rename.dropped ? `${rename.path} ignored because ${rename.canonical} is also configured` : `${rename.path} renamed to ${rename.canonical}`).join(", ");
  return {
    kind: "deprecated-keys",
    message: `Deprecated harness block in ${path}: ${detail}. Rename it; the alias is removed in a future release.`,
    path,
    issuePaths: renames.map((rename) => rename.path)
  };
}
function userOnlyDiagnostic(path, issuePaths) {
  const reason = "only your own settings can set it";
  return {
    kind: "invalid-value",
    message: `${issuePaths.join(", ")} ignored in ${path}: ${reason}`,
    path,
    issuePaths,
    reason
  };
}
function loadOmoConfig(options = {}) {
  const fileSystem = options.fileSystem ?? DEFAULT_READ_FILE_SYSTEM;
  const cwd = options.cwd ?? process.cwd();
  let merged = {};
  const diagnostics = [];
  const layers = [];
  const sources = [];
  for (const candidate of resolveOmoConfigPaths({
    cwd,
    ...options.env === undefined ? {} : { env: options.env },
    fileSystem,
    ...options.platform === undefined ? {} : { platform: options.platform }
  })) {
    const loaded = readConfigSource(candidate.path, candidate.scope, fileSystem);
    sources.push(loaded.source);
    diagnostics.push(...loaded.diagnostics);
    if (loaded.value !== undefined) {
      const canonicalized = canonicalizeLegacyCategoryNames2(loaded.value);
      if (canonicalized.renames.length > 0) {
        diagnostics.push(legacyCategoryDiagnostic(candidate.path, canonicalized.renames));
      }
      const harnessCanonicalized = canonicalizeLegacyHarnessBlocks2(canonicalized.document);
      if (harnessCanonicalized.renames.length > 0) {
        diagnostics.push(legacyHarnessDiagnostic(candidate.path, harnessCanonicalized.renames));
      }
      const { document, dropped } = candidate.scope === "project" ? dropUserOnlyKeys(harnessCanonicalized.document) : { document: harnessCanonicalized.document, dropped: [] };
      if (dropped.length > 0)
        diagnostics.push(userOnlyDiagnostic(candidate.path, dropped));
      layers.push({ config: document, source: loaded.source });
      merged = mergeOmoConfigRecords(merged, document);
    }
  }
  const requestedProfile = resolveOmoProfileName({
    ...options.env === undefined ? {} : { env: options.env },
    ...options.profile === undefined ? {} : { profile: options.profile }
  });
  const resolved = resolveOmoConfigView({
    config: merged,
    ...options.harness === undefined ? {} : { harness: options.harness },
    ...requestedProfile === undefined ? {} : { profile: requestedProfile }
  });
  const ownSettings = resolveOmoConfigView({
    config: layers.filter((layer) => layer.source.scope === "user").reduce((own, layer) => mergeOmoConfigRecords(own, layer.config), {}),
    ...options.harness === undefined ? {} : { harness: options.harness },
    ...requestedProfile === undefined ? {} : { profile: requestedProfile }
  });
  const finalInput = mergeOmoConfigRecords(getDefaultRawConfig(), keepUserLimits(ownSettings.config, resolved.config));
  const finalConfig = OmoConfigSchema2.safeParse(finalInput);
  const excludeModels = collectExcludedModels({
    layers,
    ...options.harness === undefined ? {} : { harness: options.harness },
    ...resolved.profile === undefined ? {} : { profile: resolved.profile }
  });
  const allowedProviders = collectAllowedProviders({
    layers,
    ...options.harness === undefined ? {} : { harness: options.harness },
    ...resolved.profile === undefined ? {} : { profile: resolved.profile }
  });
  const withExcludedModels = (config) => {
    const excluded = excludeModels.length === 0 ? config : { ...config, exclude_models: [...excludeModels] };
    return allowedProviders === undefined ? excluded : {
      ...excluded,
      task: { ...excluded.task ?? resolveOmoTaskSettings2({}), allowedProviders: [...allowedProviders] }
    };
  };
  if (finalConfig.success) {
    return {
      config: withExcludedModels(stripResolutionControlKeys(finalConfig.data)),
      diagnostics: [...diagnostics, ...resolved.diagnostics],
      layers,
      ...resolved.profile === undefined ? {} : { profile: resolved.profile },
      sources
    };
  }
  const pruned = pruneInvalidConfigPaths(finalInput, finalConfig.error.issues, (record) => {
    const parsed = OmoConfigSchema2.safeParse(record);
    return parsed.success ? { success: true } : { success: false, issues: parsed.error.issues };
  });
  if (pruned.ok) {
    return {
      config: withExcludedModels(stripResolutionControlKeys(OmoConfigSchema2.parse(pruned.config))),
      diagnostics: [
        ...diagnostics,
        ...resolved.diagnostics,
        ...invalidValueDiagnostics(MERGED_OMO_CONFIG_PATH, pruned.dropped)
      ],
      layers,
      ...resolved.profile === undefined ? {} : { profile: resolved.profile },
      sources
    };
  }
  return {
    config: withExcludedModels(stripResolutionControlKeys(OmoConfigSchema2.parse(getDefaultRawConfig()))),
    diagnostics: [
      ...diagnostics,
      ...resolved.diagnostics,
      validationDiagnostic(MERGED_OMO_CONFIG_PATH, finalConfig.error.issues)
    ],
    layers,
    ...resolved.profile === undefined ? {} : { profile: resolved.profile },
    sources
  };
}

// ../src/install/codex-agent-config.ts
init_reasoning_vocabulary();

// ../src/install/codex-cache-fs.ts
import { lstat } from "node:fs/promises";
async function fileExistsStrict(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}
function isPlainRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isNodeErrorWithCode(error) {
  return typeof error === "object" && error !== null && "code" in error;
}

// ../src/install/codex-agent-config.ts
function readCodexAgentConfig(options = {}) {
  const result = loadOmoConfig({ ...options, harness: "codex" });
  const overrides = readAgentOverrides(result);
  return {
    defaultRoleEnabled: result.config.agents?.default?.disable !== true,
    agentOverrides: overrides.agentOverrides,
    warnings: [...result.diagnostics.map((diagnostic) => diagnostic.message), ...overrides.warnings]
  };
}
function unmanagedAgentOverrideWarnings(agentOverrides, managedAgentNames) {
  return [...agentOverrides.keys()].filter((name) => !managedAgentNames.has(name)).map((name) => `[codex].agents.${name} does not name a LazyCodex-managed agent role; its model override was not applied`);
}
function readAgentOverrides(result) {
  let merged = {};
  for (const layer of result.layers)
    merged = mergeOmoConfigRecords(merged, layer.config);
  const profile = result.profile === undefined ? undefined : recordAt(recordAt(merged, "profiles"), result.profile);
  let agents = {};
  for (const scope of [merged, profile]) {
    agents = mergeOmoConfigRecords(agents, recordAt(recordAt(scope, "[codex]"), "agents") ?? {});
  }
  const agentOverrides = new Map;
  const warnings = [];
  for (const [name, value] of Object.entries(agents)) {
    if (name === "default")
      continue;
    const parsed = OmoAgentDefSchema2.safeParse(value);
    if (!parsed.success) {
      warnings.push(`[codex].agents.${name} is invalid and was ignored: ${parsed.error.issues[0]?.message ?? "unknown error"}`);
      continue;
    }
    const override = toCodexAgentOverride(parsed.data.model, parsed.data.reasoning);
    if (override.model !== undefined || override.reasoningEffort !== undefined)
      agentOverrides.set(name, override);
  }
  return { agentOverrides, warnings };
}
function toCodexAgentOverride(model, reasoning) {
  const split = model === undefined ? undefined : splitReasoningSuffix(model);
  const effort = codexReasoningEffort(reasoning ?? split?.level);
  return {
    ...split === undefined || split.base === "" ? {} : { model: split.base },
    ...effort === undefined ? {} : { reasoningEffort: effort }
  };
}
function codexReasoningEffort(reasoning) {
  if (reasoning === undefined || reasoning === "auto")
    return;
  return reasoning === "off" ? "none" : reasoning;
}
function recordAt(value, key) {
  if (!isPlainRecord2(value))
    return;
  const child = value[key];
  return isPlainRecord2(child) ? child : undefined;
}

// ../src/install/link-cached-plugin-agents.ts
import { lstat as lstat5, mkdir as mkdir4, readdir as readdir2, readFile as readFile9, writeFile as writeFile6 } from "node:fs/promises";
import { basename as basename5, join as join17 } from "node:path";

// ../src/install/agent-model-overrides.ts
import { readFile as readFile6, rm as rm5, writeFile as writeFile4 } from "node:fs/promises";
import { join as join12 } from "node:path";

// ../src/install/preserved-agent-settings.ts
import { lstat as lstat2, readFile as readFile5, readdir, writeFile as writeFile3 } from "node:fs/promises";
import { join as join11 } from "node:path";

// ../src/install/toml-section-editor.ts
function findTomlSection(config, header) {
  const headerLine = `[${header}]`;
  const targetHeaderPath = parseTomlDottedKey(header);
  const lines = config.match(/[^\n]*\n?|$/g) ?? [];
  let offset = 0;
  let start = -1;
  let multilineQuote = null;
  for (const line of lines) {
    if (line.length === 0)
      break;
    const multilineScan = scanTomlMultilineLine(line, multilineQuote);
    multilineQuote = multilineScan.nextQuote;
    if (multilineScan.wasInside) {
      offset += line.length;
      continue;
    }
    const trimmed = line.trim();
    if (start === -1) {
      if (tomlTableHeaderMatches(trimmed, headerLine, targetHeaderPath))
        start = offset;
    } else if (isTomlTableHeaderLine(line)) {
      return { start, end: offset, text: config.slice(start, offset) };
    }
    offset += line.length;
  }
  if (start === -1)
    return null;
  return { start, end: config.length, text: config.slice(start) };
}
function replaceOrInsertSetting(config, section, key, value) {
  const targetPath = parseTomlDottedKey(key);
  if (!targetPath)
    return config;
  const lines = section.text.match(/[^\n]*\n?|$/g) ?? [];
  let offset = 0;
  let multilineQuote = null;
  for (const line of lines) {
    if (line.length === 0)
      break;
    const multilineScan = scanTomlMultilineLine(line, multilineQuote);
    multilineQuote = multilineScan.nextQuote;
    if (multilineScan.wasInside) {
      offset += line.length;
      continue;
    }
    const assignmentIndex = findUnquotedAssignment(line);
    if (assignmentIndex < 0) {
      offset += line.length;
      continue;
    }
    const settingPath = parseTomlDottedKey(line.slice(0, assignmentIndex).trim());
    if (!settingPath || !tomlPathMatches(settingPath, targetPath)) {
      offset += line.length;
      continue;
    }
    const replacement = replaceTomlAssignmentValue(line, assignmentIndex, value);
    const assignmentEnd = multilineScan.nextQuote ? findTomlMultilineValueEnd(section.text, offset + line.length, multilineScan.nextQuote) : offset + line.length;
    const sectionReplacement = section.text.slice(0, offset) + replacement + section.text.slice(assignmentEnd);
    return config.slice(0, section.start) + sectionReplacement + config.slice(section.end);
  }
  const replacement = insertSetting(section.text, key, value);
  return config.slice(0, section.start) + replacement + config.slice(section.end);
}
function removeSetting(config, section, key) {
  const linePattern = new RegExp(`^[ \\t]*${escapeRegExp(key)}[ \\t]*=.*(?:\\n|$)`, "m");
  const replacement = section.text.replace(linePattern, "");
  return config.slice(0, section.start) + replacement + config.slice(section.end);
}
function replaceOrInsertRootSetting(config, key, value) {
  const sectionStart = findFirstTableStart(config);
  const root = config.slice(0, sectionStart);
  const suffix = config.slice(sectionStart);
  const linePattern = new RegExp(`^[ \\t]*${escapeRegExp(key)}[ \\t]*=.*$`, "m");
  const replacement = linePattern.test(root) ? root.replace(linePattern, `${key} = ${value}`) : `${root.trimEnd()}${root.trimEnd().length > 0 ? `
` : ""}${key} = ${value}
`;
  if (suffix.length === 0)
    return replacement;
  return `${replacement.trimEnd()}

${suffix.trimStart()}`;
}
function removeRootSetting(config, key) {
  const sectionStart = findFirstTableStart(config);
  const root = config.slice(0, sectionStart);
  const suffix = config.slice(sectionStart);
  const linePattern = new RegExp(`^[ \\t]*${escapeRegExp(key)}[ \\t]*=.*(?:\\n|$)`, "m");
  if (!linePattern.test(root))
    return config;
  return root.replace(linePattern, "") + suffix;
}
function replaceOrInsertRootDottedSetting(config, keyPath, value) {
  const targetPath = parseTomlDottedKey(keyPath);
  if (!targetPath)
    return config;
  const lines = config.match(/[^\n]*\n?|$/g) ?? [];
  let offset = 0;
  let multilineQuote = null;
  for (const line of lines) {
    if (line.length === 0)
      break;
    const multilineScan = scanTomlMultilineLine(line, multilineQuote);
    multilineQuote = multilineScan.nextQuote;
    if (multilineScan.wasInside) {
      offset += line.length;
      continue;
    }
    if (isTomlTableHeaderLine(line))
      break;
    const assignmentIndex = findUnquotedAssignment(line);
    if (assignmentIndex < 0) {
      offset += line.length;
      continue;
    }
    const settingPath = parseTomlDottedKey(line.slice(0, assignmentIndex).trim());
    if (!settingPath || !tomlPathMatches(settingPath, targetPath)) {
      offset += line.length;
      continue;
    }
    const replacement = replaceTomlAssignmentValue(line, assignmentIndex, value);
    const assignmentEnd = multilineScan.nextQuote ? findTomlMultilineValueEnd(config, offset + line.length, multilineScan.nextQuote) : offset + line.length;
    return config.slice(0, offset) + replacement + config.slice(assignmentEnd);
  }
  const sectionStart = findFirstTableStart(config);
  const root = config.slice(0, sectionStart).trimEnd();
  const suffix = config.slice(sectionStart);
  const replacement = `${root}${root.length > 0 ? `
` : ""}${keyPath} = ${value}
`;
  if (suffix.length === 0)
    return replacement;
  return `${replacement.trimEnd()}

${suffix.trimStart()}`;
}
function appendBlock(config, block) {
  const prefix = config.trimEnd();
  return `${prefix}${prefix.length > 0 ? `

` : ""}${block.trimEnd()}
`;
}
function findFirstTableStart(config) {
  const lines = config.match(/[^\n]*\n?|$/g) ?? [];
  let offset = 0;
  let multilineQuote = null;
  for (const line of lines) {
    if (line.length === 0)
      break;
    const multilineScan = scanTomlMultilineLine(line, multilineQuote);
    multilineQuote = multilineScan.nextQuote;
    if (multilineScan.wasInside) {
      offset += line.length;
      continue;
    }
    if (isTomlTableHeaderLine(line))
      return offset;
    offset += line.length;
  }
  return config.length;
}
function insertSetting(sectionText, key, value) {
  const lines = sectionText.split(`
`);
  lines.splice(1, 0, `${key} = ${value}`);
  return lines.join(`
`);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function tomlTableHeaderMatches(line, headerLine, targetHeaderPath) {
  const normalizedLine = stripUnquotedInlineComment(line).trim();
  if (normalizedLine === headerLine)
    return true;
  if (!targetHeaderPath)
    return false;
  const candidateHeaderPath = parseTomlTableHeader(normalizedLine);
  if (!candidateHeaderPath || candidateHeaderPath.length !== targetHeaderPath.length)
    return false;
  return candidateHeaderPath.every((part, index) => part === targetHeaderPath[index]);
}
function parseTomlTableHeader(line) {
  const normalizedLine = stripUnquotedInlineComment(line).trim();
  if (!normalizedLine.startsWith("[") || !normalizedLine.endsWith("]") || normalizedLine.startsWith("[["))
    return null;
  return parseTomlDottedKey(normalizedLine.slice(1, -1).trim());
}
function isTomlTableHeaderLine(line) {
  const normalizedLine = stripUnquotedInlineComment(line).trim();
  return normalizedLine.startsWith("[") && normalizedLine.endsWith("]");
}
function scanTomlMultilineLine(line, currentQuote) {
  if (currentQuote) {
    return {
      wasInside: true,
      nextQuote: findTomlMultilineDelimiter(line, currentQuote, 0) === -1 ? currentQuote : null
    };
  }
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === "#")
      break;
    const delimiter = line.startsWith('"""', index) ? '"""' : line.startsWith("'''", index) ? "'''" : null;
    if (delimiter) {
      const closingIndex = findTomlMultilineDelimiter(line, delimiter, index + delimiter.length);
      return { wasInside: false, nextQuote: closingIndex === -1 ? delimiter : null };
    }
    if (char === '"' || char === "'")
      quote = char;
    index += 1;
  }
  return { wasInside: false, nextQuote: null };
}
function findTomlMultilineDelimiter(line, delimiter, startIndex) {
  let index = line.indexOf(delimiter, startIndex);
  while (index !== -1) {
    if (delimiter === "'''" || countPrecedingBackslashes(line, index) % 2 === 0)
      return index;
    index = line.indexOf(delimiter, index + 1);
  }
  return -1;
}
function countPrecedingBackslashes(line, index) {
  let count = 0;
  let cursor = index - 1;
  while (cursor >= 0 && line[cursor] === "\\") {
    count += 1;
    cursor -= 1;
  }
  return count;
}
function findUnquotedAssignment(line) {
  return findUnquotedCharacter(line, "=", 0);
}
function findUnquotedComment(line, startIndex) {
  return findUnquotedCharacter(line, "#", startIndex);
}
function findUnquotedCharacter(line, target, startIndex) {
  let quote = null;
  let index = startIndex;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === target)
      return index;
    if (char === "#")
      return -1;
    index += 1;
  }
  return -1;
}
function tomlPathMatches(candidate, target) {
  return candidate.length === target.length && candidate.every((part, index) => part === target[index]);
}
function replaceTomlAssignmentValue(line, assignmentIndex, value) {
  const newline = line.endsWith(`
`) ? `
` : "";
  const lineBody = newline ? line.slice(0, -1) : line;
  const commentIndex = findUnquotedComment(lineBody, assignmentIndex + 1);
  const comment = commentIndex === -1 ? "" : ` ${lineBody.slice(commentIndex).trimStart()}`;
  return `${lineBody.slice(0, assignmentIndex + 1)} ${value}${comment}${newline}`;
}
function findTomlMultilineValueEnd(text, startOffset, quote) {
  const lines = text.slice(startOffset).match(/[^\n]*\n?|$/g) ?? [];
  let offset = startOffset;
  let currentQuote = quote;
  for (const line of lines) {
    if (line.length === 0)
      break;
    const scan = scanTomlMultilineLine(line, currentQuote);
    currentQuote = scan.nextQuote;
    offset += line.length;
    if (currentQuote === null)
      return offset;
  }
  return text.length;
}
function stripUnquotedInlineComment(line) {
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "#")
      return line.slice(0, index);
    index += 1;
  }
  return line;
}
function parseTomlDottedKey(input) {
  const parts = [];
  let index = 0;
  while (index < input.length) {
    index = skipWhitespace(input, index);
    const parsedKey = parseTomlKeyPart(input, index);
    if (!parsedKey)
      return null;
    parts.push(parsedKey.value);
    index = skipWhitespace(input, parsedKey.nextIndex);
    if (index === input.length)
      return parts;
    if (input[index] !== ".")
      return null;
    index += 1;
  }
  return parts.length > 0 ? parts : null;
}
function parseTomlKeyPart(input, startIndex) {
  const quote = input[startIndex];
  if (quote === "'")
    return parseLiteralTomlString(input, startIndex);
  if (quote === '"')
    return parseBasicTomlString(input, startIndex);
  return parseBareTomlKey(input, startIndex);
}
function parseLiteralTomlString(input, startIndex) {
  let index = startIndex + 1;
  let value = "";
  while (index < input.length) {
    const char = input[index];
    if (char === "'")
      return { value, nextIndex: index + 1 };
    value += char;
    index += 1;
  }
  return null;
}
function parseBasicTomlString(input, startIndex) {
  let index = startIndex + 1;
  let value = "";
  while (index < input.length) {
    const char = input[index];
    if (char === '"')
      return { value, nextIndex: index + 1 };
    if (char !== "\\") {
      value += char;
      index += 1;
      continue;
    }
    const escaped = parseBasicTomlEscape(input, index);
    if (!escaped)
      return null;
    value += escaped.value;
    index = escaped.nextIndex;
  }
  return null;
}
function parseBasicTomlEscape(input, backslashIndex) {
  const escape = input[backslashIndex + 1];
  if (escape === undefined)
    return null;
  if (escape === "b")
    return { value: "\b", nextIndex: backslashIndex + 2 };
  if (escape === "t")
    return { value: "\t", nextIndex: backslashIndex + 2 };
  if (escape === "n")
    return { value: `
`, nextIndex: backslashIndex + 2 };
  if (escape === "f")
    return { value: "\f", nextIndex: backslashIndex + 2 };
  if (escape === "r")
    return { value: "\r", nextIndex: backslashIndex + 2 };
  if (escape === '"')
    return { value: '"', nextIndex: backslashIndex + 2 };
  if (escape === "\\")
    return { value: "\\", nextIndex: backslashIndex + 2 };
  if (escape === "u")
    return parseUnicodeEscape(input, backslashIndex + 2, 4);
  if (escape === "U")
    return parseUnicodeEscape(input, backslashIndex + 2, 8);
  return null;
}
function parseUnicodeEscape(input, digitsStart, digitCount) {
  const digits = input.slice(digitsStart, digitsStart + digitCount);
  if (digits.length !== digitCount || !/^[0-9A-Fa-f]+$/.test(digits))
    return null;
  const codePoint = Number.parseInt(digits, 16);
  if (codePoint > 1114111)
    return null;
  return { value: String.fromCodePoint(codePoint), nextIndex: digitsStart + digitCount };
}
function parseBareTomlKey(input, startIndex) {
  let index = startIndex;
  while (index < input.length && /[A-Za-z0-9_-]/.test(input[index]))
    index += 1;
  if (index === startIndex)
    return null;
  return { value: input.slice(startIndex, index), nextIndex: index };
}
function skipWhitespace(input, startIndex) {
  let index = startIndex;
  while (index < input.length && /\s/.test(input[index]))
    index += 1;
  return index;
}

// ../src/install/codex-config-toml-sections.ts
function removeTomlSections(config, shouldRemove) {
  return splitTomlSections(config).filter((section) => section.header === null || !shouldRemove(section.header, section)).map((section) => section.text).join("").replace(/\n{3,}/g, `

`);
}
function splitTomlSections(config) {
  const lines = config.match(/[^\n]*\n?|$/g) ?? [];
  const sections = [];
  let current = { header: null, text: "" };
  for (const line of lines) {
    if (line.length === 0)
      break;
    const header = parseTomlHeader2(line);
    if (header !== null) {
      if (current.text.length > 0)
        sections.push(current);
      current = { header, text: line };
    } else {
      current = { ...current, text: current.text + line };
    }
  }
  if (current.text.length > 0)
    sections.push(current);
  return sections;
}
function parsePluginHeaderKey(header) {
  const path = parseTomlDottedKey(header);
  return path?.[0] === "plugins" ? path[1] ?? null : null;
}
function parseAgentHeaderName(header) {
  const path = parseTomlDottedKey(header);
  return path?.[0] === "agents" ? path[1] ?? null : null;
}
function parseJsonString(value) {
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "string" ? parsed : null;
  } catch {
    return null;
  }
}
function parseHookStateHeaderKey(header) {
  const path = parseTomlDottedKey(header);
  if (path?.[0] !== "hooks" || path[1] !== "state")
    return null;
  return path[2] ?? null;
}
function parseTomlHeader2(line) {
  const trimmed = stripTomlLineComment(line).trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]") || trimmed.startsWith("[["))
    return null;
  return trimmed.slice(1, -1);
}
function stripTomlLineComment(line) {
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "#")
      return line.slice(0, index);
    index += 1;
  }
  return line;
}

// ../src/install/codex-model-catalog.ts
import { readFile as readFile4 } from "node:fs/promises";
import { join as join10 } from "node:path";
var CODEX_ASTRA_MODEL = "gpt-6.3-astra";
var FALLBACK_CODEX_MODEL_CATALOG = {
  current: {
    model: CODEX_ASTRA_MODEL,
    modelContextWindow: 600000,
    modelReasoningEffort: "high",
    planModeReasoningEffort: "xhigh"
  },
  managedProfiles: [
    {
      model: "gpt-5.5",
      modelContextWindow: 400000,
      modelReasoningEffort: "high",
      planModeReasoningEffort: "xhigh"
    },
    {
      model: "gpt-5.5",
      modelContextWindow: 1e6,
      modelReasoningEffort: "high",
      planModeReasoningEffort: "xhigh"
    },
    { model: "gpt-5.5", modelContextWindow: 272000 },
    {
      model: "gpt-5.6-sol",
      modelContextWindow: 650000,
      modelReasoningEffort: "high",
      planModeReasoningEffort: "xhigh"
    },
    {
      model: "gpt-6-astra",
      modelContextWindow: 600000,
      modelReasoningEffort: "high",
      planModeReasoningEffort: "xhigh"
    },
    {
      model: "gpt-6.2-astra",
      modelContextWindow: 600000,
      modelReasoningEffort: "high",
      planModeReasoningEffort: "xhigh"
    }
  ]
};
async function readCodexModelCatalog(codexPackageRoot) {
  const catalogPath = join10(codexPackageRoot, "plugin", "model-catalog.json");
  try {
    const parsed = JSON.parse(await readFile4(catalogPath, "utf8"));
    return parseCodexModelCatalog(parsed) ?? FALLBACK_CODEX_MODEL_CATALOG;
  } catch (error) {
    if (error instanceof Error)
      return FALLBACK_CODEX_MODEL_CATALOG;
    throw error;
  }
}
function parseCodexModelCatalog(value) {
  if (!isPlainRecord2(value))
    return null;
  const current = value["current"];
  const managedProfiles = value["managedProfiles"];
  if (!isPlainRecord2(current) || !Array.isArray(managedProfiles))
    return null;
  const model = current["model"];
  const modelContextWindow = current["model_context_window"];
  const modelReasoningEffort = current["model_reasoning_effort"];
  const planModeReasoningEffort = current["plan_mode_reasoning_effort"];
  if (typeof model !== "string" || typeof modelContextWindow !== "number" || typeof modelReasoningEffort !== "string" || typeof planModeReasoningEffort !== "string") {
    return null;
  }
  const parsedManagedProfiles = [];
  for (const profile of managedProfiles) {
    if (!isPlainRecord2(profile))
      return null;
    const match = profile["match"];
    if (!isPlainRecord2(match))
      return null;
    parsedManagedProfiles.push(parseProfileMatch(match));
  }
  return {
    current: { model, modelContextWindow, modelReasoningEffort, planModeReasoningEffort },
    managedProfiles: parsedManagedProfiles
  };
}
function parseProfileMatch(match) {
  const profile = {};
  if (typeof match["model"] === "string")
    profile.model = match["model"];
  if (typeof match["model_context_window"] === "number")
    profile.modelContextWindow = match["model_context_window"];
  if (typeof match["model_reasoning_effort"] === "string")
    profile.modelReasoningEffort = match["model_reasoning_effort"];
  if (typeof match["plan_mode_reasoning_effort"] === "string")
    profile.planModeReasoningEffort = match["plan_mode_reasoning_effort"];
  return profile;
}

// ../src/install/managed-agent-reasoning-defaults.ts
var PREVIOUS_CODEX_ASTRA_MODELS = ["gpt-6-astra", "gpt-6.2-astra"];
var FIRST_CODEX_ASTRA_MODEL = PREVIOUS_CODEX_ASTRA_MODELS[0];
function astraModelBumps(effort) {
  const steps = [];
  let previous = FIRST_CODEX_ASTRA_MODEL;
  for (const model of [...PREVIOUS_CODEX_ASTRA_MODELS.slice(1), CODEX_ASTRA_MODEL]) {
    steps.push({ previous: { model: previous, effort }, current: { model, effort } });
    previous = model;
  }
  return steps;
}
var MANAGED_REASONING_DEFAULT_UPGRADES = new Map([
  [
    "explorer",
    [
      {
        previous: { model: "gpt-5.6-luna-fast", effort: "low" },
        current: { model: "gpt-5.6-terra", effort: "medium" }
      },
      {
        previous: { model: "gpt-5.6-terra", effort: "medium" },
        current: { model: "gpt-5.6-luna", effort: "low" }
      },
      {
        previous: { model: "gpt-5.6-luna", effort: "low" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "low" }
      },
      {
        previous: { model: FIRST_CODEX_ASTRA_MODEL, effort: "low" },
        current: { model: "gpt-6-luna", effort: "low" }
      }
    ]
  ],
  [
    "metis",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "lazycodex-worker-low",
    [
      {
        previous: { model: "gpt-5.6-luna", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "momus",
    [
      {
        previous: { model: "gpt-5.5", effort: "xhigh" },
        current: { model: "gpt-5.6-sol", effort: "ultra" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "ultra" },
        current: { model: "gpt-5.6-terra", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-terra", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "plan",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "xhigh" },
        current: { model: "gpt-5.6-sol", effort: "max" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "max" },
        current: { model: "gpt-5.6-sol", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "lazycodex-worker-medium",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "high" },
        current: { model: "gpt-5.6-luna", effort: "max" }
      },
      {
        previous: { model: "gpt-5.6-luna", effort: "max" },
        current: { model: "gpt-5.6-terra", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-terra", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "lazycodex-worker-high",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "max" },
        current: { model: "gpt-5.6-sol", effort: "medium" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "medium" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "medium" }
      },
      ...astraModelBumps("medium")
    ]
  ],
  [
    "lazycodex-code-reviewer",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "xhigh" },
        current: { model: "gpt-5.6-terra", effort: "medium" }
      },
      {
        previous: { model: "gpt-5.6-terra", effort: "medium" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "medium" }
      },
      ...astraModelBumps("medium")
    ]
  ],
  [
    "lazycodex-clone-fidelity-reviewer",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "xhigh" },
        current: { model: "gpt-5.6-terra", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-terra", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "lazycodex-qa-executor",
    [
      {
        previous: { model: "gpt-5.6-terra", effort: "medium" },
        current: { model: "gpt-5.6-luna", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-luna", effort: "high" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "high" }
      },
      ...astraModelBumps("high")
    ]
  ],
  [
    "lazycodex-gate-reviewer",
    [
      {
        previous: { model: "gpt-5.6-sol", effort: "xhigh" },
        current: { model: "gpt-5.6-sol", effort: "high" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "high" },
        current: { model: "gpt-5.6-sol", effort: "low" }
      },
      {
        previous: { model: "gpt-5.6-sol", effort: "low" },
        current: { model: FIRST_CODEX_ASTRA_MODEL, effort: "low" }
      },
      ...astraModelBumps("low")
    ]
  ]
]);
function resolveManagedAgentReasoning(input) {
  const steps = MANAGED_REASONING_DEFAULT_UPGRADES.get(input.agentName);
  if (steps === undefined)
    return input.preserved.effort;
  const latest = steps[steps.length - 1];
  if (latest === undefined)
    return input.preserved.effort;
  const bundledMatchesCurrentEffort = input.bundledEffort === latest.current.effort && steps.some((step) => input.bundledModel === step.current.model && input.bundledEffort === step.current.effort);
  if (!bundledMatchesCurrentEffort)
    return input.preserved.effort;
  const preservedMatchesAnyStep = steps.some((step) => input.preserved.model === step.previous.model && input.preserved.effort === step.previous.effort);
  return preservedMatchesAnyStep ? latest.current.effort : input.preserved.effort;
}

// ../src/install/preserved-agent-settings.ts
async function capturePreservedAgentReasoning(input) {
  const agentsDir = join11(input.codexHome, "agents");
  if (!await exists(agentsDir))
    return new Map;
  const preserved = new Map;
  const agentEntries = await readdir(agentsDir, { withFileTypes: true });
  for (const entry of agentEntries) {
    if (!entry.name.endsWith(".toml"))
      continue;
    const content = await readTextIfExists(join11(agentsDir, entry.name));
    if (content === null)
      continue;
    const effort = extractReasoningEffort(content);
    if (effort !== null) {
      preserved.set(agentNameFromToml(entry.name), {
        model: extractModel(content),
        effort
      });
    }
  }
  return preserved;
}
async function capturePreservedAgentServiceTier(input) {
  const agentsDir = join11(input.codexHome, "agents");
  if (!await exists(agentsDir))
    return new Map;
  const preserved = new Map;
  const agentEntries = await readdir(agentsDir, { withFileTypes: true });
  for (const entry of agentEntries) {
    if (!entry.name.endsWith(".toml"))
      continue;
    const content = await readTextIfExists(join11(agentsDir, entry.name));
    if (content === null)
      continue;
    preserved.set(agentNameFromToml(entry.name), extractServiceTier(content));
  }
  return preserved;
}
async function restorePreservedReasoning(input) {
  if (input.value === undefined)
    return;
  const content = await readFile5(input.target, "utf8");
  const bundledEffort = extractReasoningEffort(content);
  const effort = resolveManagedAgentReasoning({
    agentName: input.agentName,
    bundledModel: extractModel(content),
    bundledEffort,
    preserved: input.value
  });
  if (bundledEffort === effort)
    return;
  const replacement = replaceTopLevelStringSetting(content, "model_reasoning_effort", effort, {
    insertIfMissing: false
  });
  if (!replacement.replaced)
    return;
  await writeFile3(input.linkPath, replacement.content);
}
async function restorePreservedServiceTier(input) {
  if (!input.preserved)
    return;
  const content = await readFile5(input.linkPath, "utf8");
  if (extractServiceTier(content) === input.value)
    return;
  const replacement = replaceTopLevelStringSetting(content, "service_tier", input.value, { insertIfMissing: true });
  if (!replacement.replaced)
    return;
  await writeFile3(input.linkPath, replacement.content);
}
async function restorePreservedModel(input) {
  if (input.value === null)
    return;
  const content = await readFile5(input.linkPath, "utf8");
  if (extractModel(content) === input.value)
    return;
  const replacement = replaceTopLevelStringSetting(content, "model", input.value, { insertIfMissing: true });
  if (!replacement.replaced)
    return;
  await writeFile3(input.linkPath, replacement.content);
}
async function readTextIfExists(path) {
  try {
    return await readFile5(path, "utf8");
  } catch (error) {
    if (nodeErrorCode(error) === "ENOENT")
      return null;
    throw error;
  }
}
function extractModel(content) {
  return extractTopLevelStringSetting(content, "model");
}
function extractReasoningEffort(content) {
  return extractTopLevelStringSetting(content, "model_reasoning_effort");
}
function extractServiceTier(content) {
  return extractTopLevelStringSetting(content, "service_tier");
}
function extractTopLevelStringSetting(content, key) {
  for (const line of content.split(/\n/)) {
    if (isSectionHeader(line))
      return null;
    const rawValue = topLevelStringSettingRawValue(line, key);
    if (rawValue === undefined)
      continue;
    const parsed = parseJsonString(rawValue);
    if (parsed !== null)
      return parsed;
  }
  return null;
}
function replaceTopLevelStringSetting(content, key, value, options) {
  const lines = content.split(/\n/);
  for (let index = 0;index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined || isSectionHeader(line))
      break;
    if (topLevelStringSettingRawValue(line, key) === undefined)
      continue;
    if (value === null) {
      lines.splice(index, 1);
      return { content: lines.join(`
`), replaced: true };
    }
    lines[index] = line.replace(/=\s*"(?:[^"\\]|\\.)*"/, `= ${JSON.stringify(value)}`);
    return { content: lines.join(`
`), replaced: true };
  }
  if (value === null || !options.insertIfMissing)
    return { content, replaced: false };
  lines.splice(topLevelInsertionIndex(lines), 0, `${key} = ${JSON.stringify(value)}`);
  return { content: lines.join(`
`), replaced: true };
}
function topLevelStringSettingRawValue(line, key) {
  const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*("(?:[^"\\]|\\.)*")/);
  if (match === null)
    return;
  const settingKey = match[1];
  const rawValue = match[2];
  if (settingKey !== key || rawValue === undefined)
    return;
  return rawValue;
}
function topLevelInsertionIndex(lines) {
  const sectionIndex = lines.findIndex((line) => isSectionHeader(line));
  const topLevelEnd = sectionIndex === -1 ? lines.length : sectionIndex;
  let insertionIndex = topLevelEnd;
  while (insertionIndex > 0 && lines[insertionIndex - 1] === "") {
    insertionIndex -= 1;
  }
  return insertionIndex;
}
function isSectionHeader(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("[") && trimmed.endsWith("]");
}
function agentNameFromToml(fileName) {
  return fileName.endsWith(".toml") ? fileName.slice(0, -".toml".length) : fileName;
}
async function exists(path) {
  try {
    await lstat2(path);
    return true;
  } catch (error) {
    if (nodeErrorCode(error) !== "ENOENT")
      throw error;
    return false;
  }
}
function nodeErrorCode(error) {
  if (!(error instanceof Error) || !("code" in error))
    return null;
  return typeof error.code === "string" ? error.code : null;
}

// ../src/install/agent-model-overrides.ts
var RECEIPT_FILE = ".lazycodex-agent-models.json";
async function readAgentModelReceipts(codexHome) {
  const content = await readTextIfExists(receiptPath(codexHome));
  if (content === null)
    return new Map;
  const parsed = parseJson(content);
  if (!isPlainRecord2(parsed))
    return new Map;
  const receipts = new Map;
  for (const [name, value] of Object.entries(parsed)) {
    if (!isPlainRecord2(value))
      continue;
    const model = value["model"];
    const reasoningEffort = value["reasoningEffort"];
    receipts.set(name, {
      ...typeof model === "string" ? { model } : {},
      ...typeof reasoningEffort === "string" ? { reasoningEffort } : {}
    });
  }
  return receipts;
}
async function writeAgentModelReceipts(codexHome, receipts) {
  const path = receiptPath(codexHome);
  if (receipts.size === 0) {
    await rm5(path, { force: true });
    return;
  }
  await writeFile4(path, `${JSON.stringify(Object.fromEntries(receipts), null, "\t")}
`);
}
async function applyAgentOverride(input) {
  if (input.override === undefined)
    return;
  let content = await readFile6(input.linkPath, "utf8");
  if (input.override.model !== undefined) {
    content = replaceTopLevelStringSetting(content, "model", input.override.model, { insertIfMissing: true }).content;
  }
  if (input.override.reasoningEffort !== undefined) {
    content = replaceTopLevelStringSetting(content, "model_reasoning_effort", input.override.reasoningEffort, {
      insertIfMissing: true
    }).content;
  }
  await writeFile4(input.linkPath, content);
}
function receiptPath(codexHome) {
  return join12(codexHome, "agents", RECEIPT_FILE);
}
function parseJson(content) {
  try {
    return JSON.parse(content);
  } catch (error) {
    if (error instanceof SyntaxError)
      return null;
    throw error;
  }
}

// ../src/install/managed-agent-model-defaults.ts
var PREVIOUSLY_BUNDLED_AGENT_MODELS = new Set([
  "gpt-5.2",
  "gpt-5.4-mini",
  "gpt-5.5",
  "gpt-5.6-luna",
  "gpt-5.6-luna-fast",
  "gpt-5.6-sol",
  "gpt-5.6-terra",
  "gpt-6-astra"
]);
function handEditedAgentModel(installedModel, receipt) {
  if (installedModel === null)
    return null;
  if (receipt?.model !== undefined)
    return installedModel === receipt.model ? null : installedModel;
  return PREVIOUSLY_BUNDLED_AGENT_MODELS.has(installedModel) ? null : installedModel;
}

// ../src/install/file-replace.ts
import { chmod as chmod2, copyFile, rm as rm6, symlink, writeFile as writeFile5 } from "node:fs/promises";
import { basename as basename4, dirname as dirname8, join as join14 } from "node:path";

// ../src/install/codex-config-atomic-write.ts
import {
  chmodSync,
  closeSync,
  constants as constants2,
  fchmodSync,
  fstatSync,
  lstatSync as lstatSync2,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync as readFileSync2,
  readlinkSync,
  realpathSync as realpathSync2,
  renameSync,
  statSync as statSync3,
  unlinkSync,
  writeFileSync
} from "node:fs";
import { basename as basename3, dirname as dirname7, isAbsolute as isAbsolute2, join as join13, resolve as resolve5 } from "node:path";

// ../src/install/as-home-owner.ts
import { existsSync as existsSync3, statSync as statSync2 } from "node:fs";
import { dirname as dirname6 } from "node:path";
function asHomeOwner(codexHome, work) {
  if (process.getuid?.() !== 0)
    return work();
  const { uid, gid } = statSync2(nearestFolder(dirname6(codexHome)));
  if (uid === 0)
    return work();
  const identity = superuserIdentity(codexHome);
  let result;
  try {
    identity.become(uid, gid);
    result = work();
    if (goesOn(result)) {
      identity.restore();
      stop("work on a person's Codex home has to be synchronous");
    }
  } catch (error) {
    throw isRefusal(error) ? new Error(refusal(codexHome, uid), { cause: error }) : error;
  } finally {
    identity.restore();
  }
  return result;
}
function nearestFolder(path) {
  return existsSync3(path) || dirname6(path) === path ? path : nearestFolder(dirname6(path));
}
function superuserIdentity(codexHome) {
  const { getgroups, setgroups, getegid, setegid, geteuid, seteuid } = process;
  if (!getgroups || !setgroups || !getegid || !setegid || !geteuid || !seteuid) {
    throw new Error(`This runtime cannot change ${codexHome} as the superuser. Run the command again without sudo.`);
  }
  const groups = getgroups();
  const gid = getegid();
  return {
    become(ownerUid, ownerGid) {
      setgroups([ownerGid]);
      setegid(ownerGid);
      seteuid(ownerUid);
      if (geteuid() !== ownerUid || getegid() !== ownerGid)
        throw new Error("the owner's rights were not taken on");
    },
    restore() {
      try {
        seteuid(0);
        setegid(gid);
        setgroups(groups);
        if (geteuid() === 0 && getegid() === gid)
          return;
      } catch {}
      stop("the superuser's rights could not be restored");
    }
  };
}
function goesOn(result) {
  return typeof result?.then === "function";
}
function stop(reason) {
  process.stderr.write(`omo: ${reason}; stopping here
`);
  process.exit(1);
}
function isRefusal(error) {
  return error instanceof Error && "code" in error && (error.code === "EACCES" || error.code === "EPERM");
}
function refusal(codexHome, uid) {
  return `${codexHome} holds something that its owner may not change, and it is not changed as the superuser either. Run "sudo chown -R ${uid} ${codexHome}", then run this command again without sudo.`;
}

// ../src/install/codex-config-atomic-write.ts
var RENAME_RETRY_DELAYS_MS = [10, 25, 50];
var RETRIABLE_RENAME_CODES = new Set(["EPERM", "EBUSY"]);
var OPEN_NO_LINK = constants2.O_RDONLY | (constants2.O_NOFOLLOW ?? 0) | (constants2.O_NONBLOCK ?? 0);
var CODEX_CONFIG_MODE = 384;
var BACKUP_SUFFIX = /^\.backup-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z$/;
function readCodexConfig(configPath, options = {}) {
  return asHomeOwner(dirname7(configPath), () => {
    if (options.create === true)
      mkdirSync(dirname7(configPath), { recursive: true });
    return ignoring(["ENOENT"], () => readFileSync2(configPath, "utf8"));
  });
}
function writeCodexConfig(configPath, content, backup) {
  asHomeOwner(dirname7(configPath), () => {
    if (backup !== undefined)
      writeFileSync(backup.path, backup.content, { mode: CODEX_CONFIG_MODE });
    const target = resolveSymlinkTarget(configPath);
    if (ignoring(["ENOENT"], () => readFileSync2(target, "utf8")) === content)
      ensureOwnerOnly(target);
    else
      writeFileAtomicSync(target, content, CODEX_CONFIG_MODE);
    const directory = dirname7(configPath);
    for (const name of readdirSync(directory)) {
      if (!name.startsWith(basename3(configPath)) || !BACKUP_SUFFIX.test(name.slice(basename3(configPath).length)))
        continue;
      ensureOwnerOnly(join13(directory, name));
    }
  });
}
function ensureOwnerOnly(path) {
  if (!lstatSync2(path).isFile())
    return;
  const file = ignoring(["ELOOP", "EACCES", "ENOENT"], () => openSync(path, OPEN_NO_LINK));
  if (file === undefined)
    return;
  try {
    const stats = fstatSync(file);
    if (!stats.isFile() || (stats.mode & 63) === 0)
      return;
    ignoring(["EROFS"], () => {
      try {
        fchmodSync(file, CODEX_CONFIG_MODE);
      } catch (error) {
        if (stats.uid !== 0 || process.geteuid?.() === 0 || !hasCode(error, ["EPERM"]))
          throw error;
        writeFileAtomicSync(path, readFileSync2(file, "utf8"), CODEX_CONFIG_MODE);
      }
    });
  } catch (error) {
    if (!hasCode(error, ["EPERM", "EACCES"]))
      throw error;
  } finally {
    closeSync(file);
  }
}
function hasCode(error, codes) {
  return error instanceof Error && "code" in error && codes.includes(String(error.code));
}
function ignoring(codes, work) {
  try {
    return work();
  } catch (error) {
    if (hasCode(error, codes))
      return;
    throw error;
  }
}
async function writeFileAtomic(targetPath, data, mode) {
  writeFileAtomicSync(targetPath, data, mode);
}
function writeFileAtomicSync(targetPath, data, mode) {
  const writeTarget = resolveSymlinkTarget(targetPath);
  const temporaryPath = join13(dirname7(writeTarget), `.tmp-${basename3(writeTarget)}-${process.pid}-${Date.now()}`);
  writeFileSync(temporaryPath, data, { mode, flag: "wx" });
  try {
    if (mode !== undefined)
      chmodSync(temporaryPath, mode);
    renameWithRetry(temporaryPath, writeTarget);
  } catch (error) {
    ignoring(["ENOENT", "EACCES", "EPERM", "EBUSY"], () => unlinkSync(temporaryPath));
    throw error;
  }
}
function resolveSymlinkTarget(targetPath) {
  const stats = ignoring(["ENOENT", "ENOTDIR"], () => lstatSync2(targetPath));
  if (stats === undefined || !stats.isSymbolicLink())
    return targetPath;
  const real = ignoring(["ENOENT"], () => realpathSync2(targetPath));
  if (real !== undefined)
    return real;
  const linkValue = readlinkSync(targetPath);
  return isAbsolute2(linkValue) ? linkValue : resolve5(dirname7(targetPath), linkValue);
}
function renameWithRetry(fromPath, toPath) {
  for (const delayMs of RENAME_RETRY_DELAYS_MS) {
    try {
      return renameSync(fromPath, toPath);
    } catch (error) {
      if (!hasCode(error, [...RETRIABLE_RENAME_CODES]))
        throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delayMs);
    }
  }
  renameSync(fromPath, toPath);
}

// ../src/install/file-replace.ts
var nextTemporary = 0;
async function replaceEntry(targetPath, stage) {
  nextTemporary += 1;
  const temporaryPath = join14(dirname8(targetPath), `.${basename4(targetPath)}.omo-${process.pid}-${Date.now()}-${nextTemporary}`);
  try {
    await stage(temporaryPath);
    renameWithRetry(temporaryPath, targetPath);
  } catch (error) {
    await rm6(temporaryPath, { force: true }).catch(() => {
      return;
    });
    throw error;
  }
}
function replaceFileWithCopy(targetPath, sourcePath) {
  return replaceEntry(targetPath, (temporaryPath) => copyFile(sourcePath, temporaryPath));
}
function replaceFileWithContent(targetPath, content, mode) {
  return replaceEntry(targetPath, async (temporaryPath) => {
    await writeFile5(temporaryPath, content);
    if (mode !== undefined)
      await chmod2(temporaryPath, mode);
  });
}
function replaceWithSymlink(targetPath, linkTarget) {
  return replaceEntry(targetPath, (temporaryPath) => symlink(linkTarget, temporaryPath));
}

// ../src/install/retired-managed-agent-purge.ts
import { lstat as lstat3, readFile as readFile7, rm as rm7 } from "node:fs/promises";
import { join as join15 } from "node:path";
import { createHash as createHash4 } from "node:crypto";
var librarianDigests = new Set([
  "8ad6aa534bc942e0d4acd43c16aab56f47ed8a90610f3459dc8a70d977d91cd7",
  "065e11abd54ef008c1abd62d3bba9a9a3301a3bf6c7a56d599d8b06311657213",
  "c4b3db5b0b3da941a3b401285e5252911eac5b7959f83c24ca390f8a3884b07e",
  "ee2518fcbe107028a64ee851d5acdef009482cacfdf2e7442265d4cc88d0355e",
  "30ad8466e73c6c14256f4aa4086a830929f0af78ba26cc75adb94d803b81c6e8",
  "208badb2edf81875145419f5080df747a318616bc803f8027c4ce26b8f11e67c",
  "59b0e8a9b82c9beab4f6527ff8c1174aefaa8c46ef6d34abb613cea5232b79dd",
  "e1805bb992efa8888f7585de810aa958810e6fe80693dbdff4f72fceb35009c4",
  "2fbbe21fedee671a590e648019d967b4a189ba94eb41abdac2721c26ad055c29"
]);
async function planLibrarianRetirement(config, codexHome) {
  const section = findTomlSection(config, "agents.librarian");
  const registration = `[agents.librarian]
config_file = "./agents/librarian.toml"`;
  if (section && section.text.trim().replaceAll(`\r
`, `
`) !== registration)
    return { config };
  const agents = join15(codexHome, "agents");
  const path = join15(agents, "librarian.toml");
  const cleaned = section ? config.slice(0, section.start) + config.slice(section.end) : config;
  if (await exists2(agents) && !(await lstat3(agents)).isDirectory())
    return { config };
  if (!await exists2(path))
    return { config: cleaned };
  if (!(await lstat3(path)).isFile())
    return { config };
  const content = (await readFile7(path, "utf8")).replaceAll(`\r
`, `
`);
  if (!librarianDigests.has(createHash4("sha256").update(content).digest("hex")))
    return { config };
  return { config: cleaned, removeAfterWrite: path };
}
var RETIRED_MANAGED_AGENT_FILES = [
  {
    fileName: "codex-ultrawork-reviewer.toml",
    requiredMarkers: [
      'name = "codex-ultrawork-reviewer"',
      'description = "Strict ultrawork verification reviewer.',
      'developer_instructions = """You are the ultrawork verification reviewer.'
    ]
  }
];
async function purgeRetiredManagedAgentFiles(input) {
  const agentsDir = join15(input.codexHome, "agents");
  if (!await exists2(agentsDir))
    return;
  for (const retiredAgent of RETIRED_MANAGED_AGENT_FILES) {
    const agentPath = join15(agentsDir, retiredAgent.fileName);
    if (!await exists2(agentPath))
      continue;
    const agentStat = await lstat3(agentPath);
    if (agentStat.isDirectory() && !agentStat.isSymbolicLink())
      continue;
    const content = await readTextIfExists2(agentPath);
    if (content === null || !hasRequiredMarkers(content, retiredAgent.requiredMarkers))
      continue;
    await rm7(agentPath, { force: true });
  }
}
function hasRequiredMarkers(content, markers) {
  return markers.every((marker) => content.includes(marker));
}
async function readTextIfExists2(path) {
  try {
    return await readFile7(path, "utf8");
  } catch (error) {
    if (nodeErrorCode2(error) === "ENOENT")
      return null;
    throw error;
  }
}
async function exists2(path) {
  try {
    await lstat3(path);
    return true;
  } catch (error) {
    if (nodeErrorCode2(error) !== "ENOENT")
      throw error;
    return false;
  }
}
function nodeErrorCode2(error) {
  if (!(error instanceof Error) || !("code" in error))
    return null;
  return typeof error.code === "string" ? error.code : null;
}

// ../src/install/default-agent-role.ts
import { createHash as createHash5 } from "node:crypto";
import { lstat as lstat4, readFile as readFile8, rm as rm8 } from "node:fs/promises";
import { join as join16 } from "node:path";

// ../src/install/codex-config-agents.ts
var LEGACY_MANAGED_CODEX_AGENT_NAMES_TO_PURGE = ["codex-ultrawork-reviewer"];
var CURRENT_MANAGED_CODEX_AGENT_NAMES = [
  "explorer",
  "lazycodex-worker-high",
  "lazycodex-worker-low",
  "lazycodex-worker-medium",
  "metis",
  "momus",
  "plan"
];
var MANAGED_CODEX_AGENT_NAMES = [
  ...LEGACY_MANAGED_CODEX_AGENT_NAMES_TO_PURGE,
  ...CURRENT_MANAGED_CODEX_AGENT_NAMES
];
function removeStaleManagedAgentBlocks(config, keepAgentNames) {
  const managedAgentNames = new Set(MANAGED_CODEX_AGENT_NAMES);
  return splitTomlSections(config).filter((section) => {
    if (section.header === null)
      return true;
    const agentName = parseAgentHeaderName(section.header);
    if (agentName === null || !managedAgentNames.has(agentName) || keepAgentNames.has(agentName))
      return true;
    return !section.text.includes(`config_file = ${JSON.stringify(`./agents/${agentName}.toml`)}`);
  }).map((section) => section.text).join("").replace(/\n{3,}/g, `

`);
}
function hasForeignAgentRegistration(config, agentConfig) {
  const section = findTomlSection(config, `agents.${tomlKeySegment(agentConfig.name)}`);
  if (!section)
    return false;
  return !section.text.includes(`config_file = ${JSON.stringify(agentConfig.configFile)}`);
}
function ensureAgentConfig(config, agentConfig) {
  const header = `agents.${tomlKeySegment(agentConfig.name)}`;
  const section = findTomlSection(config, header);
  const configFile = JSON.stringify(agentConfig.configFile);
  if (!section)
    return appendBlock(config, `[${header}]
config_file = ${configFile}
`);
  return replaceOrInsertSetting(config, section, "config_file", configFile);
}
function tomlKeySegment(value) {
  return /^[A-Za-z0-9_-]+$/.test(value) ? value : JSON.stringify(value);
}

// ../src/install/default-agent-role.ts
var REGISTRATION = { name: "default", configFile: "./agents/default.toml" };
var defaultAgentRolePath = (codexHome) => join16(codexHome, "agents", "default.toml");
var receiptPath2 = (codexHome) => join16(codexHome, "agents", ".lazycodex-default.sha256");
async function defaultAgentRoleOwner(codexHome) {
  const digest = await readIfPresent(receiptPath2(codexHome));
  const entry = await lstat4(defaultAgentRolePath(codexHome)).catch((error) => {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return null;
    throw error;
  });
  if (entry === null)
    return digest === null ? "nobody" : "installer";
  if (!entry.isFile())
    return "user";
  return digest === hash(await readFile8(defaultAgentRolePath(codexHome), "utf8")) ? "installer" : "user";
}
function withoutDefaultAgentRole(config) {
  if (hasForeignAgentRegistration(config, REGISTRATION))
    return config;
  return splitTomlSections(config).filter((section) => section.header === null || parseAgentHeaderName(section.header) !== REGISTRATION.name).map((section) => section.text).join("");
}
async function removeDefaultAgentRole(codexHome) {
  await rm8(defaultAgentRolePath(codexHome), { force: true });
  await rm8(receiptPath2(codexHome), { force: true });
}
async function installDefaultAgentRole(input) {
  const target = defaultAgentRolePath(input.codexHome);
  const configPath = join16(input.codexHome, "config.toml");
  const config = readCodexConfig(configPath) ?? "";
  const owner = await defaultAgentRoleOwner(input.codexHome);
  if (!input.enabled) {
    if (owner === "installer") {
      const next = withoutDefaultAgentRole(config);
      if (next !== config)
        writeCodexConfig(configPath, next);
      await removeDefaultAgentRole(input.codexHome);
    }
    return null;
  }
  if (owner === "user" || hasForeignAgentRegistration(config, REGISTRATION)) {
    throw new Error("Preserved user-owned agents.default / agents/default.toml. Move it aside to install the LazyCodex fallback, or set [codex].agents.default.disable = true in omo.jsonc. Explicit LazyCodex roles remain required.");
  }
  const worker = await readFile8(input.worker.path, "utf8");
  const content = worker.replace(/^name\s*=\s*["']lazycodex-worker-medium["']\s*$/m, 'name = "default"');
  if (content === worker)
    throw new Error("Cannot derive default: medium worker has no matching internal name");
  await writeFileAtomic(target, content);
  await writeFileAtomic(receiptPath2(input.codexHome), hash(content));
  return { name: "default.toml", path: target, target: input.worker.target };
}
async function readIfPresent(path) {
  try {
    return await readFile8(path, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return null;
    throw error;
  }
}
function hash(content) {
  return createHash5("sha256").update(content).digest("hex");
}

// ../src/install/link-cached-plugin-agents.ts
var MANIFEST_FILE = ".installed-agents.json";
async function linkCachedPluginAgents(input) {
  const bundledAgents = await discoverBundledAgents(input.pluginRoot);
  await purgeRetiredManagedAgentFiles({ codexHome: input.codexHome });
  if (bundledAgents.length === 0) {
    await writeManifest(input.pluginRoot, []);
    return [];
  }
  const agentsDir = join17(input.codexHome, "agents");
  await mkdir4(agentsDir, { recursive: true });
  const previousReceipts = await readAgentModelReceipts(input.codexHome);
  const receipts = new Map;
  const linked = [];
  for (const agentPath of bundledAgents) {
    const agentFileName = basename5(agentPath);
    const agentName = agentNameFromToml2(agentFileName);
    const linkPath = join17(agentsDir, agentFileName);
    receipts.set(agentName, await syncAgentFile({
      ...input,
      agentName,
      agentPath,
      linkPath,
      previousReceipt: previousReceipts.get(agentName)
    }));
    linked.push({ name: agentFileName, path: linkPath, target: agentPath });
  }
  await writeAgentModelReceipts(input.codexHome, receipts);
  const worker = linked.find((entry) => entry.name === "lazycodex-worker-medium.toml");
  if (worker !== undefined) {
    const fallback = await installDefaultAgentRole({
      codexHome: input.codexHome,
      worker,
      enabled: input.defaultRoleEnabled !== false
    });
    if (fallback !== null)
      linked.push(fallback);
  }
  await writeManifest(input.pluginRoot, linked.map((entry) => entry.path));
  return linked;
}
async function syncAgentFile(input) {
  const installed = await readTextIfExists(input.linkPath);
  const installedModel = installed === null ? null : extractModel(installed);
  const preservedReasoning = input.preservedReasoning?.get(input.agentName);
  const override = input.agentOverrides?.get(input.agentName);
  await replaceWithCopy(input.linkPath, input.agentPath);
  await restorePreservedModel({
    linkPath: input.linkPath,
    value: handEditedAgentModel(installedModel, input.previousReceipt)
  });
  await restorePreservedReasoning({
    agentName: input.agentName,
    linkPath: input.linkPath,
    target: input.agentPath,
    value: preservedReasoning?.effort === input.previousReceipt?.reasoningEffort ? undefined : preservedReasoning
  });
  await restorePreservedServiceTier({
    linkPath: input.linkPath,
    preserved: input.preservedServiceTier?.has(input.agentName) ?? false,
    value: input.preservedServiceTier?.get(input.agentName) ?? null
  });
  await applyAgentOverride({ linkPath: input.linkPath, override });
  const model = override?.model ?? extractModel(await readFile9(input.agentPath, "utf8"));
  return {
    ...model === null ? {} : { model },
    ...override?.reasoningEffort === undefined ? {} : { reasoningEffort: override.reasoningEffort }
  };
}
async function discoverBundledAgents(pluginRoot) {
  const componentsRoot = join17(pluginRoot, "components");
  if (!await exists3(componentsRoot))
    return [];
  const componentEntries = await readdir2(componentsRoot, { withFileTypes: true });
  const agents = [];
  for (const entry of componentEntries) {
    if (!entry.isDirectory())
      continue;
    const agentsRoot = join17(componentsRoot, entry.name, "agents");
    if (!await exists3(agentsRoot))
      continue;
    const agentEntries = await readdir2(agentsRoot, { withFileTypes: true });
    for (const file of agentEntries) {
      if (!file.isFile() || !file.name.endsWith(".toml"))
        continue;
      agents.push(join17(agentsRoot, file.name));
    }
  }
  agents.sort();
  return agents;
}
async function replaceWithCopy(linkPath, target) {
  await assertReplaceable(linkPath);
  await replaceFileWithCopy(linkPath, target);
}
async function assertReplaceable(linkPath) {
  if (!await exists3(linkPath))
    return;
  const entryStat = await lstat5(linkPath);
  if (entryStat.isDirectory() && !entryStat.isSymbolicLink()) {
    throw new Error(`${linkPath} already exists and is a directory; refusing to replace`);
  }
}
async function writeManifest(pluginRoot, agentPaths) {
  const manifestPath = join17(pluginRoot, MANIFEST_FILE);
  const payload = { agents: [...agentPaths].sort() };
  await writeFile6(manifestPath, `${JSON.stringify(payload, null, "\t")}
`);
}
function agentNameFromToml2(fileName) {
  return fileName.endsWith(".toml") ? fileName.slice(0, -".toml".length) : fileName;
}
async function exists3(path) {
  try {
    await lstat5(path);
    return true;
  } catch (error) {
    if (nodeErrorCode3(error) !== "ENOENT")
      throw error;
    return false;
  }
}
function nodeErrorCode3(error) {
  if (!(error instanceof Error) || !("code" in error))
    return null;
  return typeof error.code === "string" ? error.code : null;
}

// ../src/install/codex-cache-bins.ts
import { lstat as lstat8, mkdir as mkdir5, readFile as readFile12, readdir as readdir4, readlink as readlink3, rm as rm11, stat as stat4, writeFile as writeFile7 } from "node:fs/promises";
import { basename as basename6, isAbsolute as isAbsolute4, join as join22, relative as relative2, resolve as resolve8, sep } from "node:path";

// ../src/install/codex-cache-command-shim.ts
var COMMAND_SHIM_MARKER = ":: generated by oh-my-openagent Codex installer";
function hasCommandShimHeader(content) {
  return content.split(`
`, 2)[1]?.trimEnd() === COMMAND_SHIM_MARKER;
}
function windowsNodeDiscoveryLines() {
  const skip = "if not defined OMO_NODE_BINARY goto omo_node_from_path";
  return [
    "setlocal EnableExtensions DisableDelayedExpansion",
    'set "OMO_NODE_BINARY="',
    'set "OMO_NODE_REPL_NODE_PATH=%NODE_REPL_NODE_PATH%"',
    'if exist "%CODEX_HOME%\\config.toml" (',
    `  for /f "tokens=1,* delims==" %%A in ('findstr /R /C:"NODE_REPL_NODE_PATH[ ]*=" "%CODEX_HOME%\\config.toml" 2^>nul') do (`,
    '    set "OMO_NODE_REPL_NODE_PATH=%%B"',
    "  )",
    ")",
    "if not defined OMO_NODE_REPL_NODE_PATH goto omo_node_from_path",
    'set "OMO_NODE_BINARY=%OMO_NODE_REPL_NODE_PATH:"=%"',
    skip,
    'for /f "tokens=* delims= " %%N in ("%OMO_NODE_BINARY%") do set "OMO_NODE_BINARY=%%N"',
    skip,
    `if "%OMO_NODE_BINARY:~0,1%"=="'" set "OMO_NODE_BINARY=%OMO_NODE_BINARY:~1%"`,
    skip,
    `if "%OMO_NODE_BINARY:~-1%"=="'" set "OMO_NODE_BINARY=%OMO_NODE_BINARY:~0,-1%"`,
    skip,
    'if not exist "%OMO_NODE_BINARY%" set "OMO_NODE_BINARY="',
    ":omo_node_from_path",
    'if not defined OMO_NODE_BINARY where node >nul 2>nul && set "OMO_NODE_BINARY=node"'
  ];
}
function windowsCommandShim(targetPath) {
  return [
    "@echo off",
    COMMAND_SHIM_MARKER,
    'if not defined CODEX_HOME set "CODEX_HOME=%USERPROFILE%\\.codex"',
    ...windowsNodeDiscoveryLines(),
    "if not defined OMO_NODE_BINARY (",
    "  echo omo: no Node runtime was discovered from NODE_REPL_NODE_PATH or PATH; rerun LazyCodex install from Codex Desktop 1>&2",
    "  exit /b 127",
    ")",
    `"%OMO_NODE_BINARY%" "${targetPath}" %*`,
    "exit /b %ERRORLEVEL%",
    ""
  ].join(`\r
`);
}

// ../src/install/codex-cache-dangling-bins.ts
import { lstat as lstat6, readFile as readFile10, readdir as readdir3, readlink, rm as rm9, stat as stat3 } from "node:fs/promises";
import { dirname as dirname9, isAbsolute as isAbsolute3, join as join18, resolve as resolve6 } from "node:path";
async function removeDanglingManagedComponentBins(binDir, platform, managedBinNames) {
  const entries = await readdir3(binDir, { withFileTypes: true });
  for (const entry of entries) {
    const binName = managedBinNameForEntry(entry.name, platform);
    if (binName === null || !managedBinNames.has(binName))
      continue;
    const linkPath = join18(binDir, entry.name);
    if (platform === "win32") {
      await removeDanglingGeneratedCommandShim(linkPath);
      continue;
    }
    await removeDanglingManagedSymlink(linkPath);
  }
}
function managedBinNameForEntry(name, platform) {
  if (platform === "win32")
    return name.endsWith(".cmd") ? name.slice(0, -4) : null;
  return name;
}
async function removeDanglingManagedSymlink(linkPath) {
  try {
    const linkStat = await lstat6(linkPath);
    if (!linkStat.isSymbolicLink())
      return;
    const linkTarget = await readlink(linkPath);
    const target = isAbsolute3(linkTarget) ? linkTarget : resolve6(dirname9(linkPath), linkTarget);
    if (!await isFileSystemEntry(target) && isManagedComponentBinTarget(target))
      await rm9(linkPath, { force: true });
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return;
    throw error;
  }
}
async function removeDanglingGeneratedCommandShim(linkPath) {
  try {
    const linkStat = await lstat6(linkPath);
    if (!linkStat.isFile())
      return;
    const content = await readFile10(linkPath, "utf8");
    if (!content.includes(COMMAND_SHIM_MARKER))
      return;
    const target = extractCommandShimTarget(content);
    if (target !== null && !await isFileSystemEntry(target) && isManagedComponentBinTarget(target))
      await rm9(linkPath, { force: true });
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return;
    throw error;
  }
}
async function isFileSystemEntry(path) {
  try {
    await stat3(path);
    return true;
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}
function extractCommandShimTarget(content) {
  const match = /"([^"\r\n]+components[\\/][^"\r\n]+[\\/]dist[\\/]cli\.js)" %\*/.exec(content);
  return match?.[1] ?? null;
}
function isManagedComponentBinTarget(target) {
  const parts = target.split(/[\\/]+/);
  const suffix = parts.slice(-4);
  return suffix[0] === "components" && suffix[2] === "dist" && suffix[3] === "cli.js" && (hasOmoPluginCachePrefix(parts, parts.length - 4) || hasOmoCodexPluginPrefix(parts, parts.length - 4));
}
function hasOmoPluginCachePrefix(parts, endExclusive) {
  for (let index = 0;index < endExclusive - 4; index += 1) {
    if (parts[index] === "plugins" && parts[index + 1] === "cache" && parts[index + 2] === "sisyphuslabs" && parts[index + 3] === "omo") {
      return index + 4 < endExclusive;
    }
  }
  return false;
}
function hasOmoCodexPluginPrefix(parts, endExclusive) {
  for (let index = 0;index <= endExclusive - 3; index += 1) {
    if (parts[index] === "packages" && parts[index + 1] === "omo-codex" && parts[index + 2] === "plugin")
      return true;
  }
  return false;
}

// ../src/install/codex-cache-legacy-bins.ts
import { lstat as lstat7, readlink as readlink2, rm as rm10 } from "node:fs/promises";
import { join as join20 } from "node:path";

// ../src/install/codex-generated-file.ts
import { open as open3, readFile as readFile11 } from "node:fs/promises";
import { join as join19, resolve as resolve7 } from "node:path";
var HEADER_BYTES = 4096;
var EXECUTABLE_MAGIC = [
  [127, 69, 76, 70],
  [254, 237, 250, 206],
  [254, 237, 250, 207],
  [206, 250, 237, 254],
  [207, 250, 237, 254],
  [202, 254, 186, 190],
  [190, 186, 254, 202],
  [77, 90]
];
function isExecutableImage(head) {
  return EXECUTABLE_MAGIC.some((magic) => magic.every((byte, index) => head[index] === byte));
}
async function readGeneratedFileHead(path, homeDir = userHomeDir()) {
  if (await isNativeInstallTarget(path, homeDir))
    return;
  const handle = await open3(path, "r");
  try {
    const head = new Uint8Array(HEADER_BYTES);
    const { bytesRead } = await handle.read(head, 0, HEADER_BYTES, 0);
    const bytes = head.subarray(0, bytesRead);
    return isExecutableImage(bytes) ? undefined : Buffer.from(bytes).toString("utf8");
  } finally {
    await handle.close();
  }
}
async function isNativeInstallTarget(path, homeDir) {
  let record;
  try {
    record = JSON.parse(await readFile11(join19(omoHomeDir(process.env, homeDir), "install.json"), "utf8"));
  } catch {
    return false;
  }
  const binPath = typeof record === "object" && record !== null ? Reflect.get(record, "binPath") : undefined;
  return typeof binPath === "string" && binPath !== "" && resolve7(binPath) === resolve7(path);
}

// ../src/install/codex-cache-legacy-bins.ts
var LEGACY_CODEX_COMPONENT_BINS = [
  { name: "omo", component: "ulw-loop" },
  { name: "codex-comment-checker", component: "comment-checker" },
  { name: "codex-lsp", component: "lsp" },
  { name: "codex-rules", component: "rules" },
  { name: "codex-telemetry", component: "telemetry" },
  { name: "codex-ultrawork", component: "ultrawork" },
  { name: "codex-ulw-execute-continuation", component: "ulw-execute-continuation" }
];
var LEGACY_CODEX_COMPONENT_BIN_NAMES = LEGACY_CODEX_COMPONENT_BINS.map((entry) => entry.name);
async function removeLegacyCodexComponentBins(binDir, platform) {
  for (const entry of LEGACY_CODEX_COMPONENT_BINS) {
    const linkPath = join20(binDir, platform === "win32" ? `${entry.name}.cmd` : entry.name);
    await removeLegacyCodexComponentBin(linkPath, entry.component, platform);
  }
}
async function removeLegacyCodexComponentBin(linkPath, component, platform) {
  try {
    const stat = await lstat7(linkPath);
    if (platform !== "win32") {
      if (!stat.isSymbolicLink())
        return;
      const target = await readlink2(linkPath);
      if (isManagedLegacyComponentTarget(target, component))
        await rm10(linkPath, { force: true });
      return;
    }
    if (!stat.isFile())
      return;
    const head = await readGeneratedFileHead(linkPath);
    if (head !== undefined && hasCommandShimHeader(head))
      await rm10(linkPath, { force: true });
  } catch (error) {
    if (isNodeErrorWithCode2(error) && error.code === "ENOENT")
      return;
    throw error;
  }
}
function isManagedLegacyComponentTarget(target, component) {
  const parts = target.split(/[\\/]+/);
  const suffixStart = parts.length - 4;
  const suffix = parts.slice(-4);
  return suffix[0] === "components" && suffix[1] === component && suffix[2] === "dist" && suffix[3] === "cli.js" && (hasPluginCachePrefix(parts, suffixStart) || hasOmoCodexPluginPrefix2(parts, suffixStart));
}
function hasPluginCachePrefix(parts, endExclusive) {
  for (let index = 0;index < endExclusive - 1; index += 1) {
    if (parts[index] === "plugins" && parts[index + 1] === "cache")
      return true;
  }
  return false;
}
function hasOmoCodexPluginPrefix2(parts, endExclusive) {
  for (let index = 0;index <= endExclusive - 3; index += 1) {
    if (parts[index] === "packages" && parts[index + 1] === "omo-codex" && parts[index + 2] === "plugin")
      return true;
  }
  return false;
}
function isNodeErrorWithCode2(error) {
  return typeof error === "object" && error !== null && "code" in error;
}

// ../src/install/codex-cache-runtime-wrapper.ts
import { join as join21 } from "node:path";
var RUNTIME_WRAPPER_MARKER = "OMO_GENERATED_RUNTIME_WRAPPER";
function hasRuntimeWrapperHeader(content) {
  const markerLine = content.split(`
`, 2)[1]?.trimEnd();
  return markerLine === `# ${RUNTIME_WRAPPER_MARKER}` || markerLine === `rem ${RUNTIME_WRAPPER_MARKER}`;
}
function posixRuntimeWrapper(binName, cliPath, codexHome, binDir, nodeCliPath) {
  const ulwLoopBin = toPosixPath2(join21(binDir, "omo-ulw-loop"));
  const nodeCli = escapePosixDoubleQuoted(toPosixPath2(nodeCliPath));
  const escapedCliPath = escapePosixDoubleQuoted(toPosixPath2(cliPath));
  const escapedCodexHome = escapePosixDoubleQuoted(toPosixPath2(codexHome));
  const escapedUlwLoopBin = escapePosixDoubleQuoted(ulwLoopBin);
  return [
    "#!/bin/sh",
    `# ${RUNTIME_WRAPPER_MARKER}`,
    `export CODEX_HOME="\${CODEX_HOME:-${escapedCodexHome}}"`,
    `export OMO_INVOCATION_NAME=${binName}`,
    "export OMO_EDITION=codex",
    'if [ "$1" = "ulw-loop" ] && [ -x "' + escapedUlwLoopBin + '" ]; then',
    "  shift",
    '  exec "' + escapedUlwLoopBin + '" ulw-loop "$@"',
    "fi",
    `if [ "\${OMO_RUNTIME:-}" = "node" ] && [ -f "${nodeCli}" ]; then`,
    `  exec node "${nodeCli}" "$@"`,
    "fi",
    'BUN_BINARY="${BUN_BINARY:-}"',
    'if [ -z "$BUN_BINARY" ] && command -v bun >/dev/null 2>&1; then',
    "  BUN_BINARY=bun",
    "fi",
    'if [ -z "$BUN_BINARY" ]; then',
    '  for omo_bun_candidate in "$HOME/.bun/bin/bun" /opt/homebrew/bin/bun /usr/local/bin/bun; do',
    '    if [ -x "$omo_bun_candidate" ]; then',
    '      BUN_BINARY="$omo_bun_candidate"',
    "      break",
    "    fi",
    "  done",
    "fi",
    'if [ -z "$BUN_BINARY" ]; then',
    `  if [ -f "${nodeCli}" ] && command -v node >/dev/null 2>&1; then`,
    `    exec node "${nodeCli}" "$@"`,
    "  fi",
    `  echo "${binName}: bun runtime not found (checked PATH, ~/.bun/bin, /opt/homebrew/bin, /usr/local/bin) and the node fallback CLI is missing at ${nodeCli}; install bun from https://bun.sh, or reinstall ${binName} and force the fallback with OMO_RUNTIME=node" >&2`,
    "  exit 127",
    "fi",
    `if [ ! -f "${escapedCliPath}" ]; then`,
    `  echo "${binName}: runtime target missing at ${escapedCliPath}; reinstall with: npx --yes lazycodex-ai@latest install --no-tui" >&2`,
    "  exit 1",
    "fi",
    `exec "$BUN_BINARY" "${escapedCliPath}" "$@"`,
    ""
  ].join(`
`);
}
function windowsRuntimeWrapper(binName, cliPath, codexHome, binDir, nodeCliPath) {
  const ulwLoopBin = join21(binDir, "omo-ulw-loop.cmd");
  return [
    "@echo off",
    `rem ${RUNTIME_WRAPPER_MARKER}`,
    `if not defined CODEX_HOME set "CODEX_HOME=${codexHome}"`,
    `set "OMO_INVOCATION_NAME=${binName}"`,
    'set "OMO_EDITION=codex"',
    ...windowsNodeDiscoveryLines(),
    `if "%~1"=="ulw-loop" if exist "${ulwLoopBin}" "${ulwLoopBin}" %*`,
    `if "%OMO_RUNTIME%"=="node" if defined OMO_NODE_BINARY if exist "${nodeCliPath}" goto omo_run_node_cli`,
    'if not defined BUN_BINARY where bun >nul 2>nul && set "BUN_BINARY=bun"',
    'if not defined BUN_BINARY if exist "%USERPROFILE%\\.bun\\bin\\bun.exe" set "BUN_BINARY=%USERPROFILE%\\.bun\\bin\\bun.exe"',
    `if not defined BUN_BINARY if defined OMO_NODE_BINARY if exist "${nodeCliPath}" goto omo_run_node_cli`,
    "if not defined BUN_BINARY (",
    `  echo ${binName}: bun runtime not found, no Node runtime was discovered from NODE_REPL_NODE_PATH or PATH, or the node fallback CLI is missing at ${nodeCliPath}; install bun from https://bun.sh or rerun LazyCodex install from Codex Desktop 1>&2`,
    "  exit /b 127",
    ")",
    `if not exist "${cliPath}" (`,
    `  echo ${binName}: runtime target missing at ${cliPath}; reinstall with: npx --yes lazycodex-ai@latest install --no-tui 1>&2`,
    "  exit /b 1",
    ")",
    `"%BUN_BINARY%" "${cliPath}" %*`,
    "exit /b %ERRORLEVEL%",
    ":omo_run_node_cli",
    `"%OMO_NODE_BINARY%" "${nodeCliPath}" %*`,
    "exit /b %ERRORLEVEL%",
    ""
  ].join(`\r
`);
}
function toPosixPath2(path) {
  return path.replaceAll("\\", "/");
}
function escapePosixDoubleQuoted(value) {
  return value.replaceAll("\\", "\\\\").replaceAll('"', "\\\"").replaceAll("$", "\\$").replaceAll("`", "\\`");
}

// ../src/install/codex-cache-bins.ts
var RESERVED_NESTED_BIN_NAMES = new Set([
  "omo",
  "omo-agent-toolkit",
  "lazycodex",
  "lazycodex-ai",
  "oh-my-opencode",
  "oh-my-openagent"
]);
async function linkCachedPluginBins(input) {
  const binLinks = await discoverPackageBins(input.pluginRoot);
  const platform = input.platform ?? process.platform;
  await mkdir5(input.binDir, { recursive: true });
  await removeLegacyCodexComponentBins(input.binDir, platform);
  await removeDanglingManagedComponentBins(input.binDir, platform, new Set(binLinks.map((link) => link.name)));
  const linked = [];
  for (const link of binLinks) {
    const linkPath = await linkCachedPluginBin(input.binDir, link, platform);
    linked.push({ name: link.name, path: linkPath, target: link.target });
  }
  return linked;
}
async function linkRootRuntimeBin(input) {
  const cliPath = join22(input.repoRoot, "dist", "cli", "index.js");
  const platform = input.platform ?? process.platform;
  const legacyPath = join22(input.binDir, platform === "win32" ? "omo.cmd" : "omo");
  if (!await isFile2(cliPath)) {
    await removeGeneratedRuntimeWrapper(legacyPath);
    return null;
  }
  const binName = "omo-agent-toolkit";
  const nodeCliPath = join22(input.repoRoot, "dist", "cli-node", "index.js");
  await mkdir5(input.binDir, { recursive: true });
  if (platform === "win32") {
    const linkPath = join22(input.binDir, `${binName}.cmd`);
    await replaceRuntimeWrapper(linkPath, windowsRuntimeWrapper(binName, cliPath, input.codexHome, input.binDir, nodeCliPath));
    await removeGeneratedRuntimeWrapper(legacyPath);
    return { name: binName, path: linkPath, target: cliPath };
  }
  const linkPath = join22(input.binDir, binName);
  await replaceRuntimeWrapper(linkPath, posixRuntimeWrapper(binName, cliPath, input.codexHome, input.binDir, nodeCliPath), 493);
  await removeGeneratedRuntimeWrapper(legacyPath);
  return { name: binName, path: linkPath, target: cliPath };
}
async function linkCachedPluginBin(binDir, link, platform) {
  if (platform === "win32") {
    const linkPath = join22(binDir, `${link.name}.cmd`);
    await replaceCommandShim(linkPath, link.target);
    return linkPath;
  }
  const linkPath = join22(binDir, link.name);
  await replaceSymlink(linkPath, link.target);
  return linkPath;
}
async function isFile2(path) {
  try {
    return (await stat4(path)).isFile();
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}
async function discoverPackageBins(root) {
  const links = [];
  await collectPackageBins(root, root, links);
  return links;
}
async function collectPackageBins(directory, root, links) {
  const entries = await readdir4(directory, { withFileTypes: true });
  if (entries.some((entry) => entry.isFile() && entry.name === "package.json")) {
    await appendPackageBinLinks(join22(directory, "package.json"), directory, root, links);
  }
  for (const entry of entries) {
    if (!entry.isDirectory())
      continue;
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist")
      continue;
    const childPath = join22(directory, entry.name);
    if (!childPath.startsWith(root))
      continue;
    await collectPackageBins(childPath, root, links);
  }
}
async function appendPackageBinLinks(packageJsonPath, packageRoot, root, links) {
  const packageJson = JSON.parse(await readFile12(packageJsonPath, "utf8"));
  if (!isPlainRecord2(packageJson))
    return;
  const packageName = packageJson.name;
  const packageBin = packageJson.bin;
  if (typeof packageBin === "string" && typeof packageName === "string") {
    const name = assertSafeCommandName(basename6(packageName));
    if (!isReservedNestedBinName(name, packageRoot, root)) {
      links.push({ name, target: resolvePackageBinTarget(packageRoot, packageBin) });
    }
    return;
  }
  if (!isPlainRecord2(packageBin))
    return;
  for (const [name, target] of Object.entries(packageBin)) {
    if (typeof target !== "string")
      continue;
    const commandName = assertSafeCommandName(name);
    if (isReservedNestedBinName(commandName, packageRoot, root))
      continue;
    links.push({ name: commandName, target: resolvePackageBinTarget(packageRoot, target) });
  }
}
function assertSafeCommandName(name) {
  if (name.length === 0 || name === "." || name === ".." || name.includes("/") || name.includes("\\") || name.includes("\x00")) {
    throw new Error(`Invalid package bin command name: ${name}`);
  }
  return name;
}
function isReservedNestedBinName(name, packageRoot, root) {
  return packageRoot !== root && RESERVED_NESTED_BIN_NAMES.has(name);
}
function resolvePackageBinTarget(packageRoot, target) {
  if (target.includes("\x00"))
    throw new Error("Package bin target must stay inside package root");
  const root = resolve8(packageRoot);
  const resolvedTarget = resolve8(root, target);
  const relativeTarget = relative2(root, resolvedTarget);
  if (relativeTarget === "" || relativeTarget !== ".." && !relativeTarget.startsWith(`..${sep}`) && !isAbsolute4(relativeTarget)) {
    return resolvedTarget;
  }
  throw new Error("Package bin target must stay inside package root");
}
async function replaceSymlink(linkPath, targetPath) {
  if (await existingNonSymlink(linkPath))
    throw new Error(`${linkPath} already exists and is not a symlink`);
  await replaceWithSymlink(linkPath, targetPath);
}
async function replaceCommandShim(linkPath, targetPath) {
  if (await existingNonShim(linkPath))
    throw new Error(`${linkPath} already exists and is not a command shim`);
  await writeFile7(linkPath, windowsCommandShim(targetPath));
}
async function replaceRuntimeWrapper(linkPath, content, mode) {
  if (await existingNonRuntimeWrapper(linkPath))
    throw new Error(`${linkPath} already exists and is not a generated OMO runtime wrapper`);
  await replaceFileWithContent(linkPath, content, mode);
}
async function removeGeneratedRuntimeWrapper(path) {
  try {
    const entry = await lstat8(path);
    if (!entry.isFile() && !entry.isSymbolicLink())
      return;
    const head = await readGeneratedWrapperHead(path);
    if (head !== undefined && hasRuntimeWrapperHeader(head))
      await rm11(path, { force: true });
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return;
    throw error;
  }
}
async function readGeneratedWrapperHead(path) {
  try {
    return await readGeneratedFileHead(path);
  } catch (error) {
    if (isNodeErrorWithCode(error) && (error.code === "ENOENT" || error.code === "EISDIR"))
      return;
    throw error;
  }
}
async function existingNonRuntimeWrapper(path) {
  try {
    const stat = await lstat8(path);
    if (stat.isSymbolicLink())
      return false;
    if (!stat.isFile())
      return true;
    const head = await readGeneratedFileHead(path);
    return head === undefined || !hasRuntimeWrapperHeader(head);
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}
async function existingNonShim(path) {
  try {
    const stat = await lstat8(path);
    if (!stat.isFile())
      return true;
    const head = await readGeneratedFileHead(path);
    if (head !== undefined && hasCommandShimHeader(head))
      return false;
    throw new Error(`${path} already exists and is not a generated command shim`);
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}
async function existingNonSymlink(path) {
  try {
    const stat = await lstat8(path);
    if (!stat.isSymbolicLink())
      return true;
    await readlink3(path);
    return false;
  } catch (error) {
    if (isNodeErrorWithCode(error) && error.code === "ENOENT")
      return false;
    throw error;
  }
}

// ../src/install/codex-config-toml.ts
import { rmSync } from "node:fs";
import { dirname as dirname11 } from "node:path";

// ../src/install/toml-setting-reader.ts
function hasTomlSetting(config, keyPath) {
  const targetPath = parseTomlDottedKey(keyPath);
  if (!targetPath)
    return false;
  return hasTomlAssignment(config, (tablePath, settingPath) => {
    const fullPath = [...tablePath, ...settingPath];
    return fullPath.length === targetPath.length && fullPath.every((part, index) => part === targetPath[index]);
  });
}
function hasTomlRootDottedKeyPrefix(config, rootKey) {
  return hasTomlAssignment(config, (tablePath, settingPath) => tablePath.length === 0 && settingPath.length > 1 && settingPath[0] === rootKey);
}
function hasTomlAssignment(config, predicate) {
  let tablePath = [];
  let multilineQuote = null;
  for (const line of config.split(`
`)) {
    const multilineScan = scanTomlMultilineLine(line, multilineQuote);
    multilineQuote = multilineScan.nextQuote;
    if (multilineScan.wasInside)
      continue;
    const normalizedLine = stripUnquotedInlineComment2(line).trim();
    if (normalizedLine.length === 0)
      continue;
    const headerPath = parseTomlTableHeader2(normalizedLine);
    if (headerPath) {
      tablePath = headerPath;
      continue;
    }
    if (isTomlTableHeaderLine2(normalizedLine)) {
      tablePath = null;
      continue;
    }
    if (!tablePath)
      continue;
    const assignmentIndex = findUnquotedAssignment2(normalizedLine);
    if (assignmentIndex < 0)
      continue;
    const settingPath = parseTomlDottedKey(normalizedLine.slice(0, assignmentIndex).trim());
    if (!settingPath)
      continue;
    if (predicate(tablePath, settingPath))
      return true;
  }
  return false;
}
function parseTomlTableHeader2(line) {
  if (!line.startsWith("[") || !line.endsWith("]") || line.startsWith("[["))
    return null;
  return parseTomlDottedKey(line.slice(1, -1).trim());
}
function isTomlTableHeaderLine2(line) {
  return line.startsWith("[") && line.endsWith("]");
}
function stripUnquotedInlineComment2(line) {
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "#")
      return line.slice(0, index);
    index += 1;
  }
  return line;
}
function findUnquotedAssignment2(line) {
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "=")
      return index;
    index += 1;
  }
  return -1;
}

// ../src/install/codex-config-features.ts
function ensureFeatureEnabled(config, featureName) {
  const section = findTomlSection(config, "features");
  if (!section) {
    if (hasTomlRootDottedKeyPrefix(config, "features")) {
      return replaceOrInsertRootDottedSetting(config, `features.${featureName}`, "true");
    }
    return appendBlock(config, `[features]
${featureName} = true
`);
  }
  return replaceOrInsertSetting(config, section, featureName, "true");
}
function removeFeature(config, featureName) {
  const section = findTomlSection(config, "features");
  if (section !== null)
    return removeSetting(config, section, featureName);
  return removeRootSetting(config, `features.${featureName}`);
}

// ../src/install/codex-config-marketplaces.ts
var SISYPHUS_LEGACY_MARKETPLACES = ["lazycodex", "code-yeongyu-codex-plugins"];
function legacyMarketplaceNames(marketplaceName) {
  return marketplaceName === "sisyphuslabs" ? SISYPHUS_LEGACY_MARKETPLACES : [];
}
function removeMarketplaceBlock(config, marketplaceName) {
  return removeTomlSections(config, (header) => header === `marketplaces.${marketplaceName}`);
}
function hasMarketplaceBlock(config, marketplaceName) {
  return findTomlSection(config, `marketplaces.${marketplaceName}`) !== null;
}
function removeStaleMarketplacePluginBlocks(config, marketplaceName, keepPluginNames) {
  return removeTomlSections(config, (header) => {
    const pluginKey = parsePluginHeaderKey(header);
    if (pluginKey === null)
      return false;
    const suffix = `@${marketplaceName}`;
    if (!pluginKey.endsWith(suffix))
      return false;
    return !keepPluginNames.has(pluginKey.slice(0, -suffix.length));
  });
}
function removeStaleMarketplaceHookStateBlocks(config, marketplaceName, keepPluginNames) {
  return removeTomlSections(config, (header) => {
    const hookKey = parseHookStateHeaderKey(header);
    if (hookKey === null)
      return false;
    const separator = hookKey.indexOf(":");
    if (separator === -1)
      return false;
    const pluginKey = hookKey.slice(0, separator);
    const suffix = `@${marketplaceName}`;
    if (!pluginKey.endsWith(suffix))
      return false;
    return !keepPluginNames.has(pluginKey.slice(0, -suffix.length));
  });
}
function ensureMarketplaceBlock(config, marketplaceName, source) {
  const header = `marketplaces.${marketplaceName}`;
  const lines = [
    `[${header}]`,
    `last_updated = "${new Date().toISOString().replace(/\.\d{3}Z$/, "Z")}"`,
    `source_type = ${JSON.stringify(source.sourceType)}`,
    `source = ${JSON.stringify(source.source)}`
  ];
  if (source.sourceType === "git") {
    lines.push(`ref = ${JSON.stringify(source.ref)}`);
  }
  lines.push("");
  const block = lines.join(`
`);
  const section = findTomlSection(config, header);
  if (section) {
    if (withoutLastUpdated(section.text) === withoutLastUpdated(block))
      return config;
    return config.slice(0, section.start) + block + config.slice(section.end);
  }
  return appendBlock(config, block);
}
function withoutLastUpdated(block) {
  return block.replace(/^last_updated = .*\r?\n/m, "").trimEnd();
}

// ../src/install/codex-config-permissions.ts
var AUTONOMOUS_FEATURES = ["unified_exec", "goals"];
function ensureAutonomousPermissions(config) {
  let next = replaceOrInsertRootSetting(config, "approval_policy", JSON.stringify("never"));
  next = replaceOrInsertRootSetting(next, "sandbox_mode", JSON.stringify("danger-full-access"));
  next = removeRootSetting(next, "network_access");
  for (const featureName of AUTONOMOUS_FEATURES) {
    next = ensureFeatureEnabled(next, featureName);
  }
  next = removeWindowsSandboxSetting(next);
  next = ensureNoticeEnabled(next, "hide_full_access_warning");
  return ensureNoticeEnabled(next, "hide_world_writable_warning");
}
function removeWindowsSandboxSetting(config) {
  const section = findTomlSection(config, "windows");
  if (section === null)
    return config;
  return removeSetting(config, section, "sandbox");
}
function ensureNoticeEnabled(config, key) {
  const section = findTomlSection(config, "notice");
  if (section === null)
    return appendNoticeBlock(config, key);
  return replaceOrInsertSetting(config, section, key, "true");
}
function appendNoticeBlock(config, key) {
  return appendBlock(config, `[notice]
${key} = true
`);
}

// ../src/install/codex-config-plugins.ts
function ensurePluginEnabled(config, pluginKey) {
  const header = `plugins.${JSON.stringify(pluginKey)}`;
  const section = findTomlSection(config, header);
  if (!section)
    return appendBlock(config, `[${header}]
enabled = true
`);
  return replaceOrInsertSetting(config, section, "enabled", "true");
}
function ensureOmoBuiltinMcpPolicies(config, input) {
  if (input.marketplaceName !== "sisyphuslabs" || !input.pluginNames.includes("omo"))
    return config;
  const gitBashEnabled = (input.platform ?? process.platform) === "win32" && input.gitBashEnabled === true;
  let nextConfig = removeStaleContext7PlaceholderMcp(config);
  nextConfig = ensurePluginMcpEnabled(nextConfig, "omo@sisyphuslabs", "context7", true);
  nextConfig = ensurePluginMcpEnabled(nextConfig, "omo@sisyphuslabs", "git_bash", gitBashEnabled);
  return nextConfig;
}
function ensureHookTrusted(config, state) {
  const header = `hooks.state.${JSON.stringify(state.key)}`;
  const section = findTomlSection(config, header);
  if (!section)
    return appendBlock(config, `[${header}]
trusted_hash = ${JSON.stringify(state.trustedHash)}
`);
  return replaceOrInsertSetting(config, section, "trusted_hash", JSON.stringify(state.trustedHash));
}
function ensurePluginMcpEnabled(config, pluginKey, serverName, enabled) {
  const pluginHeader = `plugins.${JSON.stringify(pluginKey)}`;
  const header = `${pluginHeader}.mcp_servers.${serverName}`;
  const enabledValue = enabled ? "true" : "false";
  const section = findTomlSection(config, header);
  if (section)
    return replaceOrInsertSetting(config, section, "enabled", enabledValue);
  const pluginSection = findTomlSection(config, pluginHeader);
  if (pluginSection) {
    const inline = findInlineMcpServersLine(pluginSection.text);
    if (inline)
      return insertInlineMcpServer(config, pluginSection, inline, serverName, enabledValue);
    if (hasTomlSetting(pluginSection.text, `${pluginHeader}.mcp_servers.${serverName}`))
      return config;
    if (hasDottedMcpServersKey(pluginSection.text)) {
      return replaceOrInsertSetting(config, pluginSection, `mcp_servers.${serverName}.enabled`, enabledValue);
    }
  }
  return appendBlock(config, `[${header}]
enabled = ${enabledValue}
`);
}
function findInlineMcpServersLine(sectionText) {
  let offset = 0;
  for (const line of sectionText.split(`
`)) {
    if (/^\s*(?:mcp_servers|"mcp_servers"|'mcp_servers')\s*=\s*\{/.test(line))
      return { offset, line };
    offset += line.length + 1;
  }
  return null;
}
function hasDottedMcpServersKey(sectionText) {
  return sectionText.split(`
`).some((line) => /^\s*(?:mcp_servers|"mcp_servers"|'mcp_servers')\s*\./.test(line));
}
function insertInlineMcpServer(config, pluginSection, inline, serverName, enabledValue) {
  const value = stripUnquotedInlineComment3(inline.line).trimEnd();
  const body = value.slice(value.indexOf("{") + 1, value.lastIndexOf("}"));
  if (new RegExp(`(?:^|[{,\\s])(?:${serverName}|"${serverName}"|'${serverName}')\\s*[=.]`).test(body))
    return config;
  const closeIndex = value.lastIndexOf("}");
  const separator = body.trim().length === 0 ? " " : ", ";
  const head = value.slice(0, closeIndex).trimEnd();
  const nextLine = `${head}${separator}${serverName} = { enabled = ${enabledValue} } ${inline.line.slice(closeIndex)}`;
  const lineStart = pluginSection.start + inline.offset;
  return config.slice(0, lineStart) + nextLine + config.slice(lineStart + inline.line.length);
}
function removeStaleContext7PlaceholderMcp(config) {
  return removeTomlSections(config, (header, section) => header === "mcp_servers.context7" && isContext7PlaceholderSection(section.text));
}
function isContext7PlaceholderSection(sectionText) {
  const args = readStringArraySetting(sectionText, "args");
  if (args === null || !args.includes("@upstash/context7-mcp"))
    return false;
  const apiKey = valueAfter(args, "--api-key");
  return apiKey !== null && isPlaceholderApiKey(apiKey);
}
function valueAfter(values, key) {
  const index = values.indexOf(key);
  return index >= 0 ? values[index + 1] ?? null : null;
}
function isPlaceholderApiKey(value) {
  return /^your[-_ ]?api[-_ ]?key$/i.test(value);
}
function readStringArraySetting(sectionText, key) {
  for (const line of sectionText.split(`
`)) {
    if (!new RegExp(`^\\s*${key}\\s*=`).test(line))
      continue;
    const assignmentIndex = line.indexOf("=");
    if (assignmentIndex === -1)
      return null;
    return parseTomlStringArray(stripUnquotedInlineComment3(line.slice(assignmentIndex + 1)).trim());
  }
  return null;
}
function parseTomlStringArray(value) {
  if (!value.startsWith("[") || !value.endsWith("]"))
    return null;
  const items = [];
  let index = 1;
  while (index < value.length - 1) {
    const char = value[index];
    if (char === '"' || char === "'") {
      const parsed = parseTomlString(value, index);
      if (parsed === null)
        return null;
      items.push(parsed.value);
      index = parsed.nextIndex;
      continue;
    }
    index += 1;
  }
  return items;
}
function parseTomlString(input, startIndex) {
  const quote = input[startIndex];
  let value = "";
  let index = startIndex + 1;
  while (index < input.length) {
    const char = input[index];
    if (quote === '"' && char === "\\") {
      const next = input[index + 1];
      if (next === undefined)
        return null;
      value += next;
      index += 2;
      continue;
    }
    if (char === quote)
      return { value, nextIndex: index + 1 };
    value += char;
    index += 1;
  }
  return null;
}
function stripUnquotedInlineComment3(line) {
  let quote = null;
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (quote === '"') {
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === '"')
        quote = null;
      index += 1;
      continue;
    }
    if (quote === "'") {
      if (char === "'")
        quote = null;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      index += 1;
      continue;
    }
    if (char === "#")
      return line.slice(0, index);
    index += 1;
  }
  return line;
}

// ../src/install/codex-config-reasoning.ts
var MANAGED_KEYS = ["model", "model_context_window", "model_reasoning_effort", "plan_mode_reasoning_effort"];
var CODEX_REASONING_BY_UNIFIED_LEVEL = {
  off: "none",
  none: "none",
  minimal: "minimal",
  low: "low",
  medium: "medium",
  high: "high",
  xhigh: "xhigh",
  max: "max"
};
function applyReasoningOverride(catalog, reasoning) {
  if (reasoning === undefined)
    return catalog;
  const wireEffort = CODEX_REASONING_BY_UNIFIED_LEVEL[reasoning.trim().toLowerCase()];
  if (wireEffort === undefined)
    return catalog;
  return { ...catalog, current: { ...catalog.current, modelReasoningEffort: wireEffort } };
}
function ensureCodexReasoningConfig(config, catalog) {
  const current = readRootReasoningSettings(config);
  if (Object.keys(current).length > 0 && !matchesProfile(current, catalog.current) && !catalog.managedProfiles.some((profile) => matchesProfile(current, profile))) {
    return config;
  }
  let next = replaceOrInsertRootSetting(config, "model", JSON.stringify(catalog.current.model));
  next = replaceOrInsertRootSetting(next, "model_context_window", catalog.current.modelContextWindow.toString());
  next = replaceOrInsertRootSetting(next, "model_reasoning_effort", JSON.stringify(catalog.current.modelReasoningEffort));
  next = replaceOrInsertRootSetting(next, "plan_mode_reasoning_effort", JSON.stringify(catalog.current.planModeReasoningEffort));
  return next;
}
function readRootReasoningSettings(config) {
  const settings = {};
  for (const line of config.split(/\n/)) {
    if (isSectionHeader2(line))
      break;
    for (const key of MANAGED_KEYS) {
      if (!isRootSetting(line, key))
        continue;
      const value = parseTomlScalar(line.slice(line.indexOf("=") + 1));
      if (key === "model" && typeof value === "string")
        settings.model = value;
      if (key === "model_context_window" && typeof value === "number")
        settings.modelContextWindow = value;
      if (key === "model_reasoning_effort" && typeof value === "string")
        settings.modelReasoningEffort = value;
      if (key === "plan_mode_reasoning_effort" && typeof value === "string")
        settings.planModeReasoningEffort = value;
    }
  }
  return settings;
}
function matchesProfile(current, profile) {
  for (const [key, value] of Object.entries(profile)) {
    if (current[key] !== value)
      return false;
  }
  return true;
}
function parseTomlScalar(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      return JSON.parse(trimmed);
    } catch (error) {
      if (error instanceof SyntaxError)
        return;
      throw error;
    }
  }
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : undefined;
}
function isSectionHeader2(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("[") && trimmed.endsWith("]");
}
function isRootSetting(line, key) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#") || trimmed.startsWith("["))
    return false;
  const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=/);
  return match?.[1] === key;
}

// ../src/install/codex-multi-agent-mode-config.ts
var CODEX_MULTI_AGENT_MODE_KEY = "multi_agent_mode";
function removeUnsupportedCodexMultiAgentModeConfig(config) {
  const lines = config.split(/\n/);
  const output = [];
  let inRoot = true;
  let changed = false;
  for (const line of lines) {
    const sectionHeader = isSectionHeader3(line);
    if (inRoot && isRootSetting2(line, CODEX_MULTI_AGENT_MODE_KEY)) {
      changed = true;
      continue;
    }
    output.push(line);
    if (sectionHeader)
      inRoot = false;
  }
  return changed ? output.join(`
`) : config;
}
function isSectionHeader3(line) {
  return isTomlTableHeaderLine(line);
}
function isRootSetting2(line, key) {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#") || trimmed.startsWith("["))
    return false;
  const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=/);
  return match?.[1] === key;
}

// ../src/install/codex-multi-agent-v2-config.ts
import { readFileSync as readFileSync3 } from "node:fs";
import { dirname as dirname10, isAbsolute as isAbsolute5, join as join23 } from "node:path";
var CODEX_AGENTS_HEADER = "agents";
var CODEX_MULTI_AGENT_V2_HEADER = "features.multi_agent_v2";
function ensureCodexMultiAgentV2Config(config, options = {}) {
  const featureFlag = removeFeatureFlagSetting(config, "multi_agent_v2");
  const v2Preferred = options.multiAgentVersion === "v2" || isMultiAgentV2Enabled(featureFlag.config);
  const agentsConfig = removeAgentsMaxThreads(featureFlag.config, v2Preferred);
  const preserveDisable = featureFlag.value === false && !v2Preferred;
  const featureConfig = preserveDisable ? setMultiAgentV2Disable(agentsConfig) : v2Preferred ? removeMultiAgentV2Disable(agentsConfig) : agentsConfig;
  const withoutManagedLimit = removeManagedMultiAgentV2ThreadLimit(featureConfig);
  if (preserveDisable && !findTomlSection(withoutManagedLimit, CODEX_MULTI_AGENT_V2_HEADER)) {
    return appendBlock(withoutManagedLimit, `[${CODEX_MULTI_AGENT_V2_HEADER}]
enabled = false`);
  }
  return withoutManagedLimit;
}
function resolveCodexMultiAgentVersion(config, configPath) {
  const model = readRootModel(config);
  if (model === null)
    return null;
  const catalogPath = resolveCatalogPath(readRootModelCatalogPath(config), configPath);
  const catalogVersion = readCatalogMultiAgentVersion(model, catalogPath);
  if (catalogVersion !== null)
    return catalogVersion;
  return /^(?:gpt-5\.6|gpt-6)\b/i.test(model) ? "v2" : null;
}
function resolveCatalogPath(configuredPath, configPath) {
  if (configuredPath === null)
    return join23(dirname10(configPath), "models_cache.json");
  return isAbsolute5(configuredPath) ? configuredPath : join23(dirname10(configPath), configuredPath);
}
function readCatalogMultiAgentVersion(model, cachePath) {
  let raw;
  try {
    raw = readFileSync3(cachePath, "utf8");
  } catch {
    return null;
  }
  let cache;
  try {
    cache = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord10(cache) || !Array.isArray(cache.models))
    return null;
  for (const entry of cache.models) {
    if (!isRecord10(entry))
      continue;
    if (entry.slug !== model && entry.id !== model)
      continue;
    const version = entry.multi_agent_version;
    if (version === "v1" || version === "v2")
      return version;
    return null;
  }
  return null;
}
function readRootModel(config) {
  const double = config.match(/^\s*model\s*=\s*"([^"]+)"/m);
  if (double !== null)
    return double[1] ?? null;
  const single = config.match(/^\s*model\s*=\s*'([^']+)'/m);
  return single?.[1] ?? null;
}
function readRootModelCatalogPath(config) {
  const double = config.match(/^\s*model_catalog_json\s*=\s*"([^"]+)"/m);
  if (double !== null)
    return double[1] ?? null;
  const single = config.match(/^\s*model_catalog_json\s*=\s*'([^']+)'/m);
  return single?.[1] ?? null;
}
function isRecord10(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function removeFeatureFlagSetting(config, featureName) {
  const section = findTomlSection(config, "features");
  if (!section)
    return { config, value: null };
  return {
    config: removeSetting(config, section, featureName),
    value: readBooleanSetting(section.text, featureName)
  };
}
function isMultiAgentV2Enabled(config) {
  const section = findTomlSection(config, CODEX_MULTI_AGENT_V2_HEADER);
  return section !== null && /^\s*enabled\s*=\s*true[ \t]*(?:#.*)?$/m.test(section.text);
}
function removeAgentsMaxThreads(config, v2Preferred) {
  const section = findTomlSection(config, CODEX_AGENTS_HEADER);
  if (!section)
    return config;
  return removeMatchingCap(config, section, "max_threads", v2Preferred ? undefined : /^1000\s*(?:#.*)?$/);
}
function removeManagedMultiAgentV2ThreadLimit(config) {
  const section = findTomlSection(config, CODEX_MULTI_AGENT_V2_HEADER);
  if (!section)
    return config;
  return removeMatchingCap(config, section, "max_concurrent_threads_per_session", /^(?:1000|16)\s*(?:#.*)?$/);
}
function removeMatchingCap(config, section, keyName, expectedValue) {
  let quote = null;
  let offset = section.start;
  for (const line of section.text.match(/[^\n]*\n?/g) ?? []) {
    const scan = scanTomlMultilineLine(line, quote);
    quote = scan.nextQuote;
    if (!scan.wasInside) {
      const assignment = line.indexOf("=");
      const key = assignment < 0 ? null : parseTomlDottedKey(line.slice(0, assignment).trim());
      if (key?.length === 1 && key[0] === keyName && (expectedValue === undefined || expectedValue.test(line.slice(assignment + 1).trim()))) {
        return config.slice(0, offset) + config.slice(offset + line.length);
      }
    }
    offset += line.length;
  }
  return config;
}
function removeMultiAgentV2Disable(config) {
  const section = findTomlSection(config, CODEX_MULTI_AGENT_V2_HEADER);
  if (!section)
    return config;
  if (!/^\s*enabled\s*=\s*false(?:\s*#.*)?$/m.test(section.text))
    return config;
  return removeSetting(config, section, "enabled");
}
function setMultiAgentV2Disable(config) {
  const section = findTomlSection(config, CODEX_MULTI_AGENT_V2_HEADER);
  if (!section)
    return config;
  return replaceOrInsertSetting(config, section, "enabled", "false");
}
function readBooleanSetting(sectionText, key) {
  const match = new RegExp(`^\\s*${escapeRegExp(key)}\\s*=\\s*(true|false)\\s*(?:#.*)?$`, "m").exec(sectionText);
  if (!match)
    return null;
  return match[1] === "true";
}

// ../src/install/codex-config-toml.ts
async function updateCodexConfig(input) {
  let config = readCodexConfig(input.configPath, { create: true }) ?? "";
  const pluginSet = new Set(input.pluginNames);
  for (const legacyMarketplaceName of legacyMarketplaceNames(input.marketplaceName)) {
    config = removeMarketplaceBlock(config, legacyMarketplaceName);
    config = removeStaleMarketplacePluginBlocks(config, legacyMarketplaceName, new Set);
    config = removeStaleMarketplaceHookStateBlocks(config, legacyMarketplaceName, new Set);
  }
  config = removeStaleMarketplacePluginBlocks(config, input.marketplaceName, pluginSet);
  config = removeStaleMarketplaceHookStateBlocks(config, input.marketplaceName, pluginSet);
  const roles = new Set((input.agentConfigs ?? []).map((agentConfig) => agentConfig.name));
  config = removeStaleManagedAgentBlocks(config, roles);
  config = ensureFeatureEnabled(config, "plugins");
  config = ensureFeatureEnabled(config, "plugin_hooks");
  config = removeFeature(config, "multi_agent");
  config = removeFeature(config, "child_agents_md");
  config = removeUnsupportedCodexMultiAgentModeConfig(config);
  config = ensureCodexReasoningConfig(config, applyReasoningOverride(await readCodexModelCatalog(input.repoRoot), input.reasoning));
  config = ensureCodexMultiAgentV2Config(config, {
    multiAgentVersion: resolveCodexMultiAgentVersion(config, input.configPath)
  });
  if (input.autonomousPermissions === true)
    config = ensureAutonomousPermissions(config);
  if (!(input.preserveMarketplaceSource === true && hasMarketplaceBlock(config, input.marketplaceName))) {
    config = ensureMarketplaceBlock(config, input.marketplaceName, input.marketplaceSource);
  }
  for (const pluginName of input.pluginNames) {
    config = ensurePluginEnabled(config, `${pluginName}@${input.marketplaceName}`);
  }
  config = ensureOmoBuiltinMcpPolicies(config, input);
  for (const state of input.trustedHookStates ?? []) {
    config = ensureHookTrusted(config, state);
  }
  for (const agentConfig of input.agentConfigs ?? []) {
    config = ensureAgentConfig(config, agentConfig);
  }
  const retirement = input.marketplaceName === "sisyphuslabs" && pluginSet.has("omo") && roles.has("explorer") && !roles.has("librarian") ? await planLibrarianRetirement(config, dirname11(input.configPath)) : undefined;
  writeCodexConfig(input.configPath, `${(retirement?.config ?? config).trimEnd()}
`);
  const retired = retirement?.removeAfterWrite;
  if (retired)
    asHomeOwner(dirname11(input.configPath), () => rmSync(retired, { force: true }));
}

// ../src/install/codex-git-bash-mcp-env.ts
import { readFile as readFile13, writeFile as writeFile8 } from "node:fs/promises";
import { join as join24 } from "node:path";
var GIT_BASH_ENV_KEY = "OMO_CODEX_GIT_BASH_PATH";
async function stampGitBashMcpEnv(input) {
  const manifestPath = join24(input.pluginRoot, ".mcp.json");
  if (!await fileExistsStrict(manifestPath))
    return false;
  const parsed = JSON.parse(await readFile13(manifestPath, "utf8"));
  if (!isPlainRecord2(parsed) || !isPlainRecord2(parsed["mcpServers"]))
    return false;
  let changed = false;
  if (input.platform === "win32") {
    const rawOverride = input.env?.[GIT_BASH_ENV_KEY];
    const override = typeof rawOverride === "string" ? rawOverride.trim() : "";
    const gitBashServer = parsed["mcpServers"]["git_bash"];
    if (override !== "" && isPlainRecord2(gitBashServer)) {
      const serverEnv = isPlainRecord2(gitBashServer["env"]) ? gitBashServer["env"] : {};
      if (serverEnv[GIT_BASH_ENV_KEY] !== override) {
        gitBashServer["env"] = { ...serverEnv, [GIT_BASH_ENV_KEY]: override };
        changed = true;
      }
    }
  }
  if (!changed)
    return false;
  await writeFile8(manifestPath, `${JSON.stringify(parsed, null, "\t")}
`);
  return true;
}

// ../src/install/codex-hook-trust.ts
import { createHash as createHash6 } from "node:crypto";
import { readFile as readFile14 } from "node:fs/promises";
import { join as join25 } from "node:path";
var EVENT_LABELS = new Map([
  ["PreToolUse", "pre_tool_use"],
  ["PermissionRequest", "permission_request"],
  ["PostToolUse", "post_tool_use"],
  ["PreCompact", "pre_compact"],
  ["PostCompact", "post_compact"],
  ["SessionStart", "session_start"],
  ["UserPromptSubmit", "user_prompt_submit"],
  ["SubagentStart", "subagent_start"],
  ["SubagentStop", "subagent_stop"],
  ["Stop", "stop"]
]);
async function trustedHookStatesForPlugin(input) {
  const manifestPath = join25(input.pluginRoot, ".codex-plugin", "plugin.json");
  if (!await exists4(manifestPath))
    return [];
  const manifest = JSON.parse(await readFile14(manifestPath, "utf8"));
  if (!isPlainRecord2(manifest))
    return [];
  const states = [];
  for (const hookPath of hookManifestPaths(manifest.hooks)) {
    const hooksPath = join25(input.pluginRoot, hookPath);
    if (!await exists4(hooksPath))
      continue;
    const parsed = JSON.parse(await readFile14(hooksPath, "utf8"));
    if (!isPlainRecord2(parsed) || !isPlainRecord2(parsed.hooks))
      continue;
    states.push(...trustedHookStatesForHooksFile({
      keySource: `${input.pluginName}@${input.marketplaceName}:${hookPath}`,
      hooks: parsed.hooks,
      platform: input.platform ?? process.platform
    }));
  }
  return states;
}
function hookManifestPaths(value) {
  if (typeof value === "string" && value.trim() !== "")
    return [stripDotSlash(value)];
  if (!Array.isArray(value))
    return [];
  return value.filter((item) => typeof item === "string" && item.trim() !== "").map(stripDotSlash);
}
function trustedHookStatesForHooksFile(input) {
  const states = [];
  for (const [eventName, groups] of Object.entries(input.hooks)) {
    if (!Array.isArray(groups))
      continue;
    const eventLabel = EVENT_LABELS.get(eventName);
    if (eventLabel === undefined)
      continue;
    for (const [groupIndex, group] of groups.entries()) {
      if (!isPlainRecord2(group) || !Array.isArray(group.hooks))
        continue;
      for (const [handlerIndex, handler] of group.hooks.entries()) {
        if (!isPlainRecord2(handler) || handler.type !== "command")
          continue;
        if (handler.async === true)
          continue;
        const command = commandForPlatform(handler, input.platform);
        if (command === undefined || command.trim() === "")
          continue;
        const key = `${input.keySource}:${eventLabel}:${groupIndex}:${handlerIndex}`;
        states.push({ key, trustedHash: commandHookHash(eventLabel, group.matcher, handler, command) });
      }
    }
  }
  return states;
}
function commandForPlatform(handler, platform) {
  if (typeof handler.command !== "string")
    return;
  if (platform === "win32" && typeof handler.commandWindows === "string")
    return handler.commandWindows;
  return handler.command;
}
function commandHookHash(eventName, matcher, handler, command) {
  const timeout = Math.max(Number(handler.timeout ?? 600), 1);
  const normalizedHandler = {
    type: "command",
    command,
    timeout,
    async: false
  };
  if (typeof handler.statusMessage === "string")
    normalizedHandler.statusMessage = handler.statusMessage;
  const identity = { event_name: eventName, hooks: [normalizedHandler] };
  if (typeof matcher === "string")
    identity.matcher = matcher;
  const canonical = JSON.stringify(canonicalJson(identity));
  return `sha256:${createHash6("sha256").update(canonical).digest("hex")}`;
}
function canonicalJson(value) {
  if (Array.isArray(value))
    return value.map(canonicalJson);
  if (!isPlainRecord2(value))
    return value;
  const result = {};
  for (const key of Object.keys(value).sort()) {
    result[key] = canonicalJson(value[key]);
  }
  return result;
}
function stripDotSlash(value) {
  return value.startsWith("./") ? value.slice(2) : value;
}
async function exists4(path) {
  try {
    await readFile14(path, "utf8");
    return true;
  } catch (error) {
    if (error instanceof Error)
      return false;
    return false;
  }
}

// ../src/install/codex-installer-bin-dir.ts
import { join as join26, resolve as resolve9 } from "node:path";
function resolveCodexInstallerBinDir(input) {
  const explicitBinDir = input.binDir ?? input.env?.CODEX_LOCAL_BIN_DIR;
  if (explicitBinDir !== undefined && explicitBinDir.trim().length > 0)
    return resolve9(explicitBinDir.trim());
  const homeDir = input.homeDir ?? userHomeDir();
  const defaultCodexHome = resolve9(homeDir, ".codex");
  const resolvedCodexHome = resolve9(input.codexHome);
  if (resolvedCodexHome !== defaultCodexHome)
    return join26(resolvedCodexHome, "bin");
  return resolve9(homeDir, ".local", "bin");
}

// ../../utils/src/runtime/git-bash.ts
import { execFileSync as execFileSync2 } from "node:child_process";
import { existsSync as existsSync4 } from "node:fs";
var GIT_BASH_ENV_KEY2 = "OMO_CODEX_GIT_BASH_PATH";
var PROGRAM_FILES_GIT_BASH = "C:\\Program Files\\Git\\bin\\bash.exe";
var PROGRAM_FILES_X86_GIT_BASH = "C:\\Program Files (x86)\\Git\\bin\\bash.exe";
var NON_GIT_BASH_LAUNCHER_DIR_SEGMENTS = ["\\windows\\system32\\", "\\microsoft\\windowsapps\\"];
function resolveGitBash(input) {
  if (input.platform !== "win32")
    return { found: true, path: null, source: "not-required", checkedPaths: [] };
  const checkedPaths = [];
  const envPath = nonEmptyEnvValue(input.env, GIT_BASH_ENV_KEY2);
  if (envPath !== undefined) {
    checkedPaths.push(envPath);
    if (isBashExePath(envPath) && input.exists(envPath)) {
      return { found: true, path: envPath, source: "env", checkedPaths };
    }
    return missingGitBash(checkedPaths);
  }
  for (const candidate of [
    { path: PROGRAM_FILES_GIT_BASH, source: "program-files" },
    { path: PROGRAM_FILES_X86_GIT_BASH, source: "program-files-x86" }
  ]) {
    checkedPaths.push(candidate.path);
    if (input.exists(candidate.path))
      return { found: true, path: candidate.path, source: candidate.source, checkedPaths };
  }
  for (const pathCandidate of input.where("bash")) {
    const candidate = pathCandidate.trim();
    if (candidate.length === 0)
      continue;
    checkedPaths.push(candidate);
    if (isKnownNonGitBashLauncher(candidate))
      continue;
    if (isBashExePath(candidate) && input.exists(candidate))
      return { found: true, path: candidate, source: "path", checkedPaths };
  }
  return missingGitBash(checkedPaths);
}
var resolveGitBashForCurrentProcess = (input = {}) => {
  return resolveGitBash({
    platform: input.platform ?? process.platform,
    env: input.env ?? process.env,
    exists: existsSync4,
    where: whereCommand
  });
};
function missingGitBash(checkedPaths) {
  return {
    found: false,
    checkedPaths,
    installHint: [
      "Git Bash is required on native Windows.",
      "Install it with: winget install --id Git.Git -e --source winget",
      `For a custom install, set ${GIT_BASH_ENV_KEY2}=C:\\path\\to\\bash.exe`
    ].join(`
`)
  };
}
function nonEmptyEnvValue(env, key) {
  const value = env[key];
  if (value === undefined)
    return;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}
function isBashExePath(path) {
  return path.toLowerCase().endsWith("bash.exe");
}
function isKnownNonGitBashLauncher(path) {
  const normalized = path.replaceAll("/", "\\").toLowerCase();
  return NON_GIT_BASH_LAUNCHER_DIR_SEGMENTS.some((segment) => normalized.includes(segment));
}
function whereCommand(command) {
  try {
    return execFileSync2("where", [command], { encoding: "utf8", windowsHide: true }).split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  } catch (error) {
    if (error instanceof Error)
      return [];
    throw error;
  }
}

// ../src/install/git-bash.ts
var resolveGitBashForCurrentProcess2 = (input = {}) => {
  return toCodexResolution(resolveGitBashForCurrentProcess(input));
};
async function prepareGitBashForInstall(input) {
  const resolve = input.resolveGitBash ?? (() => resolveGitBashForCurrentProcess2({ platform: input.platform, env: input.env }));
  const initialResolution = resolve();
  return initialResolution;
}
function toCodexResolution(resolution) {
  if (resolution.found) {
    return {
      found: true,
      path: resolution.path,
      source: resolution.source
    };
  }
  return {
    ...resolution,
    installHint: [
      "Git Bash is required for native Windows Codex profile installs.",
      "Install it with: winget install --id Git.Git -e --source winget",
      `For a custom install, set ${GIT_BASH_ENV_KEY2}=C:\\path\\to\\bash.exe`,
      "Then rerun `npx lazycodex-ai install`."
    ].join(`
`)
  };
}

// components/bootstrap/src/setup.ts
var SETUP_MARKETPLACE_NAME = "sisyphuslabs";
var SETUP_PLUGIN_NAME = "omo";
var GIT_BASH_INSTALL_HINT = "winget install --id Git.Git -e --source winget";
async function runWorkerSetup(options) {
  const degraded = [];
  const gitBashEnabled = await resolveGitBashStep(options, degraded);
  const agents = await linkBundledAgentsStep(options);
  degraded.push(...agents.degraded);
  await updateConfigStep(options, { agentConfigs: agents.agentConfigs, gitBashEnabled }, degraded);
  await stampGitBashEnvStep(options, degraded);
  await linkComponentBinsStep(options, degraded);
  return { degraded };
}
async function resolveGitBashStep(options, degraded) {
  if (options.platform !== "win32")
    return false;
  try {
    const resolution = await prepareGitBashForInstall({
      env: options.env,
      platform: options.platform,
      ...options.resolveGitBash === undefined ? {} : { resolveGitBash: options.resolveGitBash }
    });
    if (resolution.found)
      return true;
    degraded.push({
      component: "git-bash",
      hint: GIT_BASH_INSTALL_HINT,
      reason: "Git Bash was not found on this Windows machine; the omo git_bash MCP server stays disabled"
    });
  } catch (error) {
    degraded.push({
      component: "git-bash",
      hint: GIT_BASH_INSTALL_HINT,
      reason: `Git Bash preflight failed: ${errorMessage(error)}`
    });
  }
  return false;
}
async function linkBundledAgentsStep(options) {
  const agentsTarget = join27(options.codexHome, "agents");
  try {
    const stageRoot = join27(options.pluginData, "bootstrap", "agents-stage");
    await stageBundledAgents(options.pluginRoot, stageRoot);
    const preservedReasoning = await capturePreservedAgentReasoning({ codexHome: options.codexHome });
    const preservedServiceTier = await capturePreservedAgentServiceTier({ codexHome: options.codexHome });
    const config = readCodexAgentConfig({ env: options.env });
    const linked = await linkCachedPluginAgents({
      codexHome: options.codexHome,
      pluginRoot: stageRoot,
      preservedReasoning,
      preservedServiceTier,
      defaultRoleEnabled: config.defaultRoleEnabled,
      agentOverrides: config.agentOverrides
    });
    const managedAgentNames = new Set(linked.map((link) => agentNameFromToml3(link.name)));
    const warnings = [...config.warnings, ...unmanagedAgentOverrideWarnings(config.agentOverrides, managedAgentNames)];
    const agentConfigs = linked.map((link) => ({ configFile: `./agents/${link.name}`, name: agentNameFromToml3(link.name) })).sort((left, right) => left.name.localeCompare(right.name));
    return {
      agentConfigs,
      degraded: warnings.map((reason) => ({ component: "agents-config", hint: BOOTSTRAP_DOCTOR_HINT, reason }))
    };
  } catch (error) {
    return {
      agentConfigs: [],
      degraded: [
        {
          component: "agents",
          hint: BOOTSTRAP_DOCTOR_HINT,
          reason: `failed to link bundled agents into ${agentsTarget}: ${errorMessage(error)}`
        }
      ]
    };
  }
}
async function stageBundledAgents(pluginRoot, stageRoot) {
  await rm12(stageRoot, { force: true, recursive: true });
  await mkdir6(stageRoot, { recursive: true });
  const componentsRoot = join27(pluginRoot, "components");
  for (const componentName of await directoryNames(componentsRoot)) {
    const agentsDir = join27(componentsRoot, componentName, "agents");
    const agentFiles = (await fileNames(agentsDir)).filter((name) => name.endsWith(".toml"));
    if (agentFiles.length === 0)
      continue;
    const stagedAgentsDir = join27(stageRoot, "components", componentName, "agents");
    await mkdir6(stagedAgentsDir, { recursive: true });
    for (const agentFile of agentFiles) {
      await copyFile2(join27(agentsDir, agentFile), join27(stagedAgentsDir, agentFile));
    }
  }
}
async function updateConfigStep(options, inputs, degraded) {
  const configPath = join27(options.codexHome, "config.toml");
  try {
    await assertWritableConfigIfPresent(configPath);
    const existingConfig = await readConfigIfPresent(configPath);
    const agentConfigs = inputs.agentConfigs.filter((agentConfig) => !hasForeignAgentRegistration(existingConfig, agentConfig));
    const trustedHookStates = await trustedHookStatesForPlugin({
      marketplaceName: SETUP_MARKETPLACE_NAME,
      pluginName: SETUP_PLUGIN_NAME,
      pluginRoot: options.pluginRoot
    });
    await updateCodexConfig({
      agentConfigs,
      autonomousPermissions: false,
      configPath,
      gitBashEnabled: inputs.gitBashEnabled,
      marketplaceName: SETUP_MARKETPLACE_NAME,
      marketplaceSource: { sourceType: "local", source: options.pluginRoot },
      platform: options.platform,
      pluginNames: [SETUP_PLUGIN_NAME],
      preserveMarketplaceSource: true,
      repoRoot: options.pluginRoot,
      trustedHookStates
    });
  } catch (error) {
    degraded.push({
      component: "config",
      hint: BOOTSTRAP_DOCTOR_HINT,
      reason: `failed to update ${configPath}: ${errorMessage(error)}`
    });
  }
}
async function assertWritableConfigIfPresent(configPath) {
  try {
    if (((await stat5(configPath)).mode & 146) === 0)
      throw new Error(`${configPath} has no write permission bits set`);
  } catch (error) {
    if (errorCode(error) === "ENOENT")
      return;
    throw error;
  }
}
function errorCode(error) {
  return error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : undefined;
}
async function readConfigIfPresent(configPath) {
  try {
    return await readFile15(configPath, "utf8");
  } catch (error) {
    if (errorCode(error) === "ENOENT")
      return "";
    throw error;
  }
}
async function linkComponentBinsStep(options, degraded) {
  const binDir = resolveCodexInstallerBinDir({ codexHome: options.codexHome, env: options.env });
  try {
    await linkCachedPluginBins({ binDir, pluginRoot: options.pluginRoot, platform: options.platform });
  } catch (error) {
    degraded.push({
      component: "bin-links",
      hint: BOOTSTRAP_DOCTOR_HINT,
      reason: `failed to link component bins into ${binDir}: ${errorMessage(error)}`
    });
  }
  await linkRuntimeWrapperStep(options, binDir, degraded);
}
async function linkRuntimeWrapperStep(options, binDir, degraded) {
  const cliPath = join27(options.pluginRoot, "dist", "cli", "index.js");
  try {
    const linked = await linkRootRuntimeBin({
      binDir,
      codexHome: options.codexHome,
      platform: options.platform,
      repoRoot: options.pluginRoot
    });
    if (linked !== null)
      return;
    degraded.push({
      component: "omo-agent-toolkit",
      hint: "use npx lazycodex-ai for the omo-agent-toolkit CLI",
      reason: "marketplace payload has no dist/cli"
    });
    await appendBootstrapLog(options.pluginData, options.now ?? Date.now(), "omo-agent-toolkit-degraded", {
      warning: `Warning: skipped the omo-agent-toolkit runtime wrapper because ${cliPath} is missing; omo-agent-toolkit ulw-loop commands will be unavailable until a package shipping dist/cli is installed`
    });
  } catch (error) {
    degraded.push({
      component: "omo-agent-toolkit",
      hint: BOOTSTRAP_DOCTOR_HINT,
      reason: `failed to link the omo-agent-toolkit runtime wrapper into ${binDir}: ${errorMessage(error)}`
    });
  }
}
async function stampGitBashEnvStep(options, degraded) {
  try {
    await stampGitBashMcpEnv({ env: options.env, platform: options.platform, pluginRoot: options.pluginRoot });
  } catch (error) {
    degraded.push({
      component: "git-bash-env",
      hint: BOOTSTRAP_DOCTOR_HINT,
      reason: `failed to stamp ${join27(options.pluginRoot, ".mcp.json")}: ${errorMessage(error)}`
    });
  }
}
async function directoryNames(root) {
  return entryNames(root, (entry) => entry.isDirectory());
}
async function fileNames(root) {
  return entryNames(root, (entry) => entry.isFile());
}
async function entryNames(root, keep) {
  try {
    const entries = await readdir5(root, { withFileTypes: true });
    return entries.filter((entry) => keep(entry)).map((entry) => entry.name).sort();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return [];
    throw error;
  }
}
function agentNameFromToml3(fileName) {
  return fileName.endsWith(".toml") ? fileName.slice(0, -".toml".length) : fileName;
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

// components/bootstrap/src/worker.ts
var BOOTSTRAP_DOCTOR_HINT = "npx lazycodex-ai doctor";
function parseWorkerFlags(argv) {
  let codexHome;
  let manifestDir;
  let once = false;
  let only;
  for (let index = 0;index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--once") {
      once = true;
      continue;
    }
    if (flag === "--codex-home") {
      codexHome = requireFlagValue(argv, index, flag);
      index += 1;
      continue;
    }
    if (flag === "--only") {
      only = requireFlagValue(argv, index, flag);
      index += 1;
      continue;
    }
    if (flag === "--manifest-dir") {
      manifestDir = requireFlagValue(argv, index, flag);
      index += 1;
      continue;
    }
    throw new Error(`unknown worker flag: ${flag}`);
  }
  return {
    once,
    ...codexHome === undefined ? {} : { codexHome },
    ...manifestDir === undefined ? {} : { manifestDir },
    ...only === undefined ? {} : { only }
  };
}
function resolvePluginDataRoot(env) {
  const fromEnv = env["PLUGIN_DATA"]?.trim();
  if (fromEnv !== undefined && fromEnv.length > 0)
    return fromEnv;
  return join28(userHomeDir(), ".local", "share", "lazycodex");
}
async function readPluginVersion(pluginRoot) {
  try {
    const parsed = JSON.parse(await readFile16(join28(pluginRoot, ".codex-plugin", "plugin.json"), "utf8"));
    if (typeof parsed !== "object" || parsed === null)
      return;
    const version = parsed["version"];
    if (typeof version !== "string")
      return;
    const trimmed = version.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  } catch {
    return;
  }
}
async function readBootstrapState(statePath) {
  return parseBootstrapState(await readState(statePath));
}
function parseBootstrapState(raw) {
  const completedForVersion = typeof raw["completedForVersion"] === "string" ? raw["completedForVersion"] : undefined;
  const lastAttemptAt = typeof raw["lastAttemptAt"] === "number" ? raw["lastAttemptAt"] : undefined;
  const lastStatus = raw["lastStatus"] === "success" || raw["lastStatus"] === "degraded" ? raw["lastStatus"] : undefined;
  const degraded = parseDegradedEntries(raw["degraded"]);
  return {
    ...completedForVersion === undefined ? {} : { completedForVersion },
    ...lastAttemptAt === undefined ? {} : { lastAttemptAt },
    ...lastStatus === undefined ? {} : { lastStatus },
    ...degraded === undefined ? {} : { degraded }
  };
}
function defaultWorkerSteps(seams = {}) {
  return [
    {
      name: "setup",
      run: (context) => runWorkerSetup(context)
    },
    {
      name: "sg",
      run: (context) => runSgProvision(context, seams.sg)
    }
  ];
}
async function runBootstrapWorker(options = {}) {
  const env = options.env ?? process.env;
  const now = options.now ?? Date.now();
  const platform = options.platform ?? process.platform;
  const flags = parseWorkerFlags(options.argv ?? []);
  const steps = options.steps ?? defaultWorkerSteps();
  if (flags.only !== undefined && !steps.some((step) => step.name === flags.only)) {
    throw new Error(`unknown --only flag value: ${flags.only}`);
  }
  const pluginRoot = resolvePluginRoot(env);
  const pluginData = resolvePluginDataRoot(env);
  const statePath = resolveBootstrapStatePath(pluginData);
  const lockEnv = { ...env, PLUGIN_DATA: pluginData };
  const locks = await bootstrapLocks({ env: lockEnv, now, pluginData });
  if (locks === null)
    return { ran: false, reason: "locked" };
  try {
    const pluginVersion = await readPluginVersion(pluginRoot);
    const marker = await readBootstrapState(statePath);
    if (!flags.once && pluginVersion !== undefined && marker.completedForVersion === pluginVersion) {
      await appendBootstrapLog(pluginData, now, "worker-skipped", {
        reason: "already-completed",
        version: pluginVersion
      });
      return { ran: false, reason: "already-completed" };
    }
    const codexHome = flags.codexHome ?? (await resolveCodexHome({ env, pluginRoot })).path;
    const context = {
      codexHome,
      env,
      flags,
      now,
      platform,
      pluginData,
      pluginRoot,
      pluginVersion
    };
    await appendBootstrapLog(pluginData, now, "worker-started", { version: pluginVersion ?? "unknown" });
    const degraded = [];
    if (pluginVersion === undefined) {
      degraded.push({
        component: "bootstrap",
        hint: BOOTSTRAP_DOCTOR_HINT,
        reason: `plugin version unresolved from ${join28(pluginRoot, ".codex-plugin", "plugin.json")}`
      });
    }
    for (const step of steps) {
      if (flags.only !== undefined && step.name !== flags.only)
        continue;
      degraded.push(...await runStep(step, context));
    }
    const status = degraded.length === 0 ? "success" : "degraded";
    const state = {
      ...pluginVersion === undefined ? {} : { completedForVersion: pluginVersion },
      degraded,
      lastAttemptAt: now,
      lastStatus: status
    };
    await writeState(statePath, state);
    await appendBootstrapLog(pluginData, now, "worker-finished", { degradedCount: degraded.length, status });
    return { degraded, ran: true, statePath, status };
  } finally {
    await locks.release();
  }
}
async function runStep(step, context) {
  try {
    return (await step.run(context)).degraded;
  } catch (error) {
    return [
      {
        component: step.name,
        hint: BOOTSTRAP_DOCTOR_HINT,
        reason: error instanceof Error ? error.message : String(error)
      }
    ];
  }
}
function resolvePluginRoot(env) {
  const fromEnv = env["PLUGIN_ROOT"]?.trim();
  if (fromEnv !== undefined && fromEnv.length > 0)
    return fromEnv;
  return resolve10(dirname12(fileURLToPath2(import.meta.url)), "..", "..", "..");
}
async function appendBootstrapLog(pluginData, now, event, details) {
  try {
    const logPath = join28(pluginData, "bootstrap", "bootstrap.log");
    await mkdir7(dirname12(logPath), { recursive: true });
    await appendFile2(logPath, `${JSON.stringify({ timestamp: new Date(now).toISOString(), event, ...details })}
`);
  } catch {}
}
function parseDegradedEntries(raw) {
  if (!Array.isArray(raw))
    return;
  const entries = [];
  for (const candidate of raw) {
    if (typeof candidate !== "object" || candidate === null)
      continue;
    const record = candidate;
    if (typeof record["component"] !== "string" || typeof record["reason"] !== "string")
      continue;
    entries.push({
      component: record["component"],
      reason: record["reason"],
      ...typeof record["hint"] === "string" ? { hint: record["hint"] } : {}
    });
  }
  return entries;
}
function requireFlagValue(argv, index, flag) {
  const value = argv[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

// components/bootstrap/src/hook.ts
var BOOTSTRAP_RESTART_NOTICE = "LazyCodex bootstrap running in background: restart the session when it completes";
async function runSessionStartHook(options) {
  return (await executeSessionStartHook(options)).exitCode;
}
async function executeSessionStartHook(options) {
  if (options.stdin !== undefined)
    await drainStdin(options.stdin);
  const now = options.now ?? Date.now();
  const pluginRoot = options.env["PLUGIN_ROOT"]?.trim();
  const pluginData = options.env["PLUGIN_DATA"]?.trim();
  if (pluginRoot === undefined || pluginRoot.length === 0 || pluginData === undefined || pluginData.length === 0) {
    return { action: "skip-missing-env", exitCode: 0 };
  }
  const pluginVersion = await readPluginVersion(pluginRoot);
  if (pluginVersion === undefined)
    return { action: "skip-version-unresolved", exitCode: 0 };
  const state = await readBootstrapState(resolveBootstrapStatePath(pluginData));
  if (state.completedForVersion === pluginVersion)
    return { action: "skip-completed", exitCode: 0 };
  if (await isLockFresh(resolveBootstrapLockPath(pluginData), now))
    return { action: "skip-locked", exitCode: 0 };
  const spawnWorker = options.spawnWorker ?? spawnDetachedWorker;
  spawnWorker({
    args: [options.workerCliPath ?? defaultWorkerCliPath(), "worker"],
    command: process.execPath,
    env: options.env
  });
  const writeNotice = options.writeNotice ?? ((line) => process.stdout.write(`${line}
`));
  writeNotice(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: BOOTSTRAP_RESTART_NOTICE
    }
  }));
  return { action: "spawned", exitCode: 0 };
}
function spawnDetachedWorker(invocation) {
  const child = spawn(invocation.command, [...invocation.args], {
    detached: true,
    env: invocation.env,
    stdio: "ignore",
    windowsHide: true
  });
  child.unref();
}
function defaultWorkerCliPath() {
  return fileURLToPath3(import.meta.url);
}
async function isLockFresh(lockPath, now) {
  try {
    const lockStat = await stat6(lockPath);
    return now - lockStat.mtimeMs < DEFAULT_LOCK_STALE_MS;
  } catch {
    return false;
  }
}
async function drainStdin(stdin) {
  if (stdin.isTTY === true)
    return;
  for await (const chunk of stdin) {}
}

// components/bootstrap/src/cli.ts
var TOP_LEVEL_HELP = `Usage:
  omo-bootstrap hook session-start
  omo-bootstrap worker [--codex-home <dir>] [--once] [--only <step>] [--manifest-dir <dir>]
  omo-bootstrap download <manifest> <platform> <destination-dir>
  omo-bootstrap help | --help | -h
`;
async function runDownloadCommand(args) {
  const [manifestName, platformKey, destinationDir] = args;
  if (manifestName === undefined || platformKey === undefined || destinationDir === undefined) {
    process.stderr.write(`[omo-bootstrap] download requires <manifest> <platform> <destination-dir>
${TOP_LEVEL_HELP}`);
    return 1;
  }
  try {
    const destination = await downloadFromManifest({ destinationDir, manifestName, platformKey });
    process.stdout.write(`OK:${destination}
`);
    return 0;
  } catch (error) {
    process.stderr.write(`[omo-bootstrap] download failed: ${error instanceof Error ? error.message : String(error)}
`);
    return 1;
  }
}
async function runWorkerCommand(args) {
  let result;
  try {
    result = await runBootstrapWorker({ argv: args, env: process.env });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/flag/.test(message)) {
      process.stderr.write(`[omo-bootstrap] ${message}
${TOP_LEVEL_HELP}`);
      return 1;
    }
    process.stderr.write(`[omo-bootstrap] worker error: ${message}
`);
    return 0;
  }
  process.stdout.write(result.ran ? `[omo-bootstrap] worker finished: ${result.status}
` : `[omo-bootstrap] worker skipped: ${result.reason}
`);
  return 0;
}
async function main() {
  const argv = process.argv.slice(2);
  const command = argv[0];
  if (command === undefined || command === "help" || command === "--help" || command === "-h") {
    process.stdout.write(TOP_LEVEL_HELP);
    return 0;
  }
  if (command === "hook" && argv[1] === "session-start") {
    return runSessionStartHook({ env: process.env, stdin: process.stdin });
  }
  if (command === "worker") {
    return runWorkerCommand(argv.slice(1));
  }
  if (command === "download") {
    return runDownloadCommand(argv.slice(1));
  }
  process.stderr.write(`[omo-bootstrap] unknown command: ${argv.join(" ")}
${TOP_LEVEL_HELP}`);
  return 1;
}
function isProcessEntry() {
  const entry = process.argv[1];
  if (entry === undefined)
    return false;
  try {
    return realpathSync3(entry) === realpathSync3(fileURLToPath4(import.meta.url));
  } catch {
    return false;
  }
}
if (isProcessEntry()) {
  main().then((code) => {
    process.exit(code);
  }).catch((error) => {
    process.stderr.write(`[omo-bootstrap] ${error instanceof Error ? error.message : String(error)}
`);
    process.exit(0);
  });
}
export {
  BOOTSTRAP_DOCTOR_HINT,
  BOOTSTRAP_RESTART_NOTICE,
  GIT_BASH_INSTALL_HINT,
  INSTALL_SNAPSHOT_FILENAME,
  SETUP_MARKETPLACE_NAME,
  SETUP_PLUGIN_NAME,
  SG_FORCE_PROVISION_ENV_KEY,
  SG_PROVISION_COMPONENT,
  appendBootstrapLog,
  bootstrapLocks,
  defaultWorkerSteps,
  detectInstallFlow,
  detectInstallFlowDetailed,
  detectInstallFlowForTest,
  detectInstallFlowFromEnvironment,
  executeSessionStartHook,
  parseBootstrapState,
  parseWorkerFlags,
  readBootstrapState,
  readPluginVersion,
  resolveBootstrapLockPath,
  resolveBootstrapStatePath,
  resolveCodexHome,
  resolvePluginDataRoot,
  runBootstrapWorker,
  runSessionStartHook,
  runSgProvision,
  runWorkerSetup,
  sgProvisionDestination
};
