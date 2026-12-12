const ENDPOINT = "https://api.oq-134b.site/validate-inputs";

// defining fractions because who has time to figure out what 0.33 cups is
const BAKING_FRACTIONS = [
    { value: 0.125, label: "1/8" },
    { value: 0.25, label: "1/4" },
    { value: 0.333, label: "1/3" },
    { value: 0.375, label: "3/8" },
    { value: 0.5, label: "1/2" },
    { value: 0.625, label: "5/8" },
    { value: 0.667, label: "2/3" },
    { value: 0.75, label: "3/4" },
    { value: 0.875, label: "7/8" }
];

let recipes = [];
let activeResult = null;
let lastPayload= null;


const form = document.getElementById("scaler-form");
const recipeSelect = document.getElementById("recipe-input");
const servingsInput = document.getElementById("servings-input");
const unitSelect = document.getElementById("unit-input");
const resultUnitSelect = document.getElementById("result-unit-select");
const statusEl = document.getElementById("scaler-status");
const retryBtn = document.getElementById("retry-btn");
const formView = document.getElementById("form-view");
const resultView = document.getElementById("result-view");
const resultTitle = document.getElementById("result-title");
const resultMeta = document.getElementById("result-meta");
const ingredientList = document.getElementById("scaled-ingredients");
const backBtn = document.getElementById("back-to-form");

function normalizeUnit(unit) {
    return unit === "grams" ? "grams" : "cups";
}

function formatBakingAmount(amount, tolerance = 0.03) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) return "";

    const whole = Math.floor(amount);
    const remainder = amount - whole;

    if (remainder < tolerance) {
        return String(whole || 0);
    }
    if (remainder > 1 - tolerance) {
        return String(whole + 1);
    }

    const match = BAKING_FRACTIONS.find(
        (frac) => Math.abs(remainder - frac.value) <= tolerance
    );

    if (match) {
        return whole > 0 ? `${whole} ${match.label}` : match.label;
    }

    return String(Number(amount.toFixed(2)));
}

function formatIngredientLine(item, scale, unitSystem) {
    const noteSuffix = item.note ? ` (${item.note})` : "";

    if (item.amount === null) {
        return `${item.item}${noteSuffix}`;
    }

    if (unitSystem === "grams" && typeof item.grams === "number") {
        const scaledGrams = Math.max(1, Math.round(item.grams * scale));
        return `${scaledGrams} g ${item.item}${noteSuffix}`;
    }

    const scaledAmt = formatBakingAmount(item.amount * scale);
    return `${scaledAmt} ${item.unit} ${item.item}${noteSuffix}`;
}

function setView(viewName){
    const showResult = viewName === "result";
    formView.hidden = showResult;
    resultView.hidden = !showResult;
}

function renderScaledRecipe(recipeId, servings, unitSystem = "cups") {
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe || !Number.isFinite(servings) || servings <= 0) return false;

    const normalizedUnit = normalizeUnit(unitSystem);
    const scale = servings / recipe.baseServings;

    activeResult = { recipeId, servings, unit: normalizedUnit };
    unitSelect.value = normalizedUnit;
    resultUnitSelect.value = normalizedUnit;

    resultTitle.textContent = `${recipe.name} (${servings} cookies)`;
    resultMeta.textContent = `Base batch: ${recipe.baseServings} cookies · Scale: ${Number(scale.toFixed(2))}x · Unit mode: ${
        normalizedUnit === "grams" ? "Grams (Metric)" : "Cups & Spoons (Fractions)"
    }`;

    ingredientList.innerHTML = "";
    for (const item of recipe.ingredients) {
        const li = document.createElement("li");
        li.textContent = formatIngredientLine(item, scale, normalizedUnit);
        ingredientList.appendChild(li);
    }

    setView("result");
    return true;
}

function updateUrlState({ recipe, servings, unit }, mode = "push") {
    const url = new URL(window.location.href);
    if (recipe && servings > 0) {
        url.searchParams.set("recipe", recipe);
        url.searchParams.set("servings", String(servings));
        url.searchParams.set("unit", normalizeUnit(unit));
    } else {
        url.searchParams.delete("recipe");
        url.searchParams.delete("servings");
        url.searchParams.delete("unit");
    }

    const state = recipe && servings > 0 ? { recipe, servings, unit: normalizeUnit(unit) } : {};
    if (mode === "replace") {
        window.history.replaceState(state, "", url);
    } else {
        window.history.pushState(state, "", url);
    }
}

async function submitScaling(recipe, servings, unitSystem, shouldPush = true) {
    const normalizedUnit = normalizeUnit(unitSystem);

    if (!recipe || !Number.isFinite(servings) || servings <= 0) {
        statusEl.textContent = "Choose a recipe and enter a serving count (at least 1 cookie)";
        retryBtn.hidden = true;
        return;
    }

    lastPayload = { recipe, servings, unit: normalizedUnit };
    statusEl.textContent = "Validating and scaling ingredients...";
    retryBtn.hidden = true;

    try {
        const res = await fetch(ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ inputs: { recipe, servings, unit: normalizedUnit } })
        });

        const payload = await res.json();
            if (!res.ok) {
            throw new Error(payload.error || `Request failed (${res.status})`);
        }

        const validRecipe = payload.inputs?.recipe;
        const validServings = Number(payload.inputs?.servings);
        const validUnit = normalizeUnit(payload.inputs?.unit || normalizedUnit);
        if (!renderScaledRecipe(validRecipe, validServings, validUnit)) {
            throw new Error("Recipe or serving count could not be scaled.");
        }

        statusEl.textContent = "";
        if (shouldPush) {
            updateUrlState({ recipe: validRecipe, servings: validServings, unit: validUnit }, "push");
        }
    } catch (err) {
        statusEl.textContent = err.message || "Could not scale recipe right now :(";
        retryBtn.hidden = false;
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitScaling(recipeSelect.value, Number(servingsInput.value), unitSelect.value, true);
});

resultUnitSelect.addEventListener("change", () => {
    if (!activeResult) return;
    const nextUnit = normalizeUnit(resultUnitSelect.value);
    renderScaledRecipe(activeResult.recipeId, activeResult.servings, nextUnit);
    updateUrlState(
        { recipe: activeResult.recipeId, servings: activeResult.servings, unit: nextUnit },
        "replace"
    );
});

retryBtn.addEventListener("click", () => {
    if (lastPayload) {
        submitScaling(lastPayload.recipe, lastPayload.servings, lastPayload.unit, false);
    }
});

backBtn.addEventListener("click", () => {
    activeResult = null;
    setView("form");
    statusEl.textContent = "";
    updateUrlState({}, "push");
});

function syncFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const recipe = params.get("recipe");
    const servings = Number(params.get("servings"));
    const unit = normalizeUnit(params.get("unit"));

    unitSelect.value = unit;
    resultUnitSelect.value = unit;

    if (recipe && servings > 0 && renderScaledRecipe(recipe, servings, unit)) {
        recipeSelect.value = recipe;
        servingsInput.value = String(servings);
    } else {
        activeResult = null;
        setView("form");
    }
}

window.addEventListener("popstate", syncFromUrl);

document.addEventListener("DOMContentLoaded", async () => {
    const res = await fetch("/data/holiday-cookies.json");
    recipes = await res.json();
    recipeSelect.innerHTML = recipes
        .map((r) => `<option value="${r.id}">${r.name}</option>`)
        .join("");
    syncFromUrl();
});