// 진도 저장소 공유 인스턴스 — curriculum(레슨)이 이 localStorage 키를 쓴다.
import { ProgressStore } from "./progress.js";

const PROGRESS_KEY = "cpplab.progress";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY));
  } catch {
    return null;
  }
}

export const progress = new ProgressStore(loadData());

export function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress.toJSON()));
  } catch {
    // 저장 실패(용량 등)는 치명적이지 않으므로 무시
  }
}
