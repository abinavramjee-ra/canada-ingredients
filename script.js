
const ingredientGrid = document.getElementById("ingredientGrid");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortSelect = document.getElementById("sortSelect");
const resultsCount = document.getElementById("resultsCount");
const noResults = document.getElementById("noResults");

// Modal elements
const ingredientModal = document.getElementById("ingredientModal");
const closeModal = document.getElementById("closeModal");
const modalName = document.getElementById("modalName");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalUses = document.getElementById("modalUses");
const modalCommonFoods = document.getElementById("modalCommonFoods");
const modalSafetyInformation = document.getElementById("modalSafetyInformation");
const modalSource = document.getElementById("modalSource");
const modalRegulation = document.getElementById("modalRegulation");
const modalVerification = document.getElementById("modalVerification");
const officialReference = document.getElementById("officialReference");

// Comparison elements
const ingredientOne = document.getElementById("ingredientOne");
const ingredientTwo = document.getElementById("ingredientTwo");
const comparisonResults = document.getElementById("comparisonResults");

let ingredients = [];
let selectedCategory = "All";

const healthCanadaUrl =
    "https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted.html";

// Load ingredient information
async function loadIngredients() {
    try {
        const response = await fetch("ingredients.json");

        if (!response.ok) {
            throw new Error("Unable to load ingredients.json");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Ingredient data must be an array.");
        }

        ingredients = data;

        displayIngredients();
        populateComparisonDropdowns();

    } catch (error) {
        console.error("Error loading ingredients:", error);

        resultsCount.textContent = "Unable to load ingredient information.";
        noResults.hidden = false;
        noResults.textContent =
            "Check that ingredients.json is valid and that you are using Live Server.";
    }
}

// Display ingredient cards
function displayIngredients() {
    const searchText = searchInput.value.trim().toLowerCase();

    let filteredIngredients = ingredients.filter((ingredient) => {
        const matchesCategory =
            selectedCategory === "All" ||
            ingredient.category === selectedCategory;

        const searchableText = [
            ingredient.name,
            ingredient.category,
            ingredient.description,
            ingredient.uses,
            ingredient.source,
            ingredient.commonFoods,
            ingredient.safetyInformation
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        return matchesCategory && matchesSearch;
    });

    // Sort ingredients
    if (sortSelect.value === "az") {
        filteredIngredients.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    } else if (sortSelect.value === "za") {
        filteredIngredients.sort((a, b) =>
            b.name.localeCompare(a.name)
        );
    }

    // Update result count
    resultsCount.textContent =
        `Showing ${filteredIngredients.length} of ${ingredients.length} ingredients`;

    // Remove previous cards
    ingredientGrid.replaceChildren();

    if (filteredIngredients.length === 0) {
        noResults.hidden = false;
        return;
    }

    noResults.hidden = true;

    filteredIngredients.forEach((ingredient) => {
        const card = document.createElement("article");
        card.className = "ingredient-card";

        const category = document.createElement("span");
        category.className = "ingredient-category";
        category.textContent = ingredient.category;

        const heading = document.createElement("h3");
        heading.textContent = ingredient.name;

        const description = document.createElement("p");
        description.textContent = ingredient.description;

        const detailsButton = document.createElement("button");
        detailsButton.className = "details-btn";
        detailsButton.type = "button";
        detailsButton.textContent = "View Details";

        detailsButton.addEventListener("click", () => {
            showIngredientDetails(ingredient);
        });

        card.append(category, heading, description, detailsButton);
        ingredientGrid.appendChild(card);
    });
}

// Display ingredient details
function showIngredientDetails(ingredient) {
    modalName.textContent = ingredient.name;
    modalCategory.textContent = ingredient.category;
    modalDescription.textContent = ingredient.description;
    modalUses.textContent = ingredient.uses;
    modalCommonFoods.textContent =
        ingredient.commonFoods || "Information not available.";
    modalSafetyInformation.textContent =
        ingredient.safetyInformation || "Information not available.";
    modalSource.textContent = ingredient.source;

    modalRegulation.textContent =
        ingredient.regulation ||
        "Canadian permitted use has not yet been individually verified.";

    modalVerification.textContent =
        ingredient.verificationStatus ||
        "Research required – not yet verified.";

    const referenceUrl = ingredient.referenceUrl || healthCanadaUrl;

    // Only allow secure web links
    try {
        const parsedUrl = new URL(referenceUrl);

        if (parsedUrl.protocol === "https:") {
            officialReference.href = parsedUrl.href;
        } else {
            officialReference.href = healthCanadaUrl;
        }
    } catch {
        officialReference.href = healthCanadaUrl;
    }

    ingredientModal.hidden = false;
    closeModal.focus();
}

// Close ingredient modal
function hideModal() {
    ingredientModal.hidden = true;
}

// Close button
closeModal.addEventListener("click", hideModal);

// Close modal when clicking outside
ingredientModal.addEventListener("click", (event) => {
    if (event.target === ingredientModal) {
        hideModal();
    }
});

// Close modal using Escape
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !ingredientModal.hidden) {
        hideModal();
    }
});

// Search functionality
searchInput.addEventListener("input", displayIngredients);

// Category filter functionality
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        displayIngredients();
    });
});

// Sorting functionality
sortSelect.addEventListener("change", displayIngredients);

// Clear search and reset filters
clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    selectedCategory = "All";
    sortSelect.value = "default";

    filterButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );
    });

    displayIngredients();
});

// Populate comparison dropdowns
function populateComparisonDropdowns() {
    ingredientOne.replaceChildren();
    ingredientTwo.replaceChildren();

    [ingredientOne, ingredientTwo].forEach((select) => {
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select an ingredient";
        select.appendChild(placeholder);
    });

    ingredients.forEach((ingredient) => {
        [ingredientOne, ingredientTwo].forEach((select) => {
            const option = document.createElement("option");
            option.value = String(ingredient.id);
            option.textContent = ingredient.name;
            select.appendChild(option);
        });
    });
}

// Compare two ingredients
function compareIngredients() {
    const firstId = ingredientOne.value;
    const secondId = ingredientTwo.value;

    comparisonResults.replaceChildren();

    if (!firstId || !secondId) {
        const message = document.createElement("p");
        message.textContent = "Select two ingredients to compare them.";
        comparisonResults.appendChild(message);
        return;
    }

    if (firstId === secondId) {
        const message = document.createElement("p");
        message.textContent = "Please select two different ingredients.";
        comparisonResults.appendChild(message);
        return;
    }

    const first = ingredients.find(
        (ingredient) => String(ingredient.id) === firstId
    );

    const second = ingredients.find(
        (ingredient) => String(ingredient.id) === secondId
    );

    if (!first || !second) {
        const message = document.createElement("p");
        message.textContent = "Unable to find the selected ingredients.";
        comparisonResults.appendChild(message);
        return;
    }

    const comparisonFields = [
        ["Category", "category"],
        ["Description", "description"],
        ["Uses", "uses"],
        ["Common Foods", "commonFoods"],
        ["Safety Information", "safetyInformation"],
        ["Source", "source"],
        ["Canadian Regulation", "regulation"],
        ["Verification Status", "verificationStatus"]
    ];

    const table = document.createElement("table");
    table.className = "comparison-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    ["Information", first.name, second.name].forEach((headingText) => {
        const th = document.createElement("th");
        th.textContent = headingText;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);

    const tbody = document.createElement("tbody");

    comparisonFields.forEach(([label, field]) => {
        const row = document.createElement("tr");

        const labelCell = document.createElement("td");
        labelCell.textContent = label;

        const firstCell = document.createElement("td");
        firstCell.textContent = first[field] || "Information not available.";

        const secondCell = document.createElement("td");
        secondCell.textContent = second[field] || "Information not available.";

        row.append(labelCell, firstCell, secondCell);
        tbody.appendChild(row);
    });

    table.append(thead, tbody);
    comparisonResults.appendChild(table);
}

// Update comparison when selections change
ingredientOne.addEventListener("change", compareIngredients);
ingredientTwo.addEventListener("change", compareIngredients);

// Start the website
loadIngredients();
