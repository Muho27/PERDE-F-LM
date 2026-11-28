
const grid = document.getElementById("videoGrid");
const categoriesElement = document.getElementById("categories");
const searchInput = document.getElementById("searchInput");

const modal = document.getElementById("playerModal");
const player = document.getElementById("videoPlayer");

let videos = [];
let selectedCategory = "Tümü";

async function loadLibrary() {

    const response = await fetch("/api/library");

    const data = await response.json();

    videos = data.videos;

    document.getElementById("totalCount").textContent =
        data.total;

    document.getElementById("categoryCount").textContent =
        data.categories.length;

    renderCategories(data.categories);

    renderVideos();
}


function renderCategories(categories) {

    categoriesElement.innerHTML = "";

    const allCategories = ["Tümü", ...categories];

    allCategories.forEach(category => {

        const button = document.createElement("button");

        button.textContent = category;

        button.className =
            category === selectedCategory ? "active" : "";

        button.onclick = () => {

            selectedCategory = category;

            renderCategories(categories);
            renderVideos();

        };

        categoriesElement.appendChild(button);

    });
}


function renderVideos() {

    grid.innerHTML = "";

    const query = searchInput.value
        .trim()
        .toLocaleLowerCase("tr");

    const filtered = videos.filter(video => {

        const matchesCategory =
            selectedCategory === "Tümü" ||
            video.category === selectedCategory;

        const matchesSearch =
            video.title.toLocaleLowerCase("tr").includes(query) ||
            video.category.toLocaleLowerCase("tr").includes(query);

        return matchesCategory && matchesSearch;

    });

    document.getElementById("resultCount").textContent =
        `${filtered.length} Film bulundu.`;

    document.getElementById("emptyMessage").hidden =
        filtered.length !== 0;

    filtered.forEach(video => {

        const card = document.createElement("article");

        card.className = "video-card";

        const cover = document.createElement("div");
        cover.className = "cover";

        const symbol = document.createElement("span");
        symbol.textContent = video.title.substring(0, 2);

        cover.appendChild(symbol);

        const title = document.createElement("h3");
        title.textContent = video.title;

        const category = document.createElement("p");
        category.textContent = video.category;

        card.append(cover, title, category);

        card.onclick = () => openPlayer(video);

        grid.appendChild(card);

    });

}


function openPlayer(video) {

    document.getElementById("playerTitle").textContent =
        video.title;

    player.src = video.url;

    modal.hidden = false;

    player.play().catch(() => {});

}


function closePlayer() {

    player.pause();

    player.removeAttribute("src");
    player.load();

    modal.hidden = true;

}


document.getElementById("refreshButton")
    .addEventListener("click", loadLibrary);

document.getElementById("closePlayer")
    .addEventListener("click", closePlayer);

searchInput.addEventListener("input", renderVideos);

modal.addEventListener("click", event => {
    if (event.target === modal) closePlayer();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modal.hidden) {
        closePlayer();
    }
});

loadLibrary();
