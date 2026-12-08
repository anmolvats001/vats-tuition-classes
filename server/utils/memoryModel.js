import crypto from "crypto";
import { isMemoryMode } from "../config/db.js";

const store = {};

function getCollection(name) {
  if (!store[name]) {
    store[name] = [];
  }
  return store[name];
}

function generateHexId() {
  return crypto.randomBytes(12).toString("hex");
}

function matchCondition(actual, expected) {
  if (expected && typeof expected === "object" && !Array.isArray(expected) && !(expected instanceof Date)) {
    if ("$in" in expected && Array.isArray(expected.$in)) {
      return expected.$in.includes(actual);
    }
    if ("$elemMatch" in expected && Array.isArray(actual)) {
      return actual.some((item) => matchesQuery(item, expected.$elemMatch));
    }
  }
  if (Array.isArray(actual)) {
    return actual.includes(expected);
  }
  return String(actual) === String(expected);
}

function matchesQuery(doc, query = {}) {
  for (const [key, expected] of Object.entries(query)) {
    if (key.includes(".")) {
      const [head, ...rest] = key.split(".");
      const tailKey = rest.join(".");
      const target = doc[head];
      if (Array.isArray(target)) {
        const hit = target.some((item) => matchesQuery(item, { [tailKey]: expected }));
        if (!hit) return false;
      } else if (target && typeof target === "object") {
        if (!matchesQuery(target, { [tailKey]: expected })) return false;
      } else {
        return false;
      }
    } else if (expected && typeof expected === "object" && "$elemMatch" in expected) {
      const arr = doc[key];
      if (!Array.isArray(arr) || !arr.some((item) => matchesQuery(item, expected.$elemMatch))) {
        return false;
      }
    } else if (!matchCondition(doc[key], expected)) {
      return false;
    }
  }
  return true;
}

function enhanceSubArray(arr) {
  if (!Array.isArray(arr)) return [];
  const wrapped = arr.map((item) => ({
    ...item,
    _id: item._id || generateHexId()
  }));

  Object.defineProperty(wrapped, "id", {
    enumerable: false,
    configurable: true,
    value(subId) {
      return wrapped.find((entry) => String(entry._id) === String(subId)) || null;
    }
  });

  const originalPush = Array.prototype.push;
  Object.defineProperty(wrapped, "push", {
    enumerable: false,
    configurable: true,
    value(...items) {
      const prepared = items.map((entry) => ({
        paidDate: new Date(),
        rejectionReason: "",
        receiptNumber: "",
        note: "",
        utrNumber: "",
        ...entry,
        _id: entry._id || generateHexId()
      }));
      return originalPush.apply(wrapped, prepared);
    }
  });

  return wrapped;
}

function wrapMemoryDocument(collectionName, rawDoc, applyDefaults) {
  const base = applyDefaults ? applyDefaults(rawDoc) : { ...rawDoc };
  if (!base._id) base._id = generateHexId();
  if (Array.isArray(base.paymentHistory)) {
    base.paymentHistory = enhanceSubArray(base.paymentHistory);
  }

  Object.defineProperty(base, "save", {
    enumerable: false,
    configurable: true,
    value: async () => {
      const col = getCollection(collectionName);
      if (Array.isArray(base.paymentHistory)) {
        base.paymentHistory = enhanceSubArray(base.paymentHistory);
      }
      const idx = col.findIndex((item) => String(item._id) === String(base._id));
      const snapshot = structuredClone({
        ...base,
        paymentHistory: Array.isArray(base.paymentHistory) ? [...base.paymentHistory] : undefined
      });
      if (idx === -1) {
        col.push(snapshot);
      } else {
        col[idx] = snapshot;
      }
      return base;
    }
  });

  Object.defineProperty(base, "toObject", {
    enumerable: false,
    configurable: true,
    value: () => ({
      ...base,
      paymentHistory: Array.isArray(base.paymentHistory)
        ? base.paymentHistory.map((item) => ({ ...item }))
        : undefined
    })
  });

  return base;
}

function sortDocs(docs, sortSpec) {
  if (!sortSpec) return docs;
  const entries = Object.entries(sortSpec);
  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = a[field];
      const bv = b[field];
      const na = av instanceof Date ? av.getTime() : typeof av === "boolean" ? (av ? 1 : 0) : av;
      const nb = bv instanceof Date ? bv.getTime() : typeof bv === "boolean" ? (bv ? 1 : 0) : bv;
      if (na < nb) return dir === -1 ? 1 : -1;
      if (na > nb) return dir === -1 ? -1 : 1;
    }
    return 0;
  });
}

export function createModelFacade(MongooseModel, collectionName, applyDefaults) {
  function ModelFacade(data = {}) {
    if (!isMemoryMode()) {
      return new MongooseModel(data);
    }
    return wrapMemoryDocument(collectionName, data, applyDefaults);
  }

  ModelFacade.find = function (query = {}) {
    if (!isMemoryMode()) {
      return MongooseModel.find(query);
    }
    let sortSpec = null;
    const execute = async () => {
      const col = getCollection(collectionName);
      const matched = col
        .filter((doc) => matchesQuery(doc, query))
        .map((doc) => wrapMemoryDocument(collectionName, doc, applyDefaults));
      return sortDocs(matched, sortSpec);
    };
    const queryChain = {
      sort(spec) {
        sortSpec = spec;
        return queryChain;
      },
      then(resolve, reject) {
        return execute().then(resolve, reject);
      }
    };
    return queryChain;
  };

  ModelFacade.findOne = async function (query = {}) {
    if (!isMemoryMode()) {
      return MongooseModel.findOne(query);
    }
    const col = getCollection(collectionName);
    const hit = col.find((doc) => matchesQuery(doc, query));
    return hit ? wrapMemoryDocument(collectionName, hit, applyDefaults) : null;
  };

  ModelFacade.findById = async function (id) {
    if (!isMemoryMode()) {
      return MongooseModel.findById(id);
    }
    const col = getCollection(collectionName);
    const hit = col.find((doc) => String(doc._id) === String(id));
    return hit ? wrapMemoryDocument(collectionName, hit, applyDefaults) : null;
  };

  ModelFacade.findByIdAndDelete = async function (id) {
    if (!isMemoryMode()) {
      return MongooseModel.findByIdAndDelete(id);
    }
    const col = getCollection(collectionName);
    const idx = col.findIndex((doc) => String(doc._id) === String(id));
    if (idx === -1) return null;
    const [removed] = col.splice(idx, 1);
    return wrapMemoryDocument(collectionName, removed, applyDefaults);
  };

  ModelFacade.findByIdAndUpdate = async function (id, update = {}, options = {}) {
    if (!isMemoryMode()) {
      return MongooseModel.findByIdAndUpdate(id, update, options);
    }
    const col = getCollection(collectionName);
    let idx = col.findIndex((doc) => String(doc._id) === String(id));
    if (idx === -1) {
      if (!options.upsert) return null;
      col.push({ _id: id, seq: 0 });
      idx = col.length - 1;
    }
    const target = { ...col[idx] };
    if (update.$inc) {
      for (const [field, amount] of Object.entries(update.$inc)) {
        target[field] = Number(target[field] || 0) + Number(amount);
      }
    }
    col[idx] = target;
    return target;
  };

  ModelFacade.create = async function (data) {
    if (!isMemoryMode()) {
      return MongooseModel.create(data);
    }
    const doc = wrapMemoryDocument(collectionName, data, applyDefaults);
    await doc.save();
    return doc;
  };

  ModelFacade.insertMany = async function (docs) {
    if (!isMemoryMode()) {
      return MongooseModel.insertMany(docs);
    }
    const created = [];
    for (const item of docs) {
      const doc = wrapMemoryDocument(collectionName, item, applyDefaults);
      await doc.save();
      created.push(doc);
    }
    return created;
  };

  ModelFacade.countDocuments = async function (query = {}) {
    if (!isMemoryMode()) {
      return MongooseModel.countDocuments(query);
    }
    const col = getCollection(collectionName);
    return col.filter((doc) => matchesQuery(doc, query)).length;
  };

  return ModelFacade;
}
