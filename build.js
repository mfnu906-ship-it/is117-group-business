(() => {
  "use strict";
  const KEY = "campusLoopChecklist";
  const form = document.querySelector("#essentials-form");
  const summary = document.querySelector("#checklist-summary");
  const status = document.querySelector("#save-status");
  const reset = document.querySelector("#reset-checklist");
  const size = document.querySelector("#laptop-size");
  if (!form || !summary || !status || !reset || !size) return;
  const inputs = [...form.querySelectorAll('input[name="item"]')];
  const allowedSizes = ["", "13-inch", "14-inch", "15-inch", "16-inch", "Not sure"];

  function render(items, laptopSize) {
    summary.replaceChildren();
    const rows = [...items, ...(laptopSize ? [`Laptop size: ${laptopSize}`] : [])];
    if (!rows.length) rows.push("No items selected yet.");
    rows.forEach((value) => {
      const li = document.createElement("li");
      li.textContent = value;
      summary.append(li);
    });
  }
  function selectedItems() {
    return inputs.filter((input) => input.checked).map((input) => input.value);
  }
  function restore() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return render([], "");
      const saved = JSON.parse(raw);
      const items = Array.isArray(saved.items)
        ? saved.items.filter((item) => inputs.some((input) => input.value === item)) : [];
      const laptopSize = allowedSizes.includes(saved.laptopSize) ? saved.laptopSize : "";
      inputs.forEach((input) => { input.checked = items.includes(input.value); });
      size.value = laptopSize;
      render(items, laptopSize);
      status.textContent = "Saved demo checklist restored from this browser.";
    } catch {
      status.textContent = "Saved checklist could not be read. Reset it and try again.";
      render([], "");
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = { items: selectedItems(), laptopSize: size.value };
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      render(data.items, data.laptopSize);
      status.textContent = "Demo checklist saved in this browser.";
    } catch {
      status.textContent = "Your browser could not save the checklist.";
    }
  });
  reset.addEventListener("click", () => {
    try {
      localStorage.removeItem(KEY);
      inputs.forEach((input) => { input.checked = false; });
      size.value = "";
      render([], "");
      status.textContent = "Checklist reset. Saved selections were removed from this browser.";
    } catch {
      status.textContent = "The browser could not clear saved data.";
    }
  });
  restore();
})();