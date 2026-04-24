const DEFAULT_INGREDIENTS = [
  { name: "Popcorn Seeds", stockKg: 10000, smallG: 34, mediumG: 52, largeG: 74 },
  { name: "Oil", stockKg: 550, smallG: 4, mediumG: 6, largeG: 8 },
  { name: "Salt", stockKg: 120, smallG: 0.6, mediumG: 0.9, largeG: 1.2 },
  { name: "Sugar", stockKg: 300, smallG: 2, mediumG: 3, largeG: 4 },
  { name: "Cheese Powder", stockKg: 180, smallG: 1.8, mediumG: 2.7, largeG: 3.8 },
];

const DEFAULT_PLAN = { small: 0, medium: 0, large: 0 };

let state = {
  ingredients: cloneIngredients(DEFAULT_INGREDIENTS),
  plan: { ...DEFAULT_PLAN },
};

const dom = {
  ingredientsBody: document.querySelector("#ingredientsTable tbody"),
  resultsBody: document.querySelector("#resultsTable tbody"),
  summaryCards: document.querySelector("#summaryCards"),
  uploadMessage: document.querySelector("#uploadMessage"),
  excelFile: document.querySelector("#excelFile"),
  smallBoxes: document.querySelector("#smallBoxes"),
  mediumBoxes: document.querySelector("#mediumBoxes"),
  largeBoxes: document.querySelector("#largeBoxes"),
  addIngredientBtn: document.querySelector("#addIngredientBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  calculateBtn: document.querySelector("#calculateBtn"),
  downloadTemplateBtn: document.querySelector("#downloadTemplateBtn"),
};

function cloneIngredients(ingredients) {
  return ingredients.map((item) => ({ ...item }));
}

function normalizeKey(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function toNumber(value, fallback = 0) {
  const parsed = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

function formatKg(value) {
  return `${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} kg`;
}

function setUploadMessage(message, type = "") {
  dom.uploadMessage.textContent = message;
  dom.uploadMessage.className = "status";
  if (type) {
    dom.uploadMessage.classList.add(type);
  }
}

function renderIngredientsTable() {
  dom.ingredientsBody.innerHTML = "";

  state.ingredients.forEach((ingredient, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td><input data-index="${index}" data-field="name" type="text" value="${escapeHtml(
      ingredient.name,
    )}" /></td>
      <td><input data-index="${index}" data-field="stockKg" type="number" min="0" step="0.001" value="${ingredient.stockKg}" /></td>
      <td><input data-index="${index}" data-field="smallG" type="number" min="0" step="0.001" value="${ingredient.smallG}" /></td>
      <td><input data-index="${index}" data-field="mediumG" type="number" min="0" step="0.001" value="${ingredient.mediumG}" /></td>
      <td><input data-index="${index}" data-field="largeG" type="number" min="0" step="0.001" value="${ingredient.largeG}" /></td>
      <td><button data-remove="${index}" class="remove-btn" type="button">Remove</button></td>
    `;

    dom.ingredientsBody.appendChild(row);
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readInputsIntoState() {
  state.plan.small = Math.max(0, Math.floor(toNumber(dom.smallBoxes.value, 0)));
  state.plan.medium = Math.max(0, Math.floor(toNumber(dom.mediumBoxes.value, 0)));
  state.plan.large = Math.max(0, Math.floor(toNumber(dom.largeBoxes.value, 0)));

  const ingredientRows = [];
  dom.ingredientsBody.querySelectorAll("tr").forEach((row) => {
    const name = row.querySelector('input[data-field="name"]').value.trim();
    const stockKg = toNumber(row.querySelector('input[data-field="stockKg"]').value, 0);
    const smallG = toNumber(row.querySelector('input[data-field="smallG"]').value, 0);
    const mediumG = toNumber(row.querySelector('input[data-field="mediumG"]').value, 0);
    const largeG = toNumber(row.querySelector('input[data-field="largeG"]').value, 0);

    if (!name) {
      return;
    }

    ingredientRows.push({ name, stockKg, smallG, mediumG, largeG });
  });

  state.ingredients = ingredientRows;
}

function calculate() {
  readInputsIntoState();

  const results = state.ingredients.map((ingredient) => {
    const neededGrams =
      state.plan.small * ingredient.smallG +
      state.plan.medium * ingredient.mediumG +
      state.plan.large * ingredient.largeG;

    const neededKg = neededGrams / 1000;
    const remainingKg = ingredient.stockKg - neededKg;

    return {
      ingredient: ingredient.name,
      stockKg: round3(ingredient.stockKg),
      neededKg: round3(neededKg),
      remainingKg: round3(remainingKg),
      shortage: remainingKg < 0,
    };
  });

  renderResults(results);
  renderSummary(results);
}

function renderSummary(results) {
  const totalStock = results.reduce((acc, row) => acc + row.stockKg, 0);
  const totalNeeded = results.reduce((acc, row) => acc + row.neededKg, 0);
  const totalRemaining = results.reduce((acc, row) => acc + row.remainingKg, 0);
  const shortages = results.filter((row) => row.shortage).length;

  dom.summaryCards.innerHTML = `
    <article class="summary-card">
      <div class="label">Total Stock</div>
      <div class="value">${formatKg(totalStock)}</div>
    </article>
    <article class="summary-card">
      <div class="label">Total Needed</div>
      <div class="value">${formatKg(totalNeeded)}</div>
    </article>
    <article class="summary-card">
      <div class="label">Total Remaining</div>
      <div class="value">${formatKg(totalRemaining)}</div>
    </article>
    <article class="summary-card">
      <div class="label">Shortage Items</div>
      <div class="value">${shortages}</div>
    </article>
  `;
}

function renderResults(results) {
  dom.resultsBody.innerHTML = "";

  results.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(row.ingredient)}</td>
      <td>${formatKg(row.stockKg)}</td>
      <td>${formatKg(row.neededKg)}</td>
      <td>${formatKg(row.remainingKg)}</td>
      <td>
        <span class="badge ${row.shortage ? "shortage" : "ok"}">
          ${row.shortage ? "Shortage" : "Enough"}
        </span>
      </td>
    `;
    dom.resultsBody.appendChild(tr);
  });
}

function parseWorkbook(workbook) {
  const ingredientMap = new Map();
  let parsedPlan = {};

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });
    if (!rows.length) {
      return;
    }

    const ingredientRows = rows
      .map((row) => normalizeIngredientRow(row))
      .filter((item) => item && item.name);

    ingredientRows.forEach((row) => {
      const key = normalizeKey(row.name);
      if (!key) {
        return;
      }

      if (!ingredientMap.has(key)) {
        ingredientMap.set(key, row);
      }
    });

    const detectedPlan = detectPlan(rows);
    parsedPlan = { ...parsedPlan, ...detectedPlan };
  });

  return { ingredients: Array.from(ingredientMap.values()), plan: parsedPlan };
}

function normalizeIngredientRow(row) {
  const keyMap = {};
  Object.entries(row).forEach(([key, value]) => {
    keyMap[normalizeKey(key)] = value;
  });

  const name = pickValue(keyMap, ["ingredient", "material", "rawmaterial", "item", "name"]);
  if (!name) {
    return null;
  }

  const stockKg = pickNumber(keyMap, ["stockkg", "quantitykg", "qtykg", "openingstockkg", "stock", "kg"]);
  const smallG = pickNumber(keyMap, ["smallg", "smallgram", "smallgrams", "sg", "small"]);
  const mediumG = pickNumber(keyMap, ["mediumg", "mediumgram", "mediumgrams", "mg", "medium", "regularg"]);
  const largeG = pickNumber(keyMap, ["largeg", "largegram", "largegrams", "lg", "large"]);

  const hasData = [stockKg, smallG, mediumG, largeG].some((value) => Number.isFinite(value));
  if (!hasData) {
    return null;
  }

  return {
    name: String(name).trim(),
    stockKg: Number.isFinite(stockKg) ? stockKg : 0,
    smallG: Number.isFinite(smallG) ? smallG : 0,
    mediumG: Number.isFinite(mediumG) ? mediumG : 0,
    largeG: Number.isFinite(largeG) ? largeG : 0,
  };
}

function detectPlan(rows) {
  const plan = {};

  rows.forEach((row) => {
    const normalizedEntries = Object.entries(row).map(([key, value]) => [normalizeKey(key), value]);
    const asObj = Object.fromEntries(normalizedEntries);

    const sb = pickNumber(asObj, ["smallboxes", "smallbox", "sboxes", "smallqty"]);
    const mb = pickNumber(asObj, ["mediumboxes", "mediumbox", "mboxes", "mediumqty", "regularboxes"]);
    const lb = pickNumber(asObj, ["largeboxes", "largebox", "lboxes", "largeqty"]);

    if (Number.isFinite(sb)) {
      plan.small = sb;
    }
    if (Number.isFinite(mb)) {
      plan.medium = mb;
    }
    if (Number.isFinite(lb)) {
      plan.large = lb;
    }

    const size = pickValue(asObj, ["size", "boxsize"]);
    const boxes = pickNumber(asObj, ["boxes", "quantity", "qty", "count", "numberofboxes"]);
    if (size && Number.isFinite(boxes)) {
      const s = normalizeKey(size);
      if (s.includes("small") || s === "s") {
        plan.small = boxes;
      } else if (s.includes("medium") || s.includes("regular") || s === "m") {
        plan.medium = boxes;
      } else if (s.includes("large") || s === "l") {
        plan.large = boxes;
      }
    }
  });

  return plan;
}

function pickValue(row, keys) {
  for (const key of keys) {
    const value = row[key];
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      return value;
    }
  }
  return null;
}

function pickNumber(row, keys) {
  const value = pickValue(row, keys);
  if (value === null) {
    return NaN;
  }
  const number = toNumber(value, NaN);
  return Number.isFinite(number) ? number : NaN;
}

function applyParsedData(parsed) {
  const updates = [];

  if (parsed.ingredients.length) {
    state.ingredients = cloneIngredients(parsed.ingredients);
    updates.push(`${parsed.ingredients.length} ingredients`);
  }

  if (Number.isFinite(parsed.plan.small)) {
    state.plan.small = Math.max(0, Math.floor(parsed.plan.small));
  }
  if (Number.isFinite(parsed.plan.medium)) {
    state.plan.medium = Math.max(0, Math.floor(parsed.plan.medium));
  }
  if (Number.isFinite(parsed.plan.large)) {
    state.plan.large = Math.max(0, Math.floor(parsed.plan.large));
  }

  dom.smallBoxes.value = state.plan.small;
  dom.mediumBoxes.value = state.plan.medium;
  dom.largeBoxes.value = state.plan.large;

  const hasPlanData =
    Number.isFinite(parsed.plan.small) ||
    Number.isFinite(parsed.plan.medium) ||
    Number.isFinite(parsed.plan.large);
  if (hasPlanData) {
    updates.push("production plan");
  }

  renderIngredientsTable();
  calculate();

  if (updates.length) {
    setUploadMessage(`Loaded ${updates.join(", ")} from Excel.`, "ok");
  } else {
    setUploadMessage(
      "No valid ingredient columns found. Use the template format to load data.",
      "warn",
    );
  }
}

function downloadTemplate() {
  const ingredientsSheet = XLSX.utils.aoa_to_sheet([
    ["Ingredient", "Stock_kg", "Small_g", "Medium_g", "Large_g"],
    ["Popcorn Seeds", 10000, 34, 52, 74],
    ["Oil", 550, 4, 6, 8],
    ["Salt", 120, 0.6, 0.9, 1.2],
    ["Sugar", 300, 2, 3, 4],
    ["Cheese Powder", 180, 1.8, 2.7, 3.8],
  ]);

  const planSheet = XLSX.utils.aoa_to_sheet([
    ["Small_boxes", "Medium_boxes", "Large_boxes"],
    [0, 0, 0],
  ]);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, ingredientsSheet, "Ingredients");
  XLSX.utils.book_append_sheet(workbook, planSheet, "Plan");
  XLSX.writeFile(workbook, "grand_cinemas_template.xlsx");
}

function attachEvents() {
  dom.addIngredientBtn.addEventListener("click", () => {
    state.ingredients.push({ name: "New Ingredient", stockKg: 0, smallG: 0, mediumG: 0, largeG: 0 });
    renderIngredientsTable();
    calculate();
  });

  dom.resetBtn.addEventListener("click", () => {
    state.ingredients = cloneIngredients(DEFAULT_INGREDIENTS);
    state.plan = { ...DEFAULT_PLAN };
    dom.smallBoxes.value = 0;
    dom.mediumBoxes.value = 0;
    dom.largeBoxes.value = 0;
    renderIngredientsTable();
    calculate();
    setUploadMessage("Reset to default values.", "ok");
  });

  dom.calculateBtn.addEventListener("click", calculate);

  [dom.smallBoxes, dom.mediumBoxes, dom.largeBoxes].forEach((input) => {
    input.addEventListener("input", calculate);
  });

  dom.ingredientsBody.addEventListener("click", (event) => {
    const removeIndex = event.target.getAttribute("data-remove");
    if (removeIndex !== null) {
      state.ingredients.splice(Number(removeIndex), 1);
      renderIngredientsTable();
      calculate();
    }
  });

  dom.ingredientsBody.addEventListener("input", () => {
    calculate();
  });

  dom.excelFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const parsed = parseWorkbook(workbook);
      applyParsedData(parsed);
    } catch (error) {
      setUploadMessage(`Failed to read file: ${error.message}`, "error");
    }
  });

  dom.downloadTemplateBtn.addEventListener("click", downloadTemplate);
}

function init() {
  dom.smallBoxes.value = state.plan.small;
  dom.mediumBoxes.value = state.plan.medium;
  dom.largeBoxes.value = state.plan.large;
  renderIngredientsTable();
  attachEvents();
  calculate();
  setUploadMessage("Load an Excel file or start with default values.");
}

init();
