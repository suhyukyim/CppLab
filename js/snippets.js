// 스니펫 저장 로직 — DOM/localStorage 무관 (Node 테스트 대상).
export const MAX_SNIPPETS = 100;
export const MAX_CODE_BYTES = 20 * 1024;

const isValidItem = (it) =>
  it && typeof it === "object" &&
  typeof it.id === "string" && typeof it.name === "string" && typeof it.code === "string";

export class SnippetStore {
  constructor(data, { now = () => Date.now(), genId = () => crypto.randomUUID() } = {}) {
    const d = data && typeof data === "object" ? data : {};
    this._items = Array.isArray(d.items) ? d.items.filter(isValidItem) : [];
    this._now = now;
    this._genId = genId;
  }

  get items() {
    return this._items;
  }

  get(id) {
    return this._items.find((it) => it.id === id) ?? null;
  }

  add(name, code) {
    if (typeof name !== "string" || name.trim() === "") {
      return { ok: false, reason: "empty-name" };
    }
    if (this._items.length >= MAX_SNIPPETS) {
      return { ok: false, reason: "limit-count" };
    }
    if (new TextEncoder().encode(code).length > MAX_CODE_BYTES) {
      return { ok: false, reason: "limit-size" };
    }
    const t = this._now();
    const item = { id: this._genId(), name: name.trim(), code, createdAt: t, updatedAt: t };
    this._items.push(item);
    return { ok: true, item };
  }

  rename(id, name) {
    const item = this.get(id);
    if (!item || typeof name !== "string" || name.trim() === "") return false;
    item.name = name.trim();
    item.updatedAt = this._now();
    return true;
  }

  remove(id) {
    const idx = this._items.findIndex((it) => it.id === id);
    if (idx === -1) return false;
    this._items.splice(idx, 1);
    return true;
  }

  toJSON() {
    return { version: 1, items: this._items };
  }
}
