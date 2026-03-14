"use strict";
// localStorage.removeItem("todo");
// ======================
// LOAD + SAFE MIGRATION
// ======================
const savedTodo = JSON.parse(localStorage.getItem("todo")) || [];

// convert old string todos → object todos
const todo = savedTodo.map((item) => {
  if (typeof item === "string") {
    return { text: item, completed: false };
  }
  return item;
});

// ======================
// DOM ELEMENTS
// ======================
const itemInput = document.querySelector("#itemInput");
const addBtn = document.querySelector("#addBtn");
const removeLastBtn = document.querySelector("#removeLastBtn");
const list = document.querySelector("#list");

const modal = document.querySelector("#modal");
const modalMessage = document.querySelector("#modal-message");
const modalOk = document.querySelector("#modal-ok");
const modalCancel = document.querySelector("#modal-cancel");
const modalClose = document.querySelector("#modal-close");
const modalInput = document.querySelector("#modal-input");

function showModal({ message, defaultValue = "", input = false }) {
  return new Promise((resolve) => {
    modalMessage.textContent = message;
    modalInput.value = defaultValue;
    modalInput.classList.toggle("hidden", !input);

    modal.classList.add("show"); // show modal with animation

    function cleanup() {
      modal.classList.remove("show"); // hide modal
      modalOk.removeEventListener("click", okHandler);
      modalCancel.removeEventListener("click", cancelHandler);
      modalClose.removeEventListener("click", cancelHandler);
    }

    function okHandler() {
      cleanup();
      resolve(input ? modalInput.value.trim() : true);
    }

    function cancelHandler() {
      cleanup();
      resolve(false);
    }

    // modalOk.onclick = okHandler;
    // modalCancel.onclick = cancelHandler;
    // modalClose.onclick = cancelHandler;
    modalOk.addEventListener("click", okHandler);
    modalCancel.addEventListener("click", cancelHandler);
    modalClose.addEventListener("click", cancelHandler);
  });
}

// ======================
// RENDER FUNCTION (single source of truth)
// ======================
function render() {
  list.innerHTML = "";

  // ✅ CHANGE 1: Sort alphabetically
  const sortedTodos = [...todo].sort((a, b) =>
    String(a.text).toLowerCase().localeCompare(String(b.text).toLowerCase()),
  );

  if (sortedTodos.length === 0) {
    list.innerHTML = "<p>No tasks yet</p>";
    return;
  }

  sortedTodos.forEach((item, index) => {
    const li = document.createElement("li");

    // ✅ checkbox
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = item.completed;

    check.addEventListener("change", () => {
      item.completed = check.checked;
      localStorage.setItem("todo", JSON.stringify(todo));
      render();
    });

    // ✅ text
    const span = document.createElement("span");
    span.textContent = " " + item.text + " ";

    if (item.completed) {
      li.classList.add("done");
    }

    // ✅ edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";

    if (item.completed) {
      editBtn.disabled = true;
      editBtn.style.opacity = "0.5";
      editBtn.style.cursor = "not-allowed";
    }

    editBtn.addEventListener("click", async () => {
      if (item.completed) return;
      const confirmEdit = await showModal({
        message: "Edit this task?",
        defaultValue: item.text,
        input: true,
      });
      if (!confirmEdit) return;
      if (confirmEdit === "") return;
      item.text = confirmEdit;
      localStorage.setItem("todo", JSON.stringify(todo));
      render();
    });

    // ✅ delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑";
    delBtn.addEventListener("click", () => {
      todo.splice(index, 1);
      localStorage.setItem("todo", JSON.stringify(todo));
      render();
    });

    li.append(check, span, editBtn, delBtn);
    list.append(li);
  });
}

// ======================
// ADD ITEM
// ======================
addBtn.addEventListener("click", () => {
  const text = itemInput.value.trim();

  if (!text) {
    alert("Please enter a task");
    return;
  }

  todo.push({ text, completed: false });
  localStorage.setItem("todo", JSON.stringify(todo));
  itemInput.value = "";
  render();
});

// ======================
// REMOVE LAST
// ======================

removeLastBtn.addEventListener("click", async () => {
  if (todo.length === 0) return;
  const confirmDelete = await showModal({
    message: "Delete ALL tasks",
  });
  if (!confirmDelete) return;
  todo.length = 0;
  localStorage.setItem("todo", JSON.stringify(todo));
  render();
});

itemInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addBtn.click();
});

render();
