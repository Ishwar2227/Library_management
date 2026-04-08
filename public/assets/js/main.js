const branches = ["CS", "Mechanical", "Electrical", "Civil", "Electronics", "MBA", "BBA", "BCA"];

const fillBranchOptions = (select) => {
  if (!select) return;
  branches.forEach((branch) => {
    const option = document.createElement("option");
    option.value = branch;
    option.textContent = branch;
    select.appendChild(option);
  });
};

const setupNav = async () => {
  const nav = document.getElementById("nav-auth");
  const navAdmin = document.getElementById("nav-admin");
  const navSeller = document.getElementById("nav-seller");
  const user = API.getUser();

  if (!nav) return;

  if (!user) {
    nav.innerHTML = `
      <a href="/login">Login</a>
      <a class="active" href="/register">Register</a>
    `;
    if (navAdmin) navAdmin.classList.add("hidden");
    if (navSeller) navSeller.classList.add("hidden");
    return;
  }

  nav.innerHTML = `
    <button id="logout-button">Logout</button>
  `;

  if (navSeller) {
    navSeller.classList.toggle("hidden", !(user.role === "seller" || user.role === "admin"));
  }

  if (navAdmin) {
    navAdmin.classList.toggle("hidden", user.role !== "admin");
  }

  const logoutButton = document.getElementById("logout-button");
  logoutButton?.addEventListener("click", () => {
    API.clearSession();
    window.location.href = "/";
  });

  try {
    const profile = await API.request("/auth/me");
    localStorage.setItem("marketplaceUser", JSON.stringify(profile.user));
  } catch (error) {
    API.clearSession();
  }
};

const createBookCard = (book) => {
  const card = document.createElement("article");
  card.className = "listing-card";
  const image = book.image || ui.placeholderImage("CampusShelf");

  card.innerHTML = `
    <div class="listing-image">
      <img src="${image}" alt="${book.title}">
    </div>
    <div class="listing-body">
      <div class="meta-row">
        <span class="badge">${book.branch}</span>
        <span class="badge">Sem ${book.semester}</span>
        <span class="badge">${book.condition}</span>
      </div>
      <h3>${book.title}</h3>
      <p class="muted">${book.author || "Author not specified"}</p>
      <div class="price-row">
        <span class="price">${ui.formatPrice(book.price)}</span>
      </div>
      <p class="muted">Seller: ${book.seller?.name || "Verified seller"} • ${book.sellerRating.averageRating || 0}/5 (${book.sellerRating.totalRatings || 0})</p>
      <div class="actions-row">
        <a class="btn btn-primary" href="/book?id=${book._id}">View Details</a>
      </div>
    </div>
  `;

  return card;
};

const initHomePage = async () => {
  const grid = document.getElementById("books-grid");
  if (!grid) return;

  const filterForm = document.getElementById("filter-form");
  const branchSelect = document.getElementById("branch-filter");
  fillBranchOptions(branchSelect);

  const loadBooks = async () => {
    const params = new URLSearchParams(new FormData(filterForm));
    [...params.keys()].forEach((key) => !params.get(key) && params.delete(key));

    grid.innerHTML = `<div class="empty-state">Loading listings...</div>`;

    try {
      const data = await API.request(`/books?${params.toString()}`);
      if (!data.books.length) {
        grid.innerHTML = `<div class="empty-state">No books match your search yet.</div>`;
        return;
      }

      grid.innerHTML = "";
      data.books.forEach((book) => grid.appendChild(createBookCard(book)));
    } catch (error) {
      grid.innerHTML = `<div class="message-box error">${error.message}</div>`;
    }
  };

  filterForm?.addEventListener("input", loadBooks);
  filterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    loadBooks();
  });

  await loadBooks();
};

document.addEventListener("DOMContentLoaded", async () => {
  await setupNav();
  await initHomePage();
});
