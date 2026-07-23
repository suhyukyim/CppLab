export class ProgressStore {
  constructor(data) {
    const d = data && typeof data === "object" ? data : {};
    this.completed = new Set(
      Array.isArray(d.completedLessons)
        ? d.completedLessons.filter((id) => typeof id === "string")
        : []
    );
    this.lastLesson = typeof d.lastLesson === "string" ? d.lastLesson : null;
  }

  isCompleted(id) {
    return this.completed.has(id);
  }

  complete(id) {
    this.completed.add(id);
  }

  countCompleted(ids) {
    return ids.filter((id) => this.completed.has(id)).length;
  }

  removeMany(ids) {
    for (const id of ids) this.completed.delete(id);
  }

  setLastLesson(id) {
    this.lastLesson = id;
  }

  toJSON() {
    return {
      version: 1,
      completedLessons: [...this.completed],
      lastLesson: this.lastLesson,
    };
  }
}
