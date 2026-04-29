const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const storageKey = "weekly-daily-log-v1";

const starterItems = [
  { id: "chores-dishes", type: "chores", name: "Wash dishes" },
  { id: "chores-laundry", type: "chores", name: "Laundry" },
  { id: "chores-cleaning", type: "chores", name: "Room cleaning" },
  { id: "chores-groceries", type: "chores", name: "Groceries" },
  { id: "work-email", type: "work", name: "Email review" },
  { id: "work-focus", type: "work", name: "Focus work block" },
  { id: "work-planning", type: "work", name: "Plan tomorrow" },
  { id: "work-notes", type: "work", name: "Update work notes" },
];

const labels = {
  chores: "Chores",
  work: "Work",
};

let state = loadState();

const logBody = document.querySelector("#logBody");
const form = document.querySelector("#addItemForm");
const itemName = document.querySelector("#itemName");
const itemType = document.querySelector("#itemType");
const clearWeek = document.querySelector("#clearWeek");
const weekRange = document.querySelector("#weekRange");

function loadState() {
  const saved = localStorage.getItem(storageKey);

  if (!saved) {
    return {
      items: starterItems,
      checks: {},
    };
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : starterItems,
      checks: parsed.checks && typeof parsed.checks === "object" ? parsed.checks : {},
    };
  } catch {
    return {
      items: starterItems,
      checks: {},
    };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function formatWeekRange() {
  const today = new Date();
  const day = today.getDay() || 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - day + 1);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const options = { month: "short", day: "numeric" };
  weekRange.textContent = `${monday.toLocaleDateString(undefined, options)} - ${sunday.toLocaleDateString(
    undefined,
    options,
  )}`;
}

function render() {
  logBody.replaceChildren();

  ["chores", "work"].forEach((type) => {
    const groupRow = document.createElement("tr");
    groupRow.className = "group-row";
    groupRow.innerHTML = `<th scope="rowgroup" colspan="8">${labels[type]}</th>`;
    logBody.appendChild(groupRow);

    state.items
      .filter((item) => item.type === type)
      .forEach((item) => {
        const row = document.createElement("tr");
        const heading = document.createElement("th");
        heading.scope = "row";
        heading.className = "task-col";

        const taskName = document.createElement("span");
        taskName.className = "task-name";
        taskName.textContent = item.name;

        const remove = document.createElement("button");
        remove.className = "remove-row";
        remove.type = "button";
        remove.textContent = "x";
        remove.setAttribute("aria-label", `Remove ${item.name}`);
        remove.addEventListener("click", () => removeItem(item.id));

        taskName.appendChild(remove);
        heading.appendChild(taskName);
        row.appendChild(heading);

        days.forEach((day) => {
          const cell = document.createElement("td");
          cell.className = "check-cell";

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.checked = Boolean(state.checks[item.id]?.[day]);
          checkbox.setAttribute("aria-label", `${item.name} on ${day}`);
          checkbox.addEventListener("change", () => {
            state.checks[item.id] = {
              ...state.checks[item.id],
              [day]: checkbox.checked,
            };
            saveState();
          });

          cell.appendChild(checkbox);
          row.appendChild(cell);
        });

        logBody.appendChild(row);
      });
  });
}

function removeItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  delete state.checks[id];
  saveState();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = itemName.value.trim();
  if (!name) return;

  state.items.push({
    id: `${itemType.value}-${Date.now()}`,
    type: itemType.value,
    name,
  });

  itemName.value = "";
  saveState();
  render();
});

clearWeek.addEventListener("click", () => {
  state.checks = {};
  saveState();
  render();
});

formatWeekRange();
render();
