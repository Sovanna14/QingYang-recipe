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

async function setupAuth() {
    const loginSection = document.getElementById("loginSection");
    const recipeSection = document.getElementById("recipeSection");
    if (!loginSection || !recipeSection) return;

    const loginForm = document.getElementById("loginForm");
    const loginBtn = document.getElementById("loginBtn");
    const loginMessage = document.getElementById("loginMessage");
    const logoutBtn = document.getElementById("logoutBtn");

    function showCorrectView(session) {
        if (session) {
            loginSection.style.display = "none";
            recipeSection.style.display = "block";
        } else {
            loginSection.style.display = "block";
            recipeSection.style.display = "none";
        }
    }

    const { data: { session } } = await db.auth.getSession();
    showCorrectView(session);

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        loginBtn.disabled = true;
        loginBtn.textContent = "កំពុងចូល... (Signing in...)";
        loginMessage.textContent = "";

        const { data, error } = await db.auth.signInWithPassword({ email, password });

        loginBtn.disabled = false;
        loginBtn.textContent = "ចូលប្រើ (Sign In)";

        if (error) {
            loginMessage.style.color = "crimson";
            loginMessage.textContent = "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ! (Wrong email or password!)";
            return;
        }

        loginForm.reset();
        showCorrectView(data.session);
    });

    logoutBtn.addEventListener("click", async () => {
        await db.auth.signOut();
        showCorrectView(null);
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
                image_url: imageUrl || null
            }
        ]);

        submitBtn.disabled = false;
        submitBtn.textContent = "រក្សាទុក (Save)";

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
        link.textContent = "ចុចទីនេះដើម្បីមើល";
        link.style.color = "rgb(42, 14, 52)";
        message.appendChild(link);
    });
}

const DEFAULT_IMAGES = {
    soup: "../img.src/សម្ល​ ការី.jpg",
    fried: "../img.src/fried.jpg",
    dessert: "../img.src/dessert.jpg",
    snack: "../img.src/នំញ្ចុក សម្លរប្រហើរ.jpg"
};

function isSafeUrl(url) {
    return url && (url.startsWith("https://") || url.startsWith("http://"));
}

async function loadCategoryRecipes() {
    const section = document.querySelector(".recipe-section[data-category]");
    if (!section) return;

    const { data: { session } } = await db.auth.getSession();
    const isOwner = Boolean(session);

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

        card.append(img, title, desc, viewBtn);

        // Only show Delete button to you and your boyfriend when logged in
        if (isOwner) {
            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "លុបចោល (Delete)";

            deleteBtn.addEventListener("click", async () => {
                const ok = confirm(`តើអ្នកប្រាកដថាចង់លុបវា "${recipe.title}" មែនទេ?\n(Are you sure you that want to delete this recipe?)`);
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

            card.appendChild(deleteBtn);
        }

        if (backHomeBtn) {
            section.insertBefore(card, backHomeBtn);
        } else {
            section.appendChild(card);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupMenu();
    setupAuth();
    setupSubmitForm();
    loadCategoryRecipes();
});