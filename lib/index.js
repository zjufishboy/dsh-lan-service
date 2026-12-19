/* @zjufishboy/dsh-lan-service — Host half. Built from TypeScript sources in this repository. */
// node_modules/@deepseek-ai/cosmokit/lib/index.js
function isNullable(value) {
  return value === null || value === void 0;
}
function isPlainObject(data) {
  return data && typeof data === "object" && !Array.isArray(data);
}
function filterKeys(object, filter) {
  return Object.fromEntries(Object.entries(object).filter(([key, value]) => filter(key, value)));
}
function mapValues(object, transform) {
  return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, transform(value, key)]));
}
function pick(source, keys, forced) {
  if (!keys) return { ...source };
  const result = {};
  for (const key of keys) if (forced || source[key] !== void 0) result[key] = source[key];
  return result;
}
var write = /* @__PURE__ */ Symbol.for("cosmokit.volatile.write");
function snapshot(value, ancestors = /* @__PURE__ */ new Set()) {
  if (typeof value === "function") throw new TypeError("volatile config cannot contain functions");
  if (value === null || typeof value !== "object") return value;
  if (ancestors.has(value)) throw new TypeError("volatile config cannot contain cycles");
  ancestors.add(value);
  try {
    if (Array.isArray(value)) return Object.freeze(value.map((item) => snapshot(item, ancestors)));
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) throw new TypeError("volatile config objects must be plain objects or arrays");
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, snapshot(item, ancestors)])));
  } finally {
    ancestors.delete(value);
  }
}
function createVolatile(value) {
  let current = snapshot(value);
  return Object.freeze({
    get: () => current,
    [write]: (value2) => {
      current = value2;
    }
  });
}
function isVolatile(value) {
  return typeof value === "object" && value !== null && write in value;
}
function is(type, value) {
  if (arguments.length === 1) return (value2) => is(type, value2);
  return type in globalThis && value instanceof globalThis[type] || Object.prototype.toString.call(value).slice(8, -1) === type;
}
function isArrayBufferLike(value) {
  return is("ArrayBuffer", value) || is("SharedArrayBuffer", value);
}
function isArrayBufferSource(value) {
  return isArrayBufferLike(value) || ArrayBuffer.isView(value);
}
var Binary;
(function(Binary2) {
  Binary2.is = isArrayBufferLike;
  Binary2.isSource = isArrayBufferSource;
  function fromSource(source) {
    if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
    else return source;
  }
  Binary2.fromSource = fromSource;
  function toBase64(source) {
    source = fromSource(source);
    if (typeof Buffer !== "undefined") return Buffer.from(source).toString("base64");
    let binary = "";
    const bytes = new Uint8Array(source);
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
  Binary2.toBase64 = toBase64;
  function fromBase64(source) {
    if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "base64"));
    return Uint8Array.from(atob(source), (c) => c.charCodeAt(0));
  }
  Binary2.fromBase64 = fromBase64;
  function toHex(source) {
    source = fromSource(source);
    if (typeof Buffer !== "undefined") return Buffer.from(source).toString("hex");
    return Array.from(new Uint8Array(source), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  Binary2.toHex = toHex;
  function fromHex(source) {
    if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "hex"));
    const hex = source.length % 2 === 0 ? source : source.slice(0, source.length - 1);
    const buffer = [];
    for (let i = 0; i < hex.length; i += 2) buffer.push(parseInt(`${hex[i]}${hex[i + 1]}`, 16));
    return Uint8Array.from(buffer).buffer;
  }
  Binary2.fromHex = fromHex;
})(Binary || (Binary = {}));
var base64ToArrayBuffer = Binary.fromBase64;
var arrayBufferToBase64 = Binary.toBase64;
var hexToArrayBuffer = Binary.fromHex;
var arrayBufferToHex = Binary.toHex;
function clone(source, refs = /* @__PURE__ */ new Map()) {
  if (!source || typeof source !== "object") return source;
  if (is("Date", source)) return new Date(source.valueOf());
  if (is("RegExp", source)) return new RegExp(source.source, source.flags);
  if (isArrayBufferLike(source)) return source.slice(0);
  if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
  const cached = refs.get(source);
  if (cached) return cached;
  if (Array.isArray(source)) {
    const result2 = [];
    refs.set(source, result2);
    source.forEach((value, index) => {
      result2[index] = Reflect.apply(clone, null, [value, refs]);
    });
    return result2;
  }
  const result = Object.create(Object.getPrototypeOf(source));
  refs.set(source, result);
  for (const key of Reflect.ownKeys(source)) {
    const descriptor = { ...Reflect.getOwnPropertyDescriptor(source, key) };
    if ("value" in descriptor) descriptor.value = Reflect.apply(clone, null, [descriptor.value, refs]);
    Reflect.defineProperty(result, key, descriptor);
  }
  return result;
}
function deepEqual(a, b, strict) {
  const ancestors = /* @__PURE__ */ new Set();
  function compare(a2, b2) {
    if (a2 === b2) return true;
    if (isVolatile(a2) || isVolatile(b2)) return isVolatile(a2) && isVolatile(b2);
    if (!strict && isNullable(a2) && isNullable(b2)) return true;
    if (typeof a2 !== typeof b2 || typeof a2 !== "object" || !a2 || !b2) return false;
    if (ancestors.has(a2)) return false;
    function check(test, then) {
      return test(a2) ? test(b2) ? then(a2, b2) : false : test(b2) ? false : void 0;
    }
    ancestors.add(a2);
    try {
      return check(Array.isArray, (a3, b3) => {
        if (a3.length !== b3.length) return false;
        for (let index = 0; index < a3.length; index++) if (!compare(a3[index], b3[index])) return false;
        return true;
      }) ?? check(is("Date"), (a3, b3) => a3.valueOf() === b3.valueOf()) ?? check(is("URL"), (a3, b3) => a3.href === b3.href) ?? check(is("RegExp"), (a3, b3) => a3.source === b3.source && a3.flags === b3.flags) ?? check(isArrayBufferLike, (a3, b3) => {
        if (a3.byteLength !== b3.byteLength) return false;
        const viewA = new Uint8Array(a3);
        const viewB = new Uint8Array(b3);
        for (let i = 0; i < viewA.length; i++) if (viewA[i] !== viewB[i]) return false;
        return true;
      }) ?? ((!strict || [a2, b2].every((value) => Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) && Object.keys({
        ...a2,
        ...b2
      }).every((key) => compare(a2[key], b2[key])));
    } finally {
      ancestors.delete(a2);
    }
  }
  return compare(a, b);
}
var Time;
(function(Time2) {
  Time2.millisecond = 1;
  Time2.second = 1e3;
  Time2.minute = Time2.second * 60;
  Time2.hour = Time2.minute * 60;
  Time2.day = Time2.hour * 24;
  Time2.week = Time2.day * 7;
  let timezoneOffset = (/* @__PURE__ */ new Date()).getTimezoneOffset();
  function setTimezoneOffset(offset) {
    timezoneOffset = offset;
  }
  Time2.setTimezoneOffset = setTimezoneOffset;
  function getTimezoneOffset() {
    return timezoneOffset;
  }
  Time2.getTimezoneOffset = getTimezoneOffset;
  function getDateNumber(date2 = /* @__PURE__ */ new Date(), offset) {
    if (typeof date2 === "number") date2 = new Date(date2);
    if (offset === void 0) offset = timezoneOffset;
    return Math.floor((date2.valueOf() / Time2.minute - offset) / 1440);
  }
  Time2.getDateNumber = getDateNumber;
  function fromDateNumber(value, offset) {
    const date2 = new Date(value * Time2.day);
    if (offset === void 0) offset = timezoneOffset;
    return new Date(+date2 + offset * Time2.minute);
  }
  Time2.fromDateNumber = fromDateNumber;
  const numeric = /\d+(?:\.\d+)?/.source;
  const timeRegExp = new RegExp(`^${[
    "w(?:eek(?:s)?)?",
    "d(?:ay(?:s)?)?",
    "h(?:our(?:s)?)?",
    "m(?:in(?:ute)?(?:s)?)?",
    "s(?:ec(?:ond)?(?:s)?)?"
  ].map((unit) => `(${numeric}${unit})?`).join("")}$`);
  function parseTime(source) {
    const capture = timeRegExp.exec(source);
    if (!capture) return 0;
    return (parseFloat(capture[1]) * Time2.week || 0) + (parseFloat(capture[2]) * Time2.day || 0) + (parseFloat(capture[3]) * Time2.hour || 0) + (parseFloat(capture[4]) * Time2.minute || 0) + (parseFloat(capture[5]) * Time2.second || 0);
  }
  Time2.parseTime = parseTime;
  function parseDate(date2) {
    const parsed = parseTime(date2);
    if (parsed) date2 = Date.now() + parsed;
    else if (/^\d{1,2}(:\d{1,2}){1,2}$/.test(date2)) date2 = `${(/* @__PURE__ */ new Date()).toLocaleDateString()}-${date2}`;
    else if (/^\d{1,2}-\d{1,2}-\d{1,2}(:\d{1,2}){1,2}$/.test(date2)) date2 = `${(/* @__PURE__ */ new Date()).getFullYear()}-${date2}`;
    return date2 ? new Date(date2) : /* @__PURE__ */ new Date();
  }
  Time2.parseDate = parseDate;
  function format(ms) {
    const abs = Math.abs(ms);
    if (abs >= Time2.day - Time2.hour / 2) return Math.round(ms / Time2.day) + "d";
    else if (abs >= Time2.hour - Time2.minute / 2) return Math.round(ms / Time2.hour) + "h";
    else if (abs >= Time2.minute - Time2.second / 2) return Math.round(ms / Time2.minute) + "m";
    else if (abs >= Time2.second) return Math.round(ms / Time2.second) + "s";
    return ms + "ms";
  }
  Time2.format = format;
  function toDigits(source, length = 2) {
    return source.toString().padStart(length, "0");
  }
  Time2.toDigits = toDigits;
  function template(template2, time = /* @__PURE__ */ new Date()) {
    return template2.replace("yyyy", time.getFullYear().toString()).replace("yy", time.getFullYear().toString().slice(2)).replace("MM", toDigits(time.getMonth() + 1)).replace("dd", toDigits(time.getDate())).replace("hh", toDigits(time.getHours())).replace("mm", toDigits(time.getMinutes())).replace("ss", toDigits(time.getSeconds())).replace("SSS", toDigits(time.getMilliseconds(), 3));
  }
  Time2.template = template;
})(Time || (Time = {}));

// node_modules/@deepseek-ai/schemastery/lib/index.mjs
var kSchema = /* @__PURE__ */ Symbol.for("schemastery");
var kValidationError = /* @__PURE__ */ Symbol.for("ValidationError");
globalThis.__schemastery_index__ ??= 0;
globalThis.__schemastery_refs__ = void 0;
var ValidationError = class extends TypeError {
  options;
  name = "ValidationError";
  constructor(message, options) {
    let prefix = "$";
    for (const segment of options.path || []) if (typeof segment === "string") prefix += "." + segment;
    else if (typeof segment === "number") prefix += "[" + segment + "]";
    else if (typeof segment === "symbol") prefix += `[Symbol(${segment.toString()})]`;
    if (prefix.startsWith(".")) prefix = prefix.slice(1);
    super((prefix === "$" ? "" : `${prefix} `) + message);
    this.options = options;
  }
  static is(error) {
    return !!error?.[kValidationError];
  }
};
Object.defineProperty(ValidationError.prototype, kValidationError, { value: true });
var Schema = function(options) {
  const schema = function(data, options2 = {}) {
    return Schema.resolve(data, schema, options2)[0];
  };
  if (options.refs) {
    const refs = mapValues(options.refs, (options2) => new Schema(options2));
    const getRef = (uid) => refs[uid];
    for (const key in refs) {
      const options2 = refs[key];
      options2.sKey = getRef(options2.sKey);
      options2.inner = getRef(options2.inner);
      options2.list = options2.list && options2.list.map(getRef);
      options2.dict = options2.dict && mapValues(options2.dict, getRef);
    }
    return refs[options.uid];
  }
  Object.assign(schema, options);
  if (typeof schema.callback === "string") try {
    schema.callback = new Function("return " + schema.callback)();
  } catch {
  }
  Object.defineProperty(schema, "uid", { value: globalThis.__schemastery_index__++ });
  Object.setPrototypeOf(schema, Schema.prototype);
  schema.meta ||= {};
  schema.toString = schema.toString.bind(schema);
  return schema;
};
Schema.prototype = Object.create(Function.prototype);
Schema.prototype[kSchema] = true;
Object.defineProperty(Schema.prototype, "~standard", { get() {
  return {
    version: 1,
    vendor: "schemastery",
    validate: (value) => {
      try {
        return { value: Schema.resolve(value, this, {})[0] };
      } catch (error) {
        if (ValidationError.is(error)) return { issues: [{
          message: error.message,
          path: error.options.path
        }] };
        throw error;
      }
    }
  };
} });
Schema.ValidationError = ValidationError;
Schema.prototype.toJSON = function toJSON() {
  if (globalThis.__schemastery_refs__) {
    globalThis.__schemastery_refs__[this.uid] ??= JSON.parse(JSON.stringify({ ...this }));
    return this.uid;
  }
  globalThis.__schemastery_refs__ = { [this.uid]: { ...this } };
  globalThis.__schemastery_refs__[this.uid] = JSON.parse(JSON.stringify({ ...this }));
  const result = {
    uid: this.uid,
    refs: globalThis.__schemastery_refs__
  };
  globalThis.__schemastery_refs__ = void 0;
  return result;
};
Schema.prototype.set = function set(key, value) {
  this.dict[key] = value;
  return this;
};
Schema.prototype.push = function push(value) {
  this.list.push(value);
  return this;
};
function mergeDesc(original, messages) {
  const result = typeof original === "string" ? { "": original } : { ...original };
  for (const locale in messages) {
    const value = messages[locale];
    if (value?.$description || value?.$desc) result[locale] = value.$description || value.$desc;
    else if (typeof value === "string") result[locale] = value;
  }
  return result;
}
function getInner(value) {
  return value?.$value ?? value?.$inner;
}
function extractKeys(data) {
  return filterKeys(data ?? {}, (key) => !key.startsWith("$"));
}
Schema.prototype.i18n = function i18n(messages) {
  const schema = Schema(this);
  const desc = mergeDesc(schema.meta.description, messages);
  if (Object.keys(desc).length) schema.meta.description = desc;
  if (schema.dict) schema.dict = mapValues(schema.dict, (inner, key) => {
    return inner.i18n(mapValues(messages, (data) => getInner(data)?.[key] ?? data?.[key]));
  });
  if (schema.list) schema.list = schema.list.map((inner, index) => {
    return inner.i18n(mapValues(messages, (data = {}) => {
      if (Array.isArray(getInner(data))) return getInner(data)[index];
      if (Array.isArray(data)) return data[index];
      return extractKeys(data);
    }));
  });
  if (schema.inner) schema.inner = schema.inner.i18n(mapValues(messages, (data) => {
    if (getInner(data)) return getInner(data);
    return extractKeys(data);
  }));
  if (schema.sKey) schema.sKey = schema.sKey.i18n(mapValues(messages, (data) => data?.$key));
  return schema;
};
Schema.prototype.extra = function extra(key, value) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
};
for (const key of [
  "required",
  "disabled",
  "collapse",
  "hidden",
  "loose"
]) Object.assign(Schema.prototype, { [key](value = true) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
} });
Schema.prototype.deprecated = function deprecated() {
  const schema = Schema(this);
  schema.meta.badges ||= [];
  schema.meta.badges.push({
    text: "deprecated",
    type: "danger"
  });
  return schema;
};
Schema.prototype.experimental = function experimental() {
  const schema = Schema(this);
  schema.meta.badges ||= [];
  schema.meta.badges.push({
    text: "experimental",
    type: "warning"
  });
  return schema;
};
Schema.prototype.pattern = function pattern(regexp) {
  const schema = Schema(this);
  const pattern2 = pick(regexp, ["source", "flags"]);
  schema.meta = {
    ...schema.meta,
    pattern: pattern2
  };
  return schema;
};
Schema.prototype.simplify = function simplify(value) {
  if (isVolatile(value)) value = value.get();
  if (deepEqual(value, this.meta.default, this.type === "dict")) return null;
  if (isNullable(value)) return value;
  if (this.type === "object" || this.type === "dict") {
    const result = {};
    for (const key in value) {
      const item = (this.type === "object" ? this.dict[key] : this.inner)?.simplify(value[key]);
      if (this.type === "dict" || !isNullable(item)) result[key] = item;
    }
    if (deepEqual(result, this.meta.default, this.type === "dict")) return null;
    return result;
  } else if (this.type === "array" || this.type === "tuple") {
    const result = [];
    value.forEach((value2, index) => {
      const schema = this.type === "array" ? this.inner : this.list[index];
      const item = schema ? schema.simplify(value2) : value2;
      result.push(item);
    });
    return result;
  } else if (this.type === "intersect") {
    const result = {};
    for (const item of this.list) Object.assign(result, item.simplify(value));
    return result;
  } else if (this.type === "union") for (const schema of this.list) try {
    Schema.resolve(value, schema, {});
    return schema.simplify(value);
  } catch {
  }
  return value;
};
Schema.prototype.toString = function toString(inline) {
  return formatters[this.type]?.(this, inline) ?? `Schema<${this.type}>`;
};
Schema.prototype.role = function role(role, extra2) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    role,
    extra: extra2
  };
  return schema;
};
for (const key of [
  "default",
  "link",
  "comment",
  "description",
  "max",
  "min",
  "step"
]) Object.assign(Schema.prototype, { [key](value) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
} });
Schema.prototype.volatile = function volatile() {
  if (this.meta.volatile) throw new TypeError("volatile schema is already wrapped");
  return this.extra("volatile", true);
};
var resolvers = {};
var checkedVolatile = /* @__PURE__ */ Symbol("checked-volatile-schema");
function validateVolatileSchema(schema, path2 = [], blocked = false, seen = /* @__PURE__ */ new Map()) {
  const states = seen.get(schema) ?? /* @__PURE__ */ new Set();
  if (states.has(blocked)) return;
  states.add(blocked);
  seen.set(schema, states);
  if (schema.meta?.volatile && blocked) throw new ValidationError("volatile fields require a fixed object path without an enclosing volatile field", { path: path2 });
  const nested = blocked || !!schema.meta?.volatile;
  if (schema.dict) for (const [key, child] of Object.entries(schema.dict)) validateVolatileSchema(child, [...path2, key], nested, seen);
  if (schema.sKey) validateVolatileSchema(schema.sKey, [...path2, "<key>"], true, seen);
  if (schema.inner && (schema.type !== "lazy" || schema.inner[kSchema])) validateVolatileSchema(schema.inner, [...path2, "*"], true, seen);
  if (schema.list) for (let index = 0; index < schema.list.length; index++) validateVolatileSchema(schema.list[index], [...path2, String(index)], true, seen);
}
Schema.extend = function extend(type, resolve2) {
  resolvers[type] = resolve2;
};
Schema.resolve = function resolve(data, schema, options = {}, strict = false) {
  if (!schema) return [data];
  if (!options[checkedVolatile]) {
    validateVolatileSchema(schema, options.path);
    options = {
      ...options,
      [checkedVolatile]: true
    };
  }
  if (schema.meta?.volatile) {
    const inner = Schema(schema);
    inner.meta = {
      ...schema.meta,
      volatile: false
    };
    const [value, adapted] = Schema.resolve(data, inner, options, strict);
    try {
      return [createVolatile(value), adapted];
    } catch (error) {
      throw new ValidationError(error instanceof Error ? error.message : String(error), options);
    }
  }
  if (options.ignore?.(data, schema)) return [data];
  if (isNullable(data) && schema.type !== "lazy") {
    if (schema.meta.required) throw new ValidationError(`missing required value`, options);
    let current = schema;
    let fallback = schema.meta.default;
    while (current?.type === "intersect" && isNullable(fallback)) {
      current = current.list[0];
      fallback = current?.meta.default;
    }
    if (isNullable(fallback)) return [data];
    data = clone(fallback);
  }
  const callback = resolvers[schema.type];
  if (!callback) throw new ValidationError(`unsupported type "${schema.type}"`, options);
  try {
    return callback(data, schema, options, strict);
  } catch (error) {
    if (!schema.meta.loose) throw error;
    return [schema.meta.default];
  }
};
Schema.from = function from(source) {
  if (isNullable(source)) return Schema.any();
  else if ([
    "string",
    "number",
    "boolean"
  ].includes(typeof source)) return Schema.const(source).required();
  else if (source[kSchema]) return source;
  else if (typeof source === "function") switch (source) {
    case String:
      return Schema.string().required();
    case Number:
      return Schema.number().required();
    case Boolean:
      return Schema.boolean().required();
    case Function:
      return Schema.function().required();
    default:
      return Schema.is(source).required();
  }
  else throw new TypeError(`cannot infer schema from ${source}`);
};
Schema.lazy = function lazy(builder) {
  const toJSON2 = () => {
    if (!schema.inner[kSchema]) {
      schema.inner = schema.builder();
      schema.inner.meta = {
        ...schema.meta,
        ...schema.inner.meta
      };
    }
    return schema.inner.toJSON();
  };
  const schema = new Schema({
    type: "lazy",
    builder,
    inner: { toJSON: toJSON2 }
  });
  return schema;
};
Schema.natural = function natural() {
  return Schema.number().step(1).min(0);
};
Schema.percent = function percent() {
  return Schema.number().step(0.01).min(0).max(1).role("slider");
};
Schema.date = function date() {
  return Schema.union([Schema.is(Date), Schema.transform(Schema.string().role("datetime"), (value, options) => {
    const date2 = new Date(value);
    if (isNaN(+date2)) throw new ValidationError(`invalid date "${value}"`, options);
    return date2;
  }, true)]);
};
Schema.regExp = function regExp(flag = "") {
  return Schema.union([Schema.is(RegExp), Schema.transform(Schema.string().role("regexp", { flag }), (value, options) => {
    try {
      return new RegExp(value, flag);
    } catch (e) {
      throw new ValidationError(e.message, options);
    }
  }, true)]);
};
Schema.arrayBuffer = function arrayBuffer(encoding) {
  return Schema.union([
    Schema.is(ArrayBuffer),
    Schema.is(SharedArrayBuffer),
    Schema.transform(Schema.any(), (value, options) => {
      if (Binary.isSource(value)) return Binary.fromSource(value);
      throw new ValidationError(`expected ArrayBufferSource but got ${value}`, options);
    }, true),
    ...encoding ? [Schema.transform(Schema.string(), (value, options) => {
      try {
        return encoding === "base64" ? Binary.fromBase64(value) : Binary.fromHex(value);
      } catch (e) {
        throw new ValidationError(e.message, options);
      }
    }, true)] : []
  ]);
};
Schema.extend("lazy", (data, schema, options, strict) => {
  if (!schema.inner[kSchema]) {
    schema.inner = schema.builder();
    schema.inner.meta = {
      ...schema.meta,
      ...schema.inner.meta
    };
    validateVolatileSchema(schema.inner, options.path, true);
  }
  return Schema.resolve(data, schema.inner, options, strict);
});
Schema.extend("any", (data) => {
  return [data];
});
Schema.extend("never", (data, _, options) => {
  throw new ValidationError(`expected nullable but got ${data}`, options);
});
Schema.extend("const", (data, { value }, options) => {
  if (deepEqual(data, value)) return [value];
  throw new ValidationError(`expected ${value} but got ${data}`, options);
});
function checkWithinRange(data, meta, description, options, skipMin = false) {
  const { max = Infinity, min = -Infinity } = meta;
  if (data > max) throw new ValidationError(`expected ${description} <= ${max} but got ${data}`, options);
  if (data < min && !skipMin) throw new ValidationError(`expected ${description} >= ${min} but got ${data}`, options);
}
Schema.extend("string", (data, { meta }, options) => {
  if (typeof data !== "string") throw new ValidationError(`expected string but got ${data}`, options);
  if (meta.pattern) {
    const regexp = new RegExp(meta.pattern.source, meta.pattern.flags);
    if (!regexp.test(data)) throw new ValidationError(`expect string to match regexp ${regexp}`, options);
  }
  checkWithinRange(data.length, meta, "string length", options);
  return [data];
});
function decimalShift(data, digits) {
  const str = data.toString();
  if (str.includes("e")) return data * Math.pow(10, digits);
  const index = str.indexOf(".");
  if (index === -1) return data * Math.pow(10, digits);
  const frac = str.slice(index + 1);
  const integer = str.slice(0, index);
  if (frac.length <= digits) return +(integer + frac.padEnd(digits, "0"));
  return +(integer + frac.slice(0, digits) + "." + frac.slice(digits));
}
function isMultipleOf(data, min, step) {
  step = Math.abs(step);
  if (!/^\d+\.\d+$/.test(step.toString())) return (data - min) % step === 0;
  const index = step.toString().indexOf(".");
  const digits = step.toString().slice(index + 1).length;
  return Math.abs(decimalShift(data, digits) - decimalShift(min, digits)) % decimalShift(step, digits) === 0;
}
Schema.extend("number", (data, { meta }, options) => {
  if (typeof data !== "number") throw new ValidationError(`expected number but got ${data}`, options);
  checkWithinRange(data, meta, "number", options);
  const { step } = meta;
  if (step && !isMultipleOf(data, meta.min ?? 0, step)) throw new ValidationError(`expected number multiple of ${step} but got ${data}`, options);
  return [data];
});
Schema.extend("boolean", (data, _, options) => {
  if (typeof data === "boolean") return [data];
  throw new ValidationError(`expected boolean but got ${data}`, options);
});
Schema.extend("bitset", (data, { bits, meta }, options) => {
  let value = 0, keys = [];
  if (typeof data === "number") {
    value = data;
    for (const key in bits) if (data & bits[key]) keys.push(key);
  } else if (Array.isArray(data)) {
    keys = data;
    for (const key of keys) {
      if (typeof key !== "string") throw new ValidationError(`expected string but got ${key}`, options);
      if (key in bits) value |= bits[key];
    }
  } else throw new ValidationError(`expected number or array but got ${data}`, options);
  if (value === meta.default) return [value];
  return [value, keys];
});
Schema.extend("function", (data, _, options) => {
  if (typeof data === "function") return [data];
  throw new ValidationError(`expected function but got ${data}`, options);
});
Schema.extend("is", (data, { constructor }, options) => {
  if (typeof constructor === "function") {
    if (data instanceof constructor) return [data];
    throw new ValidationError(`expected ${constructor.name} but got ${data}`, options);
  } else {
    if (isNullable(data)) throw new ValidationError(`expected ${constructor} but got ${data}`, options);
    let prototype = Object.getPrototypeOf(data);
    while (prototype) {
      if (prototype.constructor?.name === constructor) return [data];
      prototype = Object.getPrototypeOf(prototype);
    }
    throw new ValidationError(`expected ${constructor} but got ${data}`, options);
  }
});
function property(data, key, schema, options) {
  try {
    const [value, adapted] = Schema.resolve(data[key], schema, {
      ...options,
      path: [...options.path || [], key]
    });
    if (adapted !== void 0) data[key] = adapted;
    return value;
  } catch (e) {
    if (!options?.autofix) throw e;
    delete data[key];
    return schema.meta.volatile ? createVolatile(schema.meta.default) : schema.meta.default;
  }
}
Schema.extend("array", (data, { inner, meta }, options) => {
  if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
  checkWithinRange(data.length, meta, "array length", options, !isNullable(inner.meta.default));
  return [data.map((_, index) => property(data, index, inner, options))];
});
Schema.extend("dict", (data, { inner, sKey }, options, strict) => {
  if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
  const result = {};
  for (const key in data) {
    let rKey;
    try {
      rKey = Schema.resolve(key, sKey, options)[0];
    } catch (error) {
      if (strict) continue;
      throw error;
    }
    result[rKey] = property(data, key, inner, options);
    data[rKey] = data[key];
    if (key !== rKey) delete data[key];
  }
  return [result];
});
Schema.extend("tuple", (data, { list }, options, strict) => {
  if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
  const result = list.map((inner, index) => property(data, index, inner, options));
  if (strict) return [result];
  result.push(...data.slice(list.length));
  return [result];
});
function merge(result, data) {
  for (const key in data) {
    if (key in result) continue;
    result[key] = data[key];
  }
}
Schema.extend("object", (data, { dict }, options, strict) => {
  if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
  const result = {};
  for (const key in dict) {
    const value = property(data, key, dict[key], options);
    if (!isNullable(value) || key in data) result[key] = value;
  }
  if (!strict) merge(result, data);
  return [result];
});
Schema.extend("union", (data, { list, toString: toString2 }, options, strict) => {
  const messages = [];
  for (const inner of list) try {
    return Schema.resolve(data, inner, options, strict);
  } catch (error) {
    messages.push(error);
  }
  throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
});
Schema.extend("intersect", (data, { list, toString: toString2 }, options, strict) => {
  if (!list.length) return [data];
  let result;
  for (const inner of list) {
    const value = Schema.resolve(data, inner, options, true)[0];
    if (isNullable(value)) continue;
    if (isNullable(result)) result = value;
    else if (typeof result !== typeof value) throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
    else if (typeof value === "object") merge(result ??= {}, value);
    else if (result !== value) throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
  }
  if (!strict && isPlainObject(data)) merge(result, data);
  return [result];
});
Schema.extend("transform", (data, { inner, callback, preserve }, options) => {
  const [result, adapted = data] = Schema.resolve(data, inner, options, true);
  if (preserve) return [callback(result)];
  else return [callback(result), callback(adapted)];
});
var formatters = {};
function defineMethod(name2, keys, format) {
  formatters[name2] = format;
  Object.assign(Schema, { [name2](...args) {
    const schema = new Schema({ type: name2 });
    keys.forEach((key, index) => {
      switch (key) {
        case "sKey":
          schema.sKey = args[index] ?? Schema.string();
          break;
        case "inner":
          schema.inner = Schema.from(args[index]);
          break;
        case "list":
          schema.list = args[index].map(Schema.from);
          break;
        case "dict":
          schema.dict = mapValues(args[index], Schema.from);
          break;
        case "bits":
          schema.bits = {};
          for (const key2 in args[index]) {
            if (typeof args[index][key2] !== "number") continue;
            schema.bits[key2] = args[index][key2];
          }
          break;
        case "callback": {
          const callback = schema.callback = args[index];
          callback["toJSON"] ||= () => callback.toString();
          break;
        }
        case "constructor": {
          const constructor = schema.constructor = args[index];
          if (typeof constructor === "function") constructor["toJSON"] ||= () => constructor["name"];
          break;
        }
        default:
          schema[key] = args[index];
      }
    });
    if (name2 === "object" || name2 === "dict") schema.meta.default = {};
    else if (name2 === "array" || name2 === "tuple") schema.meta.default = [];
    else if (name2 === "bitset") schema.meta.default = 0;
    return schema;
  } });
}
defineMethod("is", ["constructor"], ({ constructor }) => {
  if (typeof constructor === "function") return constructor.name;
  else return constructor;
});
defineMethod("any", [], () => "any");
defineMethod("never", [], () => "never");
defineMethod("const", ["value"], ({ value }) => typeof value === "string" ? JSON.stringify(value) : value);
defineMethod("string", [], () => "string");
defineMethod("number", [], () => "number");
defineMethod("boolean", [], () => "boolean");
defineMethod("bitset", ["bits"], () => "bitset");
defineMethod("function", [], () => "function");
defineMethod("array", ["inner"], ({ inner }) => `${inner.toString(true)}[]`);
defineMethod("dict", ["inner", "sKey"], ({ inner, sKey }) => `{ [key: ${sKey.toString()}]: ${inner.toString()} }`);
defineMethod("tuple", ["list"], ({ list }) => `[${list.map((inner) => inner.toString()).join(", ")}]`);
defineMethod("object", ["dict"], ({ dict }) => {
  if (Object.keys(dict).length === 0) return "{}";
  return `{ ${Object.entries(dict).map(([key, inner]) => {
    return `${key}${inner.meta.required ? "" : "?"}: ${inner.toString()}`;
  }).join(", ")} }`;
});
defineMethod("union", ["list"], ({ list }, inline) => {
  const result = list.map(({ toString: format }) => format()).join(" | ");
  return inline ? `(${result})` : result;
});
defineMethod("intersect", ["list"], ({ list }) => {
  return `${list.map((inner) => inner.toString(true)).join(" & ")}`;
});
defineMethod("transform", [
  "inner",
  "callback",
  "preserve"
], ({ inner }, isInner) => inner.toString(isInner));

// src/host/index.ts
import { createHash } from "node:crypto";
import os2 from "node:os";
import path from "node:path";

// src/host/gateway.ts
import http from "node:http";
import { isIP } from "node:net";

// src/host/network.ts
import os from "node:os";
function isUsableIpv4(address) {
  const parts = address.split(".");
  if (parts.length !== 4) return false;
  if (!parts.every((part) => /^\d{1,3}$/u.test(part) && Number(part) <= 255)) return false;
  return !address.startsWith("127.") && !address.startsWith("169.254.") && address !== "0.0.0.0";
}
function addressRank(address) {
  const octets = address.split(".").map(Number);
  if (address.startsWith("192.168.")) return 0;
  if (octets[0] === 10) return 1;
  if (octets[0] === 172 && (octets[1] ?? 0) >= 16 && (octets[1] ?? 0) <= 31) return 2;
  return 3;
}
function listLanAddresses(interfaces = os.networkInterfaces()) {
  const seen = /* @__PURE__ */ new Set();
  const addresses = [];
  for (const entries of Object.values(interfaces)) {
    for (const info of entries ?? []) {
      if (info.internal) continue;
      if (info.family !== "IPv4" && info.family !== 4) continue;
      if (!isUsableIpv4(info.address) || seen.has(info.address)) continue;
      seen.add(info.address);
      addresses.push(info.address);
    }
  }
  return addresses.map((address, index) => ({ address, index, rank: addressRank(address) })).sort((left, right) => left.rank - right.rank || left.index - right.index).map((entry) => entry.address);
}
function chooseLanAddress(addresses, preferred) {
  if (preferred && addresses.includes(preferred)) return preferred;
  return addresses[0] ?? null;
}
function buildLanUrl(address, port, pathname) {
  const host = address.includes(":") ? `[${address}]` : address;
  const suffix = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `http://${host}:${port}${suffix}`;
}
function isLoopbackHostname(hostname) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/gu, "");
  return normalized === "localhost" || normalized === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/u.test(normalized);
}

// src/host/trust.ts
function readHeader(headers, name2) {
  if (headers instanceof Headers) return headers.get(name2) ?? void 0;
  const lower = name2.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== lower) continue;
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value[0];
  }
  return void 0;
}
function parseAuthority(hostHeader) {
  if (hostHeader === void 0 || hostHeader === "") return null;
  try {
    const url = new URL(`http://${hostHeader}`);
    if (url.username !== "" || url.password !== "") return null;
    if (url.pathname !== "/" || url.search !== "" || url.hash !== "") return null;
    const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/gu, "");
    if (hostname === "") return null;
    return {
      hostname,
      host: url.host.toLowerCase(),
      port: url.port === "" ? 80 : Number(url.port)
    };
  } catch {
    return null;
  }
}
function isLanHostAllowed(hostHeader, address, port, allowLoopback = true) {
  const parsed = parseAuthority(hostHeader);
  if (parsed === null || parsed.port !== port) return false;
  if (parsed.hostname === address.toLowerCase()) return true;
  return allowLoopback && isLoopbackHostname(parsed.hostname);
}
function isSafeBrowserRequest(headers, expectedScheme = "http") {
  const fetchSite = readHeader(headers, "sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;
  const origin = readHeader(headers, "origin");
  if (origin === void 0) return true;
  const hostHeader = readHeader(headers, "host");
  if (hostHeader === void 0) return false;
  let originUrl;
  let hostUrl;
  try {
    originUrl = new URL(origin);
    hostUrl = new URL(`http://${hostHeader}`);
  } catch {
    return false;
  }
  if (originUrl.protocol !== `${expectedScheme}:`) return false;
  if (originUrl.username !== "" || originUrl.password !== "") return false;
  return originUrl.host.toLowerCase() === hostUrl.host.toLowerCase();
}
function isSafeGatewayRequest(headers, expectedScheme, kind, method, pathAndQuery) {
  if (isSafeBrowserRequest(headers, expectedScheme)) return true;
  let url;
  try {
    url = new URL(pathAndQuery, "http://gateway.invalid");
  } catch {
    return false;
  }
  const upper = (method ?? "GET").toUpperCase();
  if (kind === "remote" && upper === "POST" && url.pathname === "/remote/auth" && readHeader(headers, "origin") === "null" && readHeader(headers, "sec-fetch-site")?.toLowerCase() === "same-origin") {
    const mode = readHeader(headers, "sec-fetch-mode")?.toLowerCase();
    const dest = readHeader(headers, "sec-fetch-dest")?.toLowerCase();
    if ((mode === void 0 || mode === "navigate") && (dest === void 0 || dest === "document")) return true;
  }
  if (upper !== "GET" && upper !== "HEAD") return false;
  if (url.pathname === "/" && url.searchParams.has("token")) return true;
  if (kind === "remote") {
    return url.pathname === "/remote" || url.pathname === "/remote/" || url.pathname === "/remote/index.html";
  }
  return url.pathname === "/lan" || url.pathname === "/lan/" || url.pathname === "/lan/index.html";
}

// src/host/gateway.ts
var HOP_BY_HOP = /* @__PURE__ */ new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "proxy-connection",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade"
]);
var MAX_AUTH_BODY_BYTES = 16 * 1024;
var MAX_TOKEN_LENGTH = 4096;
var FAILURE_LIMIT = 10;
var FAILURE_WINDOW_MS = 10 * 60 * 1e3;
function stripHeaders(headers, excluded) {
  const result = {};
  for (const [key, value] of Object.entries(headers)) {
    if (value === void 0 || excluded.has(key.toLowerCase())) continue;
    result[key] = value;
  }
  return result;
}
function addSecureCookie(cookie) {
  return /;\s*Secure\b/iu.test(cookie) ? cookie : `${cookie}; Secure`;
}
function secureResponseHeaders(headers) {
  const raw = headers["set-cookie"];
  if (raw === void 0) return headers;
  const cookies = Array.isArray(raw) ? raw : [String(raw)];
  return { ...headers, "set-cookie": cookies.map(addSecureCookie) };
}
function endpointOf(target) {
  return {
    hostname: target.hostname.replace(/^\[|\]$/gu, ""),
    port: target.port === "" ? 80 : Number(target.port)
  };
}
function rawResponseHead(status, statusMessage, rawHeaders) {
  const lines = [`HTTP/1.1 ${status} ${statusMessage ?? http.STATUS_CODES[status] ?? ""}`];
  for (let index = 0; index < rawHeaders.length; index += 2) {
    lines.push(`${rawHeaders[index] ?? ""}: ${rawHeaders[index + 1] ?? ""}`);
  }
  return `${lines.join("\r\n")}\r
\r
`;
}
function sendText(socket, status, body, extraHeaders = "") {
  if (socket.destroyed) return;
  const payload = Buffer.from(body, "utf8");
  try {
    socket.end(
      `HTTP/1.1 ${status} ${http.STATUS_CODES[status] ?? "Error"}\r
Content-Type: text/plain; charset=utf-8\r
Cache-Control: no-store\r
Content-Length: ${payload.byteLength}\r
` + extraHeaders + "Connection: close\r\n\r\n" + body
    );
  } catch {
    socket.destroy();
  }
}
function normalizePublicHost(hostHeader) {
  const lower = hostHeader.trim().toLowerCase();
  return lower.endsWith(":443") ? lower.slice(0, -4) : lower;
}
function normalizeSourceIp(value) {
  const trimmed = value.trim();
  return trimmed.startsWith("::ffff:") ? trimmed.slice(7) : trimmed;
}
function extractTokenInput(input) {
  const trimmed = input.trim();
  if (trimmed === "" || trimmed.length > MAX_TOKEN_LENGTH) return null;
  try {
    const url = new URL(trimmed);
    const token = url.searchParams.get("token");
    if (token !== null && token !== "") return token.slice(0, MAX_TOKEN_LENGTH);
  } catch {
  }
  return trimmed;
}
var LanGateway = class {
  server;
  actualPort = 0;
  upgradedSockets = /* @__PURE__ */ new Set();
  target;
  endpoint;
  deps;
  failures = /* @__PURE__ */ new Map();
  constructor(targetOrigin, deps) {
    if (targetOrigin.protocol !== "http:") {
      throw new Error("LanGateway requires an http: upstream origin");
    }
    this.deps = deps;
    this.target = new URL(targetOrigin.href);
    this.endpoint = endpointOf(this.target);
  }
  /** Whether the listener is bound and accepting connections. */
  get listening() {
    return this.server?.listening === true;
  }
  /** Actual bound port, including an OS-assigned port when listening on port 0. */
  get port() {
    return this.actualPort;
  }
  /** Whether a Host header belongs to this running gateway's LAN or public authority. */
  ownsAuthority(hostHeader) {
    return this.listening && this.classifyAuthority(hostHeader) !== null;
  }
  /** Identify which exposure this Host belongs to, or null when it must be rejected. */
  classifyAuthority(hostHeader) {
    if (this.deps.isLanHostAllowed?.(hostHeader) === true) return "lan";
    if (this.deps.remote !== void 0 && hostHeader !== void 0 && normalizePublicHost(hostHeader) === normalizePublicHost(this.deps.remote.host)) return "remote";
    return null;
  }
  /** Bind the listener. Rejects with the original listen error (for example EADDRINUSE). */
  async listen(port, host = "0.0.0.0") {
    if (this.server !== void 0) throw new Error("LAN gateway is already listening");
    const server = http.createServer(this.onRequest);
    server.on("upgrade", this.onUpgrade);
    server.on("clientError", (_error, socket) => {
      sendText(socket, 400, "Bad request\n");
    });
    server.requestTimeout = 0;
    server.timeout = 0;
    server.headersTimeout = 6e4;
    server.keepAliveTimeout = 65e3;
    this.server = server;
    try {
      await new Promise((resolve2, reject) => {
        const onError = (error) => {
          server.off("listening", onListening);
          reject(error);
        };
        const onListening = () => {
          server.off("error", onError);
          resolve2();
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(port, host);
      });
    } catch (error) {
      this.server = void 0;
      server.removeAllListeners();
      try {
        server.close();
      } catch {
      }
      throw error;
    }
    server.on("error", (error) => {
      this.deps.log?.("gateway listener error", error);
    });
    const address = server.address();
    this.actualPort = typeof address === "object" && address !== null ? address.port : port;
    return this.actualPort;
  }
  /** Close the listener and every open HTTP, SSE and WebSocket connection. */
  async close() {
    const server = this.server;
    this.server = void 0;
    if (server === void 0) return;
    await new Promise((resolve2) => {
      server.close(() => {
        resolve2();
      });
      server.closeAllConnections();
      for (const socket of this.upgradedSockets) socket.destroy();
      this.upgradedSockets.clear();
    });
  }
  onRequest = (request, response) => {
    try {
      const kind = this.classifyAuthority(request.headers.host);
      const requestUrl = new URL(request.url ?? "/", "http://gateway.invalid");
      if (kind === null || !isSafeGatewayRequest(
        request.headers,
        kind === "remote" ? "https" : "http",
        kind,
        request.method,
        request.url ?? "/"
      )) {
        this.respond(response, 403, "Forbidden\n");
        return;
      }
      const pathname = requestUrl.pathname;
      if (kind === "lan") {
        this.serveLanRequest(request, response, pathname);
        return;
      }
      this.serveRemoteRequest(request, response, pathname);
    } catch (error) {
      this.deps.log?.("gateway request failed", error);
      if (!response.headersSent) this.respond(response, 500, "Internal error\n");
      else response.destroy();
    }
  };
  serveLanRequest(request, response, pathname) {
    if (pathname === "/lan") {
      response.writeHead(308, { location: "/lan/", "cache-control": "no-store", "content-length": 0 });
      response.end();
      return;
    }
    if (pathname === "/lan/" || pathname === "/lan/index.html") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD", "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" });
        response.end("Method Not Allowed\n");
        return;
      }
      const portal = this.deps.renderPortal?.(request);
      if (portal === void 0) {
        this.respond(response, 404, "Not Found\n");
        return;
      }
      this.respondPortal(response, portal, request.method === "HEAD");
      return;
    }
    this.forwardHttp(request, response, "lan");
  }
  serveRemoteRequest(request, response, pathname) {
    if (pathname === "/remote") {
      response.writeHead(308, { location: "/remote/", "cache-control": "no-store", "content-length": 0 });
      response.end();
      return;
    }
    if (pathname === "/remote/" || pathname === "/remote/index.html") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD", "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" });
        response.end("Method Not Allowed\n");
        return;
      }
      if (request.method === "GET") {
        this.record({
          sourceIp: this.sourceIpFor(request, "remote"),
          host: request.headers.host ?? this.deps.remote?.host ?? "",
          event: "portal_opened"
        });
      }
      this.renderRemotePage(request, response, null, 200, request.method === "HEAD");
      return;
    }
    if (pathname === "/remote/auth") {
      if (request.method !== "POST") {
        response.writeHead(405, { allow: "POST", "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" });
        response.end("Method Not Allowed\n");
        return;
      }
      void this.handleRemoteAuth(request, response).catch((error) => {
        this.deps.log?.("remote token submission failed", error);
        if (!response.headersSent) this.respond(response, 500, "Internal error\n");
        else response.destroy();
      });
      return;
    }
    if (pathname === "/lan" || pathname.startsWith("/lan/")) {
      this.respond(response, 404, "Not Found\n");
      return;
    }
    if (pathname === "/api/lan-service/logs" || pathname.startsWith("/api/lan-service/logs/")) {
      this.respond(response, 403, "Forbidden\n");
      return;
    }
    this.forwardHttp(request, response, "remote");
  }
  renderRemotePage(request, response, error, statusCode = 200, headOnly = false) {
    const page = this.deps.remote?.renderPage(request, error) ?? {
      statusCode: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
      body: "Remote entry is not configured.\n"
    };
    const body = Buffer.from(page.body, "utf8");
    response.writeHead(statusCode, {
      ...page.headers,
      "content-length": body.byteLength
    });
    response.end(headOnly ? void 0 : body);
  }
  respondPortal(response, portal, headOnly) {
    const body = Buffer.from(portal.body, "utf8");
    response.writeHead(portal.statusCode, { ...portal.headers, "content-length": body.byteLength });
    response.end(headOnly ? void 0 : body);
  }
  async handleRemoteAuth(request, response) {
    const sourceIp = this.sourceIpFor(request, "remote");
    const host = request.headers.host ?? this.deps.remote?.host ?? "";
    const contentType = String(request.headers["content-type"] ?? "").split(";", 1)[0]?.trim().toLowerCase();
    if (contentType !== "application/x-www-form-urlencoded") {
      this.respond(response, 400, "Expected an application/x-www-form-urlencoded form.\n");
      return;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.byteLength;
      if (size > MAX_AUTH_BODY_BYTES) {
        this.respond(response, 413, "Request body is too large.\n");
        request.destroy();
        return;
      }
      chunks.push(buffer);
    }
    if (this.isRateLimited(sourceIp)) {
      this.record({ sourceIp, host, event: "rate_limited", detail: "too_many_failed_attempts" });
      this.renderRemotePage(request, response, "rate_limited", 429);
      return;
    }
    const params = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
    const rawToken = params.get("token") ?? "";
    const token = extractTokenInput(rawToken);
    if (token === null) {
      this.recordFailure(sourceIp);
      this.record({ sourceIp, host, event: "login_failed", detail: "missing_token" });
      this.renderRemotePage(request, response, "missing_token", 400);
      return;
    }
    let result;
    try {
      result = await this.exchangeToken(token, host);
    } catch (error) {
      this.deps.log?.("token exchange request failed", error);
      this.recordFailure(sourceIp);
      this.record({ sourceIp, host, event: "login_failed", detail: "exchange_unreachable" });
      this.renderRemotePage(request, response, "exchange_failed", 502);
      return;
    }
    const success = result.status >= 300 && result.status < 400 && result.cookies.some((cookie) => cookie.includes("dsh-auth-"));
    if (!success) {
      this.recordFailure(sourceIp);
      this.record({ sourceIp, host, event: "login_failed", detail: "invalid_token" });
      this.renderRemotePage(request, response, "invalid_token", 401);
      return;
    }
    this.failures.delete(sourceIp);
    this.record({ sourceIp, host, event: "login_success", detail: "manual_token" });
    response.writeHead(303, {
      location: "/",
      "set-cookie": result.cookies.map(addSecureCookie),
      "cache-control": "no-store",
      "referrer-policy": "no-referrer"
    });
    response.end();
  }
  /** Exchange the manually entered DSH launch token for DSH's own session cookie. */
  exchangeToken(token, publicHost) {
    return new Promise((resolve2, reject) => {
      const upstream = http.request({
        hostname: this.endpoint.hostname,
        port: this.endpoint.port,
        method: "GET",
        path: `/?token=${encodeURIComponent(token)}`,
        headers: { host: publicHost, accept: "text/html", connection: "close" }
      }, (upstreamResponse) => {
        const rawCookies = upstreamResponse.headers["set-cookie"] ?? [];
        const cookies = Array.isArray(rawCookies) ? rawCookies : [rawCookies];
        upstreamResponse.resume();
        upstreamResponse.on("end", () => {
          resolve2({ status: upstreamResponse.statusCode ?? 0, cookies });
        });
      });
      upstream.setTimeout(8e3, () => {
        upstream.destroy(new Error("token exchange timed out"));
      });
      upstream.on("error", reject);
      upstream.end();
    });
  }
  isRateLimited(sourceIp) {
    const record = this.failures.get(sourceIp);
    if (record === void 0) return false;
    if (record.resetAt <= Date.now()) {
      this.failures.delete(sourceIp);
      return false;
    }
    return record.count >= FAILURE_LIMIT;
  }
  recordFailure(sourceIp) {
    const now = Date.now();
    const record = this.failures.get(sourceIp);
    if (record === void 0 || record.resetAt <= now) {
      this.failures.set(sourceIp, { count: 1, resetAt: now + FAILURE_WINDOW_MS });
    } else {
      record.count += 1;
    }
    if (this.failures.size > 1e3) {
      for (const [key, value] of this.failures) if (value.resetAt <= now) this.failures.delete(key);
    }
  }
  sourceIpFor(request, kind) {
    if (kind === "remote") {
      const realIp = readHeader(request.headers, "x-real-ip");
      if (realIp !== void 0) {
        const normalized = normalizeSourceIp(realIp);
        if (isIP(normalized) !== 0) return normalized;
      }
    }
    return normalizeSourceIp(request.socket.remoteAddress ?? "unknown");
  }
  record(entry) {
    try {
      this.deps.audit?.(entry);
    } catch {
    }
  }
  respond(response, status, body) {
    if (response.headersSent) {
      response.destroy();
      return;
    }
    const payload = Buffer.from(body, "utf8");
    response.writeHead(status, {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "content-length": payload.byteLength
    });
    response.end(payload);
  }
  forwardHttp(request, response, kind) {
    const excluded = new Set(HOP_BY_HOP);
    excluded.add("expect");
    const options = {
      hostname: this.endpoint.hostname,
      port: this.endpoint.port,
      method: request.method ?? "GET",
      path: request.url ?? "/",
      headers: stripHeaders(request.headers, excluded)
    };
    let directToken = false;
    if (kind === "remote") {
      try {
        const requestUrl = new URL(request.url ?? "/", "http://gateway.invalid");
        directToken = requestUrl.pathname === "/" && requestUrl.searchParams.has("token");
      } catch {
      }
    }
    const upstreamRequest = http.request(options, (upstreamResponse) => {
      if (directToken) {
        const status = upstreamResponse.statusCode ?? 0;
        const rawCookies = upstreamResponse.headers["set-cookie"] ?? [];
        const cookies = Array.isArray(rawCookies) ? rawCookies : [rawCookies];
        const success = status >= 300 && status < 400 && cookies.some((cookie) => cookie.includes("dsh-auth-"));
        this.record({
          sourceIp: this.sourceIpFor(request, "remote"),
          host: request.headers.host ?? this.deps.remote?.host ?? "",
          event: success ? "direct_login_success" : "direct_login_failed",
          detail: success ? "direct_token" : `status_${String(status)}`
        });
      }
      if (response.destroyed) {
        upstreamResponse.resume();
        return;
      }
      try {
        let responseHeaders = stripHeaders(upstreamResponse.headers, HOP_BY_HOP);
        if (kind === "remote") responseHeaders = secureResponseHeaders(responseHeaders);
        response.writeHead(upstreamResponse.statusCode ?? 502, upstreamResponse.statusMessage, responseHeaders);
      } catch (error) {
        this.deps.log?.("gateway could not relay upstream response headers", error);
        upstreamResponse.resume();
        response.destroy();
        return;
      }
      upstreamResponse.on("error", () => {
        response.destroy();
      });
      upstreamResponse.pipe(response);
    });
    upstreamRequest.on("error", (error) => {
      this.deps.log?.("gateway upstream request failed", error);
      if (!response.headersSent) this.respond(response, 502, "DSH is not reachable on its local listener.\n");
      else response.destroy();
    });
    response.on("close", () => {
      if (!response.writableEnded && !upstreamRequest.destroyed) upstreamRequest.destroy();
    });
    request.on("aborted", () => {
      upstreamRequest.destroy();
    });
    request.pipe(upstreamRequest);
  }
  onUpgrade = (request, clientSocket, head) => {
    try {
      const kind = this.classifyAuthority(request.headers.host);
      if (kind === null || !isSafeBrowserRequest(request.headers, kind === "remote" ? "https" : "http")) {
        sendText(clientSocket, 403, "Forbidden\n");
        return;
      }
      const pathname = new URL(request.url ?? "/", "http://gateway.invalid").pathname;
      if (kind === "remote" && (pathname === "/api/lan-service/logs" || pathname.startsWith("/api/lan-service/logs/"))) {
        sendText(clientSocket, 403, "Forbidden\n");
        return;
      }
      const upgradeExcluded = /* @__PURE__ */ new Set(["proxy-authenticate", "proxy-authorization", "proxy-connection"]);
      const upstreamRequest = http.request({
        hostname: this.endpoint.hostname,
        port: this.endpoint.port,
        method: request.method ?? "GET",
        path: request.url ?? "/",
        headers: stripHeaders(request.headers, upgradeExcluded)
      });
      upstreamRequest.on("upgrade", (upstreamResponse, upstreamSocket, upstreamHead) => {
        if (clientSocket.destroyed) {
          upstreamSocket.destroy();
          return;
        }
        try {
          clientSocket.write(rawResponseHead(
            upstreamResponse.statusCode ?? 101,
            upstreamResponse.statusMessage,
            upstreamResponse.rawHeaders
          ));
          if (upstreamHead.byteLength > 0) clientSocket.write(upstreamHead);
          if (head.byteLength > 0) upstreamSocket.write(head);
        } catch (error) {
          this.deps.log?.("gateway upgrade relay failed", error);
          upstreamSocket.destroy();
          clientSocket.destroy();
          return;
        }
        upstreamSocket.pipe(clientSocket);
        clientSocket.pipe(upstreamSocket);
        this.upgradedSockets.add(upstreamSocket);
        this.upgradedSockets.add(clientSocket);
        const destroyBoth = () => {
          if (!upstreamSocket.destroyed) upstreamSocket.destroy();
          if (!clientSocket.destroyed) clientSocket.destroy();
        };
        upstreamSocket.on("error", destroyBoth);
        clientSocket.on("error", destroyBoth);
        upstreamSocket.on("close", () => {
          this.upgradedSockets.delete(upstreamSocket);
          if (!clientSocket.destroyed) clientSocket.end();
        });
        clientSocket.on("close", () => {
          this.upgradedSockets.delete(clientSocket);
          if (!upstreamSocket.destroyed) upstreamSocket.destroy();
        });
      });
      upstreamRequest.on("response", (upstreamResponse) => {
        if (clientSocket.destroyed) {
          upstreamResponse.resume();
          return;
        }
        try {
          clientSocket.write(rawResponseHead(
            upstreamResponse.statusCode ?? 502,
            upstreamResponse.statusMessage,
            upstreamResponse.rawHeaders
          ));
        } catch {
          upstreamResponse.resume();
          clientSocket.destroy();
          return;
        }
        upstreamResponse.on("error", () => {
          clientSocket.destroy();
        });
        upstreamResponse.pipe(clientSocket);
      });
      upstreamRequest.on("error", (error) => {
        this.deps.log?.("gateway upstream upgrade failed", error);
        sendText(clientSocket, 502, "DSH is not reachable on its local listener.\n");
      });
      clientSocket.on("error", () => {
        upstreamRequest.destroy();
      });
      clientSocket.on("close", () => {
        upstreamRequest.destroy();
      });
      upstreamRequest.end();
    } catch (error) {
      this.deps.log?.("gateway upgrade failed", error);
      sendText(clientSocket, 500, "Internal error\n");
    }
  };
};

// src/host/audit.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
var EVENTS = /* @__PURE__ */ new Set([
  "portal_opened",
  "login_success",
  "login_failed",
  "rate_limited",
  "direct_login_success",
  "direct_login_failed"
]);
function isEntry(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value;
  return typeof record.id === "string" && typeof record.at === "string" && typeof record.sourceIp === "string" && typeof record.host === "string" && typeof record.event === "string" && EVENTS.has(record.event) && (record.detail === void 0 || typeof record.detail === "string");
}
var RemoteAccessLog = class {
  entries = [];
  sequence = 0;
  maxEntries;
  filePath;
  constructor(filePath, maxEntries = 500) {
    this.filePath = filePath;
    this.maxEntries = Math.max(1, maxEntries);
    this.load();
  }
  load() {
    try {
      if (!existsSync(this.filePath)) return;
      const lines = readFileSync(this.filePath, "utf8").split(/\r?\n/u).filter((line) => line.trim() !== "");
      const parsed = [];
      for (const line of lines) {
        try {
          const value = JSON.parse(line);
          if (isEntry(value)) parsed.push(value);
        } catch {
        }
      }
      this.entries = parsed.slice(-this.maxEntries);
    } catch {
      this.entries = [];
    }
  }
  /** Append one event; returns the stored entry. Never throws on a local write failure. */
  append(input) {
    const entry = {
      id: `${Date.now().toString(36)}-${(this.sequence++).toString(36)}`,
      at: (/* @__PURE__ */ new Date()).toISOString(),
      sourceIp: input.sourceIp.slice(0, 128),
      host: input.host.slice(0, 255),
      event: input.event,
      ...input.detail === void 0 ? {} : { detail: input.detail.slice(0, 200) }
    };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) this.entries.splice(0, this.entries.length - this.maxEntries);
    this.persist();
    return entry;
  }
  /** Newest first. */
  list() {
    return [...this.entries].reverse();
  }
  clear() {
    this.entries = [];
    this.persist();
  }
  persist() {
    try {
      mkdirSync(dirname(this.filePath), { recursive: true });
      const body = this.entries.length === 0 ? "" : `${this.entries.map((entry) => JSON.stringify(entry)).join("\n")}
`;
      writeFileSync(this.filePath, body, { encoding: "utf8", mode: 384 });
    } catch {
    }
  }
};

// src/host/frpc.ts
import { spawn } from "node:child_process";
import { chmodSync, existsSync as existsSync2, mkdirSync as mkdirSync2, rmSync, writeFileSync as writeFileSync2 } from "node:fs";
import { join } from "node:path";

// src/shared/constants.ts
var DEFAULT_PORT = 3081;
var ENTRY_PATH = "/lan/";
var API_STATE_PATH = "/api/lan-service/state";
var API_CONFIG_PATH = "/api/lan-service/config";
var API_LOGS_PATH = "/api/lan-service/logs";
var API_LOGS_CLEAR_PATH = "/api/lan-service/logs/clear";
var REMOTE_ENTRY_PATH = "/remote/";
var FRP_CREDENTIAL_KEY = "lan-service/frp-token";
var FRP_PROXY_NAME = "dsh-lan-service";

// src/host/frpc.ts
var ANSI = /\u001B\[[0-?]*[ -/]*[@-~]/gu;
var CONNECT_TIMEOUT_MS = 8e3;
function safeLine(line, token) {
  const stripped = line.replace(ANSI, "").replace(/\r/gu, "").trim();
  const redacted = token === "" ? stripped : stripped.replaceAll(token, "***");
  return redacted.length > 500 ? `${redacted.slice(0, 500)}\u2026` : redacted;
}
var FrpcManager = class {
  child = null;
  phase = "off";
  connected = false;
  error = null;
  lastLog = null;
  stopping = false;
  generation = 0;
  token = "";
  waiters = [];
  configPath;
  dataDir;
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.configPath = join(dataDir, "frpc.runtime.toml");
  }
  /** Current process/connection status snapshot. */
  status() {
    const running = this.child !== null && this.child.exitCode === null;
    return {
      running,
      connected: running && this.connected,
      phase: this.phase,
      error: this.error,
      lastLog: this.lastLog,
      pid: running ? this.child?.pid ?? null : null
    };
  }
  /**
   * Spawn frpc with a generated native TOML config. The config file is local,
   * user-only where the OS supports POSIX modes, removed on stop, and never
   * contains any DSH launch token (only the frps auth token).
   */
  async start(options) {
    await this.stop();
    this.generation += 1;
    const generation = this.generation;
    this.stopping = false;
    this.connected = false;
    this.error = null;
    this.lastLog = null;
    this.token = options.token;
    this.phase = "starting";
    if (!existsSync2(options.binaryPath)) {
      this.fail(generation, "frpc-missing", `frpc was not found at ${options.binaryPath}`);
      return;
    }
    try {
      mkdirSync2(this.dataDir, { recursive: true });
      writeFileSync2(this.configPath, this.buildConfig(options), { encoding: "utf8", mode: 384 });
      try {
        chmodSync(this.configPath, 384);
      } catch {
      }
    } catch (error) {
      this.fail(generation, "frpc-start-failed", error instanceof Error ? error.message : String(error));
      return;
    }
    let child;
    try {
      child = spawn(options.binaryPath, ["-c", this.configPath], {
        cwd: this.dataDir,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"]
      });
    } catch (error) {
      this.fail(generation, "frpc-start-failed", error instanceof Error ? error.message : String(error));
      return;
    }
    this.child = child;
    const onData = (chunk) => {
      if (generation !== this.generation) return;
      for (const raw of chunk.toString().split(/\r?\n/u)) {
        const line = safeLine(raw, this.token);
        if (line === "") continue;
        this.lastLog = line;
        if (line.includes("start proxy success")) {
          this.connected = true;
          this.phase = "connected";
          this.error = null;
          this.notify();
        }
      }
    };
    child.stdout?.on("data", onData);
    child.stderr?.on("data", onData);
    child.on("error", (error) => {
      if (generation === this.generation) this.fail(generation, "frpc-start-failed", error.message);
    });
    child.on("exit", (code, signal) => {
      if (generation !== this.generation) return;
      if (this.child === child) this.child = null;
      this.connected = false;
      if (this.stopping) {
        this.phase = "off";
        this.error = null;
      } else {
        this.phase = "error";
        this.error = {
          code: "frpc-exited",
          detail: `frpc exited (${code === null ? "signal " + String(signal) : "code " + String(code)})${this.lastLog === null ? "" : `: ${this.lastLog}`}`
        };
      }
      this.notify();
    });
    await new Promise((resolve2) => {
      if (this.phase !== "starting") {
        resolve2();
        return;
      }
      const timer = setTimeout(() => {
        if (generation === this.generation && this.phase === "starting") {
          this.phase = "error";
          this.error = {
            code: "frpc-timeout",
            detail: `frpc did not report a successful connection within ${CONNECT_TIMEOUT_MS} ms`
          };
          this.notify();
        }
      }, CONNECT_TIMEOUT_MS);
      this.waiters.push(() => {
        clearTimeout(timer);
        resolve2();
      });
    });
  }
  /** Stop the child, wait briefly, and remove the generated config containing the token. */
  async stop() {
    this.generation += 1;
    this.stopping = true;
    this.connected = false;
    this.notify();
    const child = this.child;
    this.child = null;
    this.phase = "off";
    this.error = null;
    this.lastLog = null;
    this.token = "";
    if (child !== null && child.exitCode === null) {
      const exited = new Promise((resolve2) => {
        child.once("exit", () => {
          resolve2();
        });
      });
      try {
        child.kill();
      } catch {
      }
      await Promise.race([
        exited,
        new Promise((resolve2) => {
          setTimeout(resolve2, 2e3);
        })
      ]);
      if (child.exitCode === null) {
        try {
          child.kill("SIGKILL");
        } catch {
        }
      }
    }
    try {
      rmSync(this.configPath, { force: true });
    } catch {
    }
  }
  /** Reset the child reference after a wait-timeout; used by the lifecycle disposer. */
  fail(generation, code, detail) {
    if (generation !== this.generation) return;
    this.phase = "error";
    this.error = { code, detail };
    this.notify();
  }
  notify() {
    const waiters = this.waiters;
    this.waiters = [];
    for (const waiter of waiters) waiter();
  }
  buildConfig(options) {
    const q = (value) => JSON.stringify(value);
    return [
      `serverAddr = ${q(options.serverAddr)}`,
      `serverPort = ${String(options.serverPort)}`,
      'auth.method = "token"',
      `auth.token = ${q(options.token)}`,
      "transport.tls.enable = true",
      'log.to = "console"',
      'log.level = "info"',
      "",
      "[[proxies]]",
      `name = ${q(FRP_PROXY_NAME)}`,
      'type = "http"',
      'localIP = "127.0.0.1"',
      `localPort = ${String(options.localPort)}`,
      `customDomains = [${q(options.publicHostname)}]`,
      ""
    ].join("\n");
  }
};

// src/host/portal.ts
var COPY = {
  zh: {
    htmlLang: "zh-CN",
    pageTitle: "DeepSeek Harness \xB7 \u5C40\u57DF\u7F51\u8BBF\u95EE",
    tag: "\u5C40\u57DF\u7F51\u670D\u52A1",
    heading: "\u5373\u5C06\u8FDB\u5165 DeepSeek Harness",
    description: "\u4F60\u6B63\u5728\u901A\u8FC7\u5C40\u57DF\u7F51\u8BBF\u95EE\u8FD0\u884C\u5728\u7535\u8111\u4E0A\u7684 DeepSeek Harness\u3002\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\uFF0C\u5B8C\u6210\u767B\u5F55\u5E76\u8FDB\u5165\u3002",
    button: "\u8FDB\u5165 DeepSeek Harness",
    unavailable: "\u5F53\u524D\u65E0\u6CD5\u83B7\u53D6\u767B\u5F55\u51ED\u636E\u3002\u8BF7\u786E\u8BA4 DSH \u7684\u542F\u52A8\u4EE4\u724C\u767B\u5F55\u5DF2\u542F\u7528\uFF0C\u7136\u540E\u5237\u65B0\u6B64\u9875\u9762\u6216\u91CD\u65B0\u5F00\u542F\u5C40\u57DF\u7F51\u670D\u52A1\u3002",
    nextLabel: "\u6309\u94AE\u5C06\u8DF3\u8F6C\u5230",
    notice: "\u6B64\u9875\u9762\u5305\u542B\u8BBE\u5907\u767B\u5F55\u51ED\u636E\uFF0C\u5728 DSH \u91CD\u542F\u524D\u53EF\u91CD\u590D\u4F7F\u7528\uFF0C\u4E14\u901A\u8FC7\u660E\u6587 HTTP \u4F20\u8F93\u3002\u8BF7\u52FF\u622A\u56FE\u6216\u5206\u4EAB\u7ED9\u4ED6\u4EBA\uFF0C\u4EC5\u5EFA\u8BAE\u5728\u53EF\u4FE1\u7684\u5C40\u57DF\u7F51\u5185\u4F7F\u7528\u3002"
  },
  en: {
    htmlLang: "en",
    pageTitle: "DeepSeek Harness \xB7 LAN access",
    tag: "LAN service",
    heading: "You are about to enter DeepSeek Harness",
    description: "You are reaching DeepSeek Harness on this computer over the local network. Tap the button below to sign in and continue.",
    button: "Enter DeepSeek Harness",
    unavailable: "A sign-in credential is not available right now. Make sure token login is enabled in DSH, then refresh this page or turn LAN access off and on again.",
    nextLabel: "The button will open",
    notice: "This page carries a device sign-in credential that is reusable until DSH restarts and is delivered over plain HTTP. Do not screenshot or share it. Use it only on a trusted local network."
  }
};
function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function languageFromAcceptLanguage(header) {
  if (header === void 0 || header.trim() === "") return "en";
  const candidates = header.split(",").map((part) => {
    const [rawTag, ...rawParams] = part.trim().split(";");
    const tag = (rawTag ?? "").trim().toLowerCase();
    let quality = 1;
    for (const param of rawParams) {
      const [key, rawValue] = param.trim().split("=");
      if (key?.toLowerCase() === "q") {
        const parsed = Number(rawValue);
        quality = Number.isFinite(parsed) ? parsed : 0;
      }
    }
    return { tag, quality };
  }).filter((entry) => entry.quality > 0 && (entry.tag === "zh" || entry.tag.startsWith("zh-") || entry.tag === "en" || entry.tag.startsWith("en-")));
  candidates.sort((left, right) => right.quality - left.quality);
  return candidates[0]?.tag.startsWith("zh") === true ? "zh" : "en";
}
function renderPortalPage(options) {
  const copy = COPY[options.language];
  const host = options.host;
  const target = options.token === null ? null : `/?token=${encodeURIComponent(options.token)}`;
  const targetLabel = `http://${host}/`;
  const action = target === null ? `<span class="enter disabled" role="link" aria-disabled="true">${escapeHtml(copy.button)}<span class="arrow" aria-hidden="true">\u2192</span></span>
       <p class="unavailable" role="alert">${escapeHtml(copy.unavailable)}</p>` : `<a class="enter" href="${escapeHtml(target)}">${escapeHtml(copy.button)}<span class="arrow" aria-hidden="true">\u2192</span></a>`;
  return `<!doctype html>
<html lang="${copy.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(copy.pageTitle)}</title>
<style>
:root {
  color-scheme: light dark;
  --bg: #eef3fb;
  --bg-glow-a: rgba(59, 130, 246, .22);
  --bg-glow-b: rgba(45, 212, 191, .18);
  --card: rgba(255, 255, 255, .92);
  --stroke: rgba(15, 23, 42, .10);
  --ink: #0f172a;
  --muted: #526077;
  --accent: #2563eb;
  --accent-strong: #1d4ed8;
  --accent-ink: #ffffff;
  --pill: rgba(37, 99, 235, .10);
  --pill-ink: #1e40af;
  --warn: #b45309;
  --shadow: 0 28px 70px rgba(15, 23, 42, .16);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #07111f;
    --bg-glow-a: rgba(37, 99, 235, .26);
    --bg-glow-b: rgba(13, 148, 136, .16);
    --card: rgba(15, 26, 44, .88);
    --stroke: rgba(148, 163, 184, .20);
    --ink: #eef4ff;
    --muted: #9fb0c8;
    --accent: #4f8ef7;
    --accent-strong: #6aa2ff;
    --accent-ink: #04101f;
    --pill: rgba(96, 165, 250, .14);
    --pill-ink: #bfdbfe;
    --warn: #fbbf24;
    --shadow: 0 28px 70px rgba(0, 0, 0, .45);
  }
}
* { box-sizing: border-box; }
html, body { min-height: 100%; }
body {
  margin: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: max(clamp(18px, 5vw, 40px), env(safe-area-inset-top))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-right))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-bottom))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-left));
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(60% 48% at 12% 6%, var(--bg-glow-a), transparent 65%),
    radial-gradient(55% 45% at 92% 96%, var(--bg-glow-b), transparent 70%),
    var(--bg);
}
.card {
  width: min(100%, 430px);
  padding: clamp(26px, 6vw, 38px);
  border: 1px solid var(--stroke);
  border-radius: 26px;
  background: var(--card);
  box-shadow: var(--shadow);
  backdrop-filter: blur(18px);
}
.brand { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; }
.mark {
  width: 38px; height: 38px; flex: none;
  display: grid; place-items: center;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(145deg, #3b82f6, #0f766e);
  box-shadow: 0 8px 20px rgba(37, 99, 235, .28);
}
.brand-name { font-size: 15px; font-weight: 650; letter-spacing: .01em; }
.pill {
  display: inline-block;
  margin-bottom: 12px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--pill-ink);
  background: var(--pill);
}
h1 { margin: 0 0 14px; font-size: clamp(25px, 6.6vw, 31px); line-height: 1.25; letter-spacing: -.02em; font-weight: 720; }
.description { margin: 0 0 26px; font-size: 15.5px; color: var(--muted); }
.enter {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  width: 100%; min-height: 54px;
  padding: 12px 20px;
  border-radius: 15px;
  font-size: 16px; font-weight: 650;
  text-decoration: none;
  color: var(--accent-ink);
  background: linear-gradient(180deg, var(--accent), var(--accent-strong));
  box-shadow: 0 12px 28px rgba(37, 99, 235, .26);
  transition: transform .15s ease, box-shadow .15s ease, filter .15s ease;
  -webkit-tap-highlight-color: transparent;
}
.enter:hover { transform: translateY(-1px); box-shadow: 0 16px 32px rgba(37, 99, 235, .32); }
.enter:active { transform: translateY(0); filter: brightness(.97); }
.enter:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.enter.disabled { opacity: .5; cursor: not-allowed; box-shadow: none; }
.arrow { font-size: 19px; line-height: 1; transform: translateY(-1px); }
.unavailable {
  margin: 14px 0 0;
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, var(--warn) 45%, transparent);
  border-radius: 12px;
  color: var(--warn);
  font-size: 13px;
}
.next { margin: 20px 0 0; font-size: 12.5px; color: var(--muted); }
.next code {
  display: block;
  margin-top: 4px;
  font: 12.5px/1.55 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  overflow-wrap: anywhere;
  color: var(--ink);
}
.notice {
  display: flex; gap: 8px; align-items: flex-start;
  margin: 22px 0 0;
  padding-top: 18px;
  border-top: 1px solid var(--stroke);
  font-size: 12.5px;
  color: var(--muted);
}
.notice svg { flex: none; margin-top: 3px; }
@media (prefers-reduced-motion: reduce) {
  .enter { transition: none; }
}
</style>
</head>
<body>
<main class="card">
  <div class="brand">
    <span class="mark" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="2.2"></circle>
        <path d="M12 3.5v4.2M12 16.3v4.2M3.5 12h4.2M16.3 12h4.2"></path>
        <path d="M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"></path>
      </svg>
    </span>
    <span class="brand-name">DeepSeek Harness</span>
  </div>
  <span class="pill">${escapeHtml(copy.tag)}</span>
  <h1>${escapeHtml(copy.heading)}</h1>
  <p class="description">${escapeHtml(copy.description)}</p>
  ${action}
  <p class="next">${escapeHtml(copy.nextLabel)}<code>${escapeHtml(targetLabel)}</code></p>
  <p class="notice">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" rx="2.5"></rect>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
    </svg>
    <span>${escapeHtml(copy.notice)}</span>
  </p>
</main>
</body>
</html>
`;
}

// src/host/remote-portal.ts
var COPY2 = {
  zh: {
    htmlLang: "zh-CN",
    pageTitle: "DeepSeek Harness \xB7 \u516C\u7F51\u8BBF\u95EE",
    tag: "FRP \u8FDC\u7A0B\u8BBF\u95EE",
    heading: "\u8BF7\u8F93\u5165 DSH \u767B\u5F55\u4EE4\u724C",
    description: "\u8FD9\u662F\u516C\u7F51\u4E13\u7528\u5165\u53E3\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u767B\u5F55\u6216\u8DF3\u8F6C\u3002\u8BF7\u4ECE\u8FD0\u884C DSH \u7684\u7535\u8111\u4E0A\u590D\u5236\u542F\u52A8\u5730\u5740\u6216\u300C\u8BBE\u7F6E \u2192 Remote connection\u300D\u767B\u5F55\u94FE\u63A5\u4E2D\u7684\u4EE4\u724C\uFF0C\u7136\u540E\u5728\u8FD9\u91CC\u624B\u52A8\u63D0\u4EA4\u3002",
    label: "DSH \u767B\u5F55\u4EE4\u724C\u6216\u5B8C\u6574\u767B\u5F55\u94FE\u63A5",
    placeholder: "\u7C98\u8D34\u4EE4\u724C\u6216\u5B8C\u6574\u767B\u5F55\u94FE\u63A5",
    button: "\u9A8C\u8BC1\u4EE4\u724C\u5E76\u8FDB\u5165 DSH",
    after: "\u63D0\u4EA4\u540E\u7531\u7F51\u5173\u6821\u9A8C\u4EE4\u724C\u5E76\u8BBE\u7F6E\u6D4F\u89C8\u5668\u4F1A\u8BDD Cookie\uFF0C\u4EE4\u724C\u4E0D\u4F1A\u51FA\u73B0\u5728\u8DF3\u8F6C\u540E\u7684\u5730\u5740\u680F\u4E2D\u3002",
    notice: "\u4EE4\u724C\u7B49\u540C\u4E8E\u6240\u6709\u8005\u767B\u5F55\u51ED\u636E\u3002\u8BF7\u52FF\u5728\u516C\u5171\u8BBE\u5907\u4E0A\u4FDD\u5B58\u5B83\uFF1B\u5982\u679C\u4E0D\u614E\u6CC4\u9732\uFF0C\u8BF7\u91CD\u542F DSH \u4F7F\u65E7\u7684\u542F\u52A8\u4EE4\u724C\u5931\u6548\u3002",
    errors: {
      missing_token: "\u8BF7\u5148\u8F93\u5165 DSH \u767B\u5F55\u4EE4\u724C\uFF08\u4E5F\u53EF\u4EE5\u7C98\u8D34\u5B8C\u6574\u767B\u5F55\u94FE\u63A5\uFF09\u3002",
      invalid_token: "\u4EE4\u724C\u65E0\u6548\u6216\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u68C0\u67E5\u540E\u91CD\u8BD5\u3002",
      rate_limited: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002",
      exchange_failed: "\u6682\u65F6\u65E0\u6CD5\u4E0E DSH \u5B8C\u6210\u767B\u5F55\u6821\u9A8C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    }
  },
  en: {
    htmlLang: "en",
    pageTitle: "DeepSeek Harness \xB7 Public access",
    tag: "FRP remote access",
    heading: "Enter your DSH sign-in token",
    description: "This is the dedicated public entry. It never signs in or redirects automatically. On the computer running DSH, copy the token from the launch URL or from the login link under Settings \u2192 Remote connection, then submit it here.",
    label: "DSH sign-in token or full login link",
    placeholder: "Paste the token or a full login link",
    button: "Verify token and enter DSH",
    after: "The gateway verifies the token and sets a browser session cookie. The token is not placed in the address bar after redirect.",
    notice: "The token is equivalent to an owner sign-in credential. Do not save it on a shared device; if it leaks, restart DSH so old launch tokens stop working.",
    errors: {
      missing_token: "Enter a DSH sign-in token (or paste a full login link) first.",
      invalid_token: "The token is invalid or expired. Check it and try again.",
      rate_limited: "Too many attempts. Wait a little and try again.",
      exchange_failed: "Could not verify the token with DSH right now. Try again in a moment."
    }
  }
};
function escapeHtml2(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function renderRemotePortalPage(options) {
  const copy = COPY2[options.language];
  const error = options.error === null || options.error === void 0 ? null : copy.errors[options.error];
  const errorHtml = error === null ? "" : `<div class="error" role="alert">${escapeHtml2(error)}</div>`;
  return `<!doctype html>
<html lang="${copy.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml2(copy.pageTitle)}</title>
<style>
:root {
  color-scheme: light dark;
  --bg: #eef3fb;
  --glow-a: rgba(59, 130, 246, .22);
  --glow-b: rgba(45, 212, 191, .18);
  --card: rgba(255, 255, 255, .93);
  --stroke: rgba(15, 23, 42, .10);
  --ink: #0f172a;
  --muted: #526077;
  --accent: #2563eb;
  --accent-strong: #1d4ed8;
  --accent-ink: #ffffff;
  --pill: rgba(37, 99, 235, .10);
  --pill-ink: #1e40af;
  --field: #ffffff;
  --error-bg: rgba(220, 38, 38, .09);
  --error-stroke: rgba(220, 38, 38, .40);
  --error-ink: #b91c1c;
  --shadow: 0 28px 70px rgba(15, 23, 42, .16);
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #07111f;
    --glow-a: rgba(37, 99, 235, .26);
    --glow-b: rgba(13, 148, 136, .16);
    --card: rgba(15, 26, 44, .90);
    --stroke: rgba(148, 163, 184, .20);
    --ink: #eef4ff;
    --muted: #9fb0c8;
    --accent: #4f8ef7;
    --accent-strong: #6aa2ff;
    --accent-ink: #04101f;
    --pill: rgba(96, 165, 250, .14);
    --pill-ink: #bfdbfe;
    --field: #0b1729;
    --error-bg: rgba(248, 113, 113, .12);
    --error-stroke: rgba(248, 113, 113, .40);
    --error-ink: #fecaca;
    --shadow: 0 28px 70px rgba(0, 0, 0, .45);
  }
}
* { box-sizing: border-box; }
html, body { min-height: 100%; }
body {
  margin: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: max(clamp(18px, 5vw, 40px), env(safe-area-inset-top))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-right))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-bottom))
    max(clamp(18px, 5vw, 40px), env(safe-area-inset-left));
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  background:
    radial-gradient(60% 48% at 12% 6%, var(--glow-a), transparent 65%),
    radial-gradient(55% 45% at 92% 96%, var(--glow-b), transparent 70%),
    var(--bg);
}
.card {
  width: min(100%, 460px);
  padding: clamp(26px, 6vw, 38px);
  border: 1px solid var(--stroke);
  border-radius: 26px;
  background: var(--card);
  box-shadow: var(--shadow);
  backdrop-filter: blur(18px);
}
.brand { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; }
.mark {
  width: 38px; height: 38px; flex: none;
  display: grid; place-items: center;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(145deg, #3b82f6, #0f766e);
  box-shadow: 0 8px 20px rgba(37, 99, 235, .28);
}
.brand-name { font-size: 15px; font-weight: 650; letter-spacing: .01em; }
.pill {
  display: inline-block;
  margin-bottom: 12px;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--pill-ink);
  background: var(--pill);
}
h1 { margin: 0 0 14px; font-size: clamp(25px, 6.6vw, 31px); line-height: 1.25; letter-spacing: -.02em; font-weight: 720; }
.description { margin: 0 0 24px; font-size: 14.5px; color: var(--muted); }
.error {
  margin: 0 0 18px;
  padding: 11px 13px;
  border: 1px solid var(--error-stroke);
  border-radius: 12px;
  background: var(--error-bg);
  color: var(--error-ink);
  font-size: 13.5px;
  line-height: 1.55;
}
form { display: flex; flex-direction: column; gap: 10px; margin: 0; }
label { font-size: 13px; font-weight: 600; color: var(--ink); }
input {
  width: 100%;
  height: 48px;
  padding: 0 13px;
  border: 1px solid var(--stroke);
  border-radius: 12px;
  background: var(--field);
  color: var(--ink);
  font: inherit;
  font-size: 16px;
  outline: none;
  -webkit-appearance: none;
}
input::placeholder { color: var(--muted); opacity: .85; }
input:focus-visible { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 28%, transparent); }
button {
  width: 100%;
  min-height: 54px;
  margin-top: 6px;
  padding: 12px 20px;
  border: 0;
  border-radius: 15px;
  font: inherit;
  font-size: 16px;
  font-weight: 650;
  cursor: pointer;
  color: var(--accent-ink);
  background: linear-gradient(180deg, var(--accent), var(--accent-strong));
  box-shadow: 0 12px 28px rgba(37, 99, 235, .26);
  -webkit-tap-highlight-color: transparent;
}
button:hover { filter: brightness(1.05); }
button:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.after { margin: 16px 0 0; font-size: 12.5px; line-height: 1.6; color: var(--muted); }
.notice {
  display: flex; gap: 8px; align-items: flex-start;
  margin: 22px 0 0;
  padding-top: 18px;
  border-top: 1px solid var(--stroke);
  font-size: 12.5px;
  color: var(--muted);
}
.notice svg { flex: none; margin-top: 3px; }
</style>
</head>
<body>
<main class="card">
  <div class="brand">
    <span class="mark" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="2.2"></circle>
        <path d="M12 3.5v4.2M12 16.3v4.2M3.5 12h4.2M16.3 12h4.2"></path>
        <path d="M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"></path>
      </svg>
    </span>
    <span class="brand-name">DeepSeek Harness</span>
  </div>
  <span class="pill">${escapeHtml2(copy.tag)}</span>
  <h1>${escapeHtml2(copy.heading)}</h1>
  <p class="description">${escapeHtml2(copy.description)}</p>
  ${errorHtml}
  <form method="post" action="/remote/auth" autocomplete="off">
    <label for="dsh-remote-token">${escapeHtml2(copy.label)}</label>
    <input id="dsh-remote-token" name="token" type="password" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${escapeHtml2(copy.placeholder)}" autofocus>
    <button type="submit">${escapeHtml2(copy.button)}</button>
  </form>
  <p class="after">${escapeHtml2(copy.after)}</p>
  <p class="notice">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" rx="2.5"></rect>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
    </svg>
    <span>${escapeHtml2(copy.notice)}</span>
  </p>
</main>
</body>
</html>
`;
}

// src/host/index.ts
var name = "lan-service";
var inject = ["webServer", "connection", "connection.authentication", "credentials"];
var Config = Schema.object({
  enabled: Schema.boolean().default(false).volatile().description("Enable LAN access to this DSH Web service."),
  port: Schema.natural().min(1).max(65535).default(DEFAULT_PORT).volatile().description("TCP port of the local gateway."),
  address: Schema.string().default("").volatile().description("Preferred LAN IPv4 address; empty selects automatically."),
  remoteEnabled: Schema.boolean().default(false).volatile().description("Enable FRP remote access and start local frpc."),
  remoteServerAddr: Schema.string().default("").volatile().description("Hostname or IP of the frps server."),
  remoteServerPort: Schema.natural().min(1).max(65535).default(7e3).volatile().description("Control port of the frps server."),
  remotePublicUrl: Schema.string().default("").volatile().description("Public HTTPS URL served by Nginx/frps, without a path."),
  remoteFrpcPath: Schema.string().default("").volatile().description("Optional frpc executable path override.")
});
var PORTAL_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
};
function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
function apiError(status, code, message) {
  const body = { error: { code, message } };
  return jsonResponse(body, status);
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function tokenFromRecord(record) {
  if (!isRecord(record) || !isRecord(record.payload)) return null;
  const token = record.payload.token;
  return typeof token === "string" && token.trim() !== "" ? token.trim() : null;
}
function hostnameFromHostHeader(hostHeader) {
  try {
    return new URL(`http://${hostHeader}`).hostname.toLowerCase().replace(/^\[|\]$/gu, "");
  } catch {
    return null;
  }
}
async function apply(ctx, config) {
  const services = ctx;
  const dataDir = path.join(process.env.DSH_HOME?.trim() || path.join(os2.homedir(), ".dsh"), "lan-service");
  const defaultFrpcPath = path.join(dataDir, "frpc", process.platform === "win32" ? "frpc.exe" : "frpc");
  const audit = new RemoteAccessLog(path.join(dataDir, "access-log.jsonl"));
  const frpc = new FrpcManager(dataDir);
  let gateway;
  let activeGatewayKey;
  let activeLanAddress = null;
  let activeGatewayPort = null;
  let activeRemoteHost = null;
  let frpcKey = null;
  let lastError = null;
  let lastRemoteError = null;
  let currentToken = null;
  let disposed = false;
  let reconcileChain = Promise.resolve();
  function credentialService() {
    return ctx.get("credentials");
  }
  async function loadStoredToken() {
    const credentials = credentialService();
    if (credentials === void 0) return null;
    try {
      return tokenFromRecord(await credentials.readRecord(FRP_CREDENTIAL_KEY));
    } catch (error) {
      ctx.logger.warn("lan-service: could not read the FRP token credential", error);
      return null;
    }
  }
  async function storeToken(token) {
    const credentials = credentialService();
    if (credentials === void 0) throw new Error("The credentials service is unavailable in this profile.");
    if (token === null) await credentials.deleteRecord(FRP_CREDENTIAL_KEY);
    else await credentials.modifyRecord(FRP_CREDENTIAL_KEY, async () => ({ kind: "grant", payload: { token } }));
    currentToken = token;
  }
  function readLaunchToken() {
    try {
      const webApp = ctx.get("webApp");
      const base = webApp?.getAdvertisedUrl?.() ?? services.webServer.getOrigin();
      const entries = [];
      ctx.emit(services.webServer, "webserver/entry-url", base, entries);
      const root = new URL(base);
      const entry = entries.find((candidate) => {
        try {
          const url = new URL(candidate.url);
          return url.origin === root.origin && url.pathname === root.pathname && url.searchParams.getAll("token").length === 1 && Boolean(url.searchParams.get("token"));
        } catch {
          return false;
        }
      });
      return entry === void 0 ? null : new URL(entry.url).searchParams.get("token");
    } catch (error) {
      ctx.logger.warn("lan-service: could not read the DSH launch token from webserver/entry-url", error);
      return null;
    }
  }
  function editable() {
    const editor = ctx.get("configEditor");
    const entry = ctx.fiber.entry;
    if (editor === void 0 || entry === void 0 || !editor.entries().includes(entry)) return null;
    return { editor, entry };
  }
  function validPublicUrl(raw) {
    const trimmed = raw.trim();
    if (trimmed === "") return null;
    try {
      const url = new URL(trimmed);
      if (url.protocol !== "https:" || url.username !== "" || url.password !== "" || url.pathname !== "/" || url.search !== "" || url.hash !== "" || url.hostname === "") return null;
      return url;
    } catch {
      return null;
    }
  }
  function resolveRemote() {
    const serverAddr = config.remoteServerAddr.get().trim();
    const serverPort = Number(config.remoteServerPort.get());
    const rawUrl = config.remotePublicUrl.get().trim();
    if (serverAddr === "") return { ok: false, error: { code: "remote-config-incomplete", detail: "FRP server address is not configured." } };
    if (!Number.isInteger(serverPort) || serverPort < 1 || serverPort > 65535) {
      return { ok: false, error: { code: "remote-config-incomplete", detail: "FRP server port must be an integer from 1 through 65535." } };
    }
    const url = validPublicUrl(rawUrl);
    if (url === null) return { ok: false, error: { code: "remote-public-url-invalid", detail: "Public URL must be an https:// origin with no path or query." } };
    if (currentToken === null) return { ok: false, error: { code: "remote-token-missing" } };
    const frpcPath = config.remoteFrpcPath.get().trim() || defaultFrpcPath;
    return {
      ok: true,
      value: {
        serverAddr,
        serverPort,
        publicUrl: url.origin,
        publicHost: url.host.toLowerCase(),
        publicHostname: url.hostname.toLowerCase(),
        entryUrl: `${url.origin}${REMOTE_ENTRY_PATH}`,
        frpcPath
      }
    };
  }
  function viewerScopeForRequest(request) {
    const hostHeader = request.headers.get("host") ?? "";
    const hostname = hostnameFromHostHeader(hostHeader);
    if (hostname !== null && isLoopbackHostname(hostname)) return "local";
    if (activeLanAddress !== null && activeGatewayPort !== null && isLanHostAllowed(hostHeader, activeLanAddress, activeGatewayPort, false)) return "lan";
    const savedUrl = validPublicUrl(config.remotePublicUrl.get());
    if (savedUrl !== null && normalizePublicHost(hostHeader) === normalizePublicHost(savedUrl.host)) return "remote";
    if (activeRemoteHost !== null && normalizePublicHost(hostHeader) === normalizePublicHost(activeRemoteHost)) return "remote";
    return "remote";
  }
  function buildRemoteState() {
    const enabled = Boolean(config.remoteEnabled.get());
    const resolved = resolveRemote();
    const status = frpc.status();
    let error = null;
    let phase = "off";
    if (enabled) {
      error = status.connected ? null : lastRemoteError ?? status.error;
      if (status.connected) phase = "connected";
      else if (status.running) phase = "starting";
      else if (error !== null) phase = "error";
      else phase = "starting";
    }
    return {
      enabled,
      running: status.running,
      connected: status.connected && enabled,
      phase,
      writable: editable() !== null,
      serverAddr: config.remoteServerAddr.get().trim(),
      serverPort: Number(config.remoteServerPort.get()),
      publicUrl: config.remotePublicUrl.get().trim(),
      frpcPath: config.remoteFrpcPath.get().trim() || defaultFrpcPath,
      hasToken: currentToken !== null,
      entryUrl: resolved.ok ? resolved.value.entryUrl : null,
      error,
      lastLog: status.lastLog,
      pid: status.pid
    };
  }
  function buildState(viewer) {
    const enabled = Boolean(config.enabled.get());
    const port = Number(config.port.get());
    const addresses = listLanAddresses();
    const address = chooseLanAddress(addresses, config.address.get() ?? "");
    const listening = gateway?.listening === true;
    let entryUrl = null;
    let appUrl = null;
    if (listening && activeLanAddress !== null && activeGatewayPort !== null) {
      entryUrl = buildLanUrl(activeLanAddress, activeGatewayPort, ENTRY_PATH);
      appUrl = buildLanUrl(activeLanAddress, activeGatewayPort, "/");
    }
    return {
      enabled,
      running: entryUrl !== null,
      writable: editable() !== null,
      port,
      address,
      addresses,
      entryUrl,
      appUrl,
      error: lastError,
      viewer,
      logsViewable: viewer !== "remote",
      remote: buildRemoteState()
    };
  }
  async function stopGateway() {
    const current = gateway;
    gateway = void 0;
    activeGatewayKey = void 0;
    activeLanAddress = null;
    activeGatewayPort = null;
    activeRemoteHost = null;
    if (current === void 0) return;
    try {
      await current.close();
    } catch (error) {
      ctx.logger.warn("lan-service: could not close the gateway cleanly", error);
    }
  }
  async function stopFrpc() {
    frpcKey = null;
    try {
      await frpc.stop();
    } catch (error) {
      ctx.logger.warn("lan-service: could not stop frpc cleanly", error);
    }
  }
  async function applyDesired() {
    if (disposed) return;
    const addresses = listLanAddresses();
    const lanAddress = chooseLanAddress(addresses, config.address.get() ?? "");
    const port = Number(config.port.get());
    const lanEnabled = Boolean(config.enabled.get());
    const remoteEnabled = Boolean(config.remoteEnabled.get());
    let target = null;
    let upstreamProblem = null;
    try {
      target = new URL(services.webServer.getOrigin());
      if (target.protocol !== "http:") {
        upstreamProblem = {
          code: "unsupported-upstream-tls",
          detail: "The gateway currently requires DSH to listen over plain HTTP; HTTPS listener cookies cannot be sent over the HTTP leg."
        };
      }
    } catch (error) {
      upstreamProblem = { code: "internal", detail: errorMessage(error) };
    }
    if (target !== null && target.protocol !== "http:") target = null;
    let portProblem = null;
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      portProblem = { code: "invalid-config", detail: `port must be an integer from 1 through 65535 (got ${String(port)})` };
    }
    let lanProblem = null;
    if (lanEnabled) {
      lanProblem = upstreamProblem ?? portProblem ?? (lanAddress === null ? { code: "no-lan-address" } : null);
    }
    let remote = null;
    let remoteProblem = null;
    if (remoteEnabled) {
      remoteProblem = upstreamProblem ?? portProblem;
      if (remoteProblem === null) {
        const resolved = resolveRemote();
        if (resolved.ok) remote = resolved.value;
        else remoteProblem = resolved.error;
      }
    }
    const lanReady = lanEnabled && lanProblem === null && target !== null && lanAddress !== null;
    const remoteReady = remoteEnabled && remoteProblem === null && remote !== null && target !== null;
    lastError = lanEnabled ? lanProblem : null;
    lastRemoteError = remoteEnabled ? remoteProblem : null;
    if (!lanReady && !remoteReady) {
      await stopFrpc();
      await stopGateway();
      return;
    }
    const gatewayTarget = target;
    if (gatewayTarget === null) {
      await stopFrpc();
      await stopGateway();
      return;
    }
    const remoteAuthority = remoteReady && remote !== null ? remote : null;
    const bindHost = lanReady ? "0.0.0.0" : "127.0.0.1";
    const gatewayKey = JSON.stringify({
      port,
      bindHost,
      target: gatewayTarget.href,
      lan: lanReady ? lanAddress : null,
      remoteHost: remoteAuthority?.publicHost ?? null
    });
    if (!(gateway !== void 0 && activeGatewayKey === gatewayKey && gateway.listening)) {
      await stopFrpc();
      await stopGateway();
      const lanAuthority = lanReady && lanAddress !== null ? { address: lanAddress, port } : null;
      const candidate = new LanGateway(gatewayTarget, {
        isLanHostAllowed: (host) => lanAuthority !== null && isLanHostAllowed(host, lanAuthority.address, lanAuthority.port),
        remote: remoteAuthority === null ? void 0 : {
          host: remoteAuthority.publicHost,
          renderPage: (request, error) => {
            const language = languageFromAcceptLanguage(readHeader(request.headers, "accept-language"));
            return {
              statusCode: 200,
              body: renderRemotePortalPage({
                language,
                host: request.headers.host ?? remoteAuthority.publicHost,
                error: error ?? null
              }),
              headers: PORTAL_HEADERS
            };
          }
        },
        renderPortal: lanAuthority === null ? void 0 : (request) => {
          const language = languageFromAcceptLanguage(readHeader(request.headers, "accept-language"));
          const host = request.headers.host ?? `${lanAuthority.address}:${lanAuthority.port}`;
          return {
            statusCode: 200,
            body: renderPortalPage({ token: readLaunchToken(), language, host }),
            headers: PORTAL_HEADERS
          };
        },
        log: (message, error) => {
          ctx.logger.warn(`lan-service: ${message}`, error);
        },
        audit: (entry) => {
          audit.append(entry);
        }
      });
      try {
        await candidate.listen(port, bindHost);
        gateway = candidate;
        activeGatewayKey = gatewayKey;
        activeLanAddress = lanAuthority?.address ?? null;
        activeGatewayPort = candidate.port;
        activeRemoteHost = remoteAuthority?.publicHost ?? null;
        if (lanAuthority !== null) {
          ctx.logger.info(`lan-service: LAN gateway listening at http://${lanAuthority.address}:${candidate.port}${ENTRY_PATH}`);
        }
        if (remoteAuthority !== null) {
          ctx.logger.info(`lan-service: FRP local gateway listening on 127.0.0.1:${candidate.port} for ${remoteAuthority.entryUrl}`);
        }
      } catch (error) {
        await candidate.close().catch(() => void 0);
        const listenError = { code: "listen-failed", detail: errorMessage(error) };
        if (lanEnabled) lastError = listenError;
        if (remoteEnabled) lastRemoteError = listenError;
        ctx.logger.warn(`lan-service: could not listen on port ${port}`, error);
        await stopFrpc();
        return;
      }
    }
    if (!remoteReady || remote === null) {
      await stopFrpc();
      return;
    }
    const token = currentToken;
    if (token === null) {
      await stopFrpc();
      lastRemoteError = { code: "remote-token-missing" };
      return;
    }
    const localPort = activeGatewayPort ?? port;
    const nextFrpcKey = JSON.stringify({
      serverAddr: remote.serverAddr,
      serverPort: remote.serverPort,
      publicHostname: remote.publicHostname,
      localPort,
      frpcPath: remote.frpcPath,
      tokenHash: createHash("sha256").update(token).digest("hex")
    });
    if (frpcKey === nextFrpcKey) {
      const status2 = frpc.status();
      if (status2.connected) {
        lastRemoteError = null;
        return;
      }
      if (status2.running && status2.error === null) return;
    }
    await stopFrpc();
    frpcKey = nextFrpcKey;
    await frpc.start({
      binaryPath: remote.frpcPath,
      serverAddr: remote.serverAddr,
      serverPort: remote.serverPort,
      publicHostname: remote.publicHostname,
      localPort,
      token
    });
    const status = frpc.status();
    if (status.connected) lastRemoteError = null;
    else if (status.error !== null) lastRemoteError = status.error;
  }
  function reconcile() {
    const run = reconcileChain.then(async () => {
      try {
        await applyDesired();
      } catch (error) {
        lastError = { code: "internal", detail: errorMessage(error) };
        ctx.logger.warn("lan-service: reconciliation failed", error);
      }
    });
    reconcileChain = run;
    return run;
  }
  async function handleConfig(request) {
    let raw;
    try {
      raw = await request.json();
    } catch {
      return apiError(400, "invalid_request", "The request body must be JSON.");
    }
    if (!isRecord(raw)) return apiError(400, "invalid_request", "The request body must be a JSON object.");
    const patch = {};
    let tokenUpdate;
    if ("enabled" in raw) {
      if (typeof raw.enabled !== "boolean") return apiError(400, "invalid_request", "`enabled` must be a boolean.");
      patch.enabled = raw.enabled;
    }
    if ("address" in raw) {
      if (typeof raw.address !== "string") return apiError(400, "invalid_request", "`address` must be a string.");
      if (raw.address !== "" && !listLanAddresses().includes(raw.address)) {
        return apiError(400, "invalid_address", "`address` is not a current non-loopback IPv4 address of this machine.");
      }
      patch.address = raw.address;
    }
    if ("remoteEnabled" in raw) {
      if (typeof raw.remoteEnabled !== "boolean") return apiError(400, "invalid_request", "`remoteEnabled` must be a boolean.");
      patch.remoteEnabled = raw.remoteEnabled;
    }
    if ("remoteServerAddr" in raw) {
      if (typeof raw.remoteServerAddr !== "string") return apiError(400, "invalid_request", "`remoteServerAddr` must be a string.");
      patch.remoteServerAddr = raw.remoteServerAddr.trim();
    }
    if ("remoteServerPort" in raw) {
      if (typeof raw.remoteServerPort !== "number" || !Number.isInteger(raw.remoteServerPort) || raw.remoteServerPort < 1 || raw.remoteServerPort > 65535) {
        return apiError(400, "invalid_request", "`remoteServerPort` must be an integer from 1 through 65535.");
      }
      patch.remoteServerPort = raw.remoteServerPort;
    }
    if ("remotePublicUrl" in raw) {
      if (typeof raw.remotePublicUrl !== "string") return apiError(400, "invalid_request", "`remotePublicUrl` must be a string.");
      const trimmed = raw.remotePublicUrl.trim();
      if (trimmed !== "") {
        const url = validPublicUrl(trimmed);
        if (url === null) {
          return apiError(400, "invalid_public_url", "The public URL must be an https:// origin with no path or query.");
        }
        patch.remotePublicUrl = url.origin;
      } else {
        patch.remotePublicUrl = "";
      }
    }
    if ("remoteFrpcPath" in raw) {
      if (typeof raw.remoteFrpcPath !== "string") return apiError(400, "invalid_request", "`remoteFrpcPath` must be a string.");
      patch.remoteFrpcPath = raw.remoteFrpcPath.trim();
    }
    if ("remoteToken" in raw) {
      if (raw.remoteToken === null) tokenUpdate = null;
      else if (typeof raw.remoteToken === "string") {
        const trimmed = raw.remoteToken.trim();
        if (trimmed !== "") {
          if (trimmed.length > 4096) return apiError(400, "invalid_request", "`remoteToken` is too long.");
          tokenUpdate = trimmed;
        }
      } else return apiError(400, "invalid_request", "`remoteToken` must be a string or null.");
    }
    const hasConfigChange = Object.keys(patch).length > 0;
    if (!hasConfigChange && tokenUpdate === void 0) {
      return apiError(400, "invalid_request", "Provide at least one setting to update.");
    }
    let target = null;
    if (hasConfigChange) {
      target = editable();
      if (target === null) {
        return apiError(409, "not_writable", "The active profile is not editable, so this setting cannot be saved.");
      }
    }
    try {
      if (tokenUpdate !== void 0) await storeToken(tokenUpdate);
      if (target !== null && hasConfigChange) {
        await target.editor.edit(target.entry, (current) => ({ ...current, ...patch }));
      }
    } catch (error) {
      return apiError(500, "save_failed", errorMessage(error));
    }
    await reconcile();
    return jsonResponse(buildState(viewerScopeForRequest(request)));
  }
  ctx.on("webserver/authorize", (request, policy) => {
    if (gateway === void 0) return void 0;
    const hostHeader = readHeader(request.headers, "host");
    const kind = gateway.classifyAuthority(hostHeader);
    if (kind === null) return void 0;
    try {
      const pathAndQuery = `${request.url.pathname}${request.url.search}`;
      if (!isSafeGatewayRequest(
        request.headers,
        kind === "remote" ? "https" : "http",
        kind,
        request.method,
        pathAndQuery
      )) return { kind: "deny", status: 403 };
      if (policy === "anonymous") return { kind: "allow" };
      const facts = {
        headers: request.headers,
        method: request.method,
        url: request.url.href,
        signal: request.signal,
        socket: request.socket
      };
      const admission = services.connection.authentication.authenticate(facts);
      if ("rejection" in admission) return { kind: "deny", status: admission.rejection };
      return { kind: "allow", peer: admission.peer };
    } catch (error) {
      ctx.logger.warn("lan-service: authorization check failed", error);
      return { kind: "deny", status: 503 };
    }
  }, { prepend: true });
  ctx.effect(() => services.connection.fetch.register({
    path: API_STATE_PATH,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: (request) => jsonResponse(buildState(viewerScopeForRequest(request)))
  }), "lan-service: state route");
  ctx.effect(() => services.connection.fetch.register({
    path: API_CONFIG_PATH,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: handleConfig
  }), "lan-service: config route");
  ctx.effect(() => services.connection.fetch.register({
    path: API_LOGS_PATH,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: (request) => {
      if (viewerScopeForRequest(request) === "remote") {
        return apiError(403, "logs_remote_forbidden", "Login records can only be viewed on the local machine or over the LAN.");
      }
      const body = { viewable: true, entries: audit.list() };
      return jsonResponse(body);
    }
  }), "lan-service: logs route");
  ctx.effect(() => services.connection.fetch.register({
    path: API_LOGS_CLEAR_PATH,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: (request) => {
      if (viewerScopeForRequest(request) === "remote") {
        return apiError(403, "logs_remote_forbidden", "Login records can only be viewed on the local machine or over the LAN.");
      }
      audit.clear();
      const body = { viewable: true, entries: [] };
      return jsonResponse(body);
    }
  }), "lan-service: logs clear route");
  ctx.on("loader/volatile-update", () => {
    if (!disposed) void reconcile();
  });
  ctx.effect(() => {
    return async () => {
      disposed = true;
      await reconcileChain;
      await stopFrpc();
      await stopGateway();
    };
  }, "lan-service: lifecycle");
  try {
    currentToken = await loadStoredToken();
  } catch (error) {
    ctx.logger.warn("lan-service: could not load the FRP token credential", error);
  }
  await reconcile();
}
export {
  Config,
  apply,
  inject,
  name
};
