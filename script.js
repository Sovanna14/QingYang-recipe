const SUPABASE_URL = "https://pvbidclneeiheqskcpjy.supabase.co";
const SUPABASE_KEY = "sb_publishable_N_LymFPQXkqg7VxOqDtwwg_T8YY0WcH";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function setupMenu() {
    const menuIcon = document.getElementById("menuIcon");
    const navList = document.getElementById("navList");
    if (!menuIcon || !navList) return;

    menuIcon.addEventListener("click", () => {
        navList.classList.toggle("show");
    });
}

function setupSubmitForm() {
    const form = document.getElementById("recipeForm");
    if (!form) return;

    const message = document.getElementById("message");
    const submitBtn = document.getElementById("submitBtn");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const title = document.getElementById("title").value.trim();
        const category = document.getElementById("category").value;
        const description = document.getElementById("description").value.trim() || "yum yum";
        const imageUrl = document.getElementById("imageUrl").value.trim();

        submitBtn.disabled = true;
        submitBtn.textContent = "កំពុងរក្សាទុក... (Saving...)";
        message.style.color = "rgb(42, 14, 52)";
        message.textContent = "";

        const { error } = await db.from("recipes").insert([
            {
                title,
                category,
                description,
                image_url: imageUrl || null,
            }
        ]);

        submitBtn.disabled = false;
        submitBtn.textContent = "រក្សាទុកមុខម្ហូប (Save Recipe)";

        if (error) {
            message.style.color = "crimson";
            message.textContent = "មានបញ្ហា៖ " + error.message;
            return;
        }

        form.reset();
        document.getElementById("description").value = "yum yum";

        message.style.color = "green";
        message.textContent = "រក្សាទុកបានដោយជោគជ័យ! (Saved!) ";

        const link = document.createElement("a");
        link.href = `categories/${category}.html`;
        link.textContent = "ចុចទីនេះដើម្បីមើល →";
        link.style.color = "rgb(42, 14, 52)";
        message.appendChild(link);
    });
}
const DEFAULT_IMAGES = {
    soup: "../img.src/សម្ល​ ការី.jpg",
    fried: "../img.src/fried.jpg",
    dessert: "../img.src/dessert.jpg"
};

function isSafeUrl(url) {
    return url && (url.startsWith("https://") || url.startsWith("http://"));
}

async function loadCategoryRecipes() {
    const section = document.querySelector(".recipe-section[data-category]");
    if (!section) return;

    const category = section.dataset.category;
    const { data, error } = await db
        .from("recipes")
        .select("*")
        .eq("category", category)
        .order("created_at", { ascending: false });

    if (error) {
        console.log("Error loading recipes:", error.message);
        return;
    }

    const backHomeBtn = section.querySelector(".button-back-home");

    data.forEach((recipe) => {
        const card = document.createElement("div");
        card.className = "recipe-card";

        const img = document.createElement("img");
        img.src = isSafeUrl(recipe.image_url) ? recipe.image_url : DEFAULT_IMAGES[category];
        img.alt = recipe.title;

        const title = document.createElement("h2");
        title.textContent = recipe.title;

        const desc = document.createElement("p");
        desc.textContent = recipe.description || "yum yum";

        const viewBtn = document.createElement("a");
        viewBtn.href = "#";
        viewBtn.textContent = "View Recipes";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "លុបចោល (Delete)";

        deleteBtn.addEventListener("click", async () => {
            const ok = confirm(`តើអ្នកប្រាកដជាចង់លុប "${recipe.title}" មែនទេ?\n(Are you sure you want to delete this recipe?)`);
            if (!ok) return;

            const { error: deleteError } = await db
                .from("recipes")
                .delete()
                .eq("id", recipe.id);

            if (deleteError) {
                alert("មិនអាចលុបបានទេ៖ " + deleteError.message);
                return;
            }

            card.remove();
        });

        card.append(img, title, desc, viewBtn, deleteBtn);

        if (backHomeBtn) {
            section.insertBefore(card, backHomeBtn);
        } else {
            section.appendChild(card);
        }
    });
}
document.addEventListener("DOMContentLoaded", () => {
    setupMenu();
    setupSubmitForm();
    loadCategoryRecipes();
});