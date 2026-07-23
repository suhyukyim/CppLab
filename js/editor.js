const editorEl = document.getElementById("editor");
const lineNumbersEl = document.getElementById("line-numbers");

function updateLineNumbers() {
  const count = editorEl.value.split("\n").length;
  lineNumbersEl.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
}

export function initEditor({ onRun }) {
  editorEl.addEventListener("input", updateLineNumbers);
  editorEl.addEventListener("scroll", () => {
    lineNumbersEl.scrollTop = editorEl.scrollTop;
  });
  editorEl.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      editorEl.setRangeText("    ", editorEl.selectionStart, editorEl.selectionEnd, "end");
      updateLineNumbers();
    } else if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      onRun();
    }
  });
  document.getElementById("btn-reset-editor").addEventListener("click", () => {
    editorEl.value = "";
    updateLineNumbers();
    editorEl.focus();
  });
  updateLineNumbers();
}

export function getCode() {
  return editorEl.value;
}

export function setCode(code) {
  editorEl.value = code;
  updateLineNumbers();
}
