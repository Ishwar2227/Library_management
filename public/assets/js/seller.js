const ensureSellerAccess = async () => {
  const user = API.getUser();
  if (!user) {
    window.location.href = "/login";
    return null;
  }

  try {
    const profile = await API.request("/auth/me");
    localStorage.setItem("marketplaceUser", JSON.stringify(profile.user));
    return profile.user;
  } catch (error) {
    API.clearSession();
    window.location.href = "/login";
    return null;
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  await setupNav();

  const user = await ensureSellerAccess();
  if (!user) return;

  const gate = document.getElementById("seller-gate");
  const dashboard = document.getElementById("seller-dashboard");
  const bookForm = document.getElementById("book-form");
  const verificationForm = document.getElementById("verification-form");
  const dashboardMessage = document.getElementById("dashboard-message");
  const verificationMessage = document.getElementById("verification-message");
  const branchField = document.getElementById("book-branch");
  fillBranchOptions(branchField);

  const refreshDashboard = async () => {
    const sellerData = await API.request("/seller/dashboard");
    document.getElementById("stat-books").textContent = sellerData.stats.totalBooks;
    document.getElementById("stat-rating").textContent = sellerData.stats.averageRating;
    document.getElementById("stat-reviews").textContent = sellerData.stats.totalRatings;

    const myBooks = document.getElementById("my-books");
    const ratings = document.getElementById("seller-ratings");
    const requests = document.getElementById("verification-history");

    myBooks.innerHTML = sellerData.books.length
      ? sellerData.books
          .map(
            (book) => `
              <div class="dashboard-card">
                <h3>${book.title}</h3>
                <p class="muted">${book.branch} • Semester ${book.semester}</p>
                <p class="price">${ui.formatPrice(book.price)}</p>
              </div>
            `
          )
          .join("")
      : `<div class="empty-state">You have not listed any books yet.</div>`;

    ratings.innerHTML = sellerData.ratings.length
      ? sellerData.ratings
          .map(
            (rating) => `
              <div class="dashboard-card">
                <div class="stars">${ui.stars(rating.score)}</div>
                <p>${rating.review || "No written review yet."}</p>
                <p class="muted">${rating.buyer?.name || "Buyer"} on ${rating.book?.title || "book"}</p>
              </div>
            `
          )
          .join("")
      : `<div class="empty-state">Ratings will appear here after buyers review your listings.</div>`;

    requests.innerHTML = sellerData.verifications.length
      ? sellerData.verifications
          .map(
            (request) => `
              <div class="dashboard-card">
                <h3>${request.method === "email" ? "College Email" : "ID Card"} verification</h3>
                <p class="muted">Status: ${request.status}</p>
                <p>${request.notes || "No extra note shared."}</p>
              </div>
            `
          )
          .join("")
      : `<div class="empty-state">You have not submitted a verification request yet.</div>`;
  };

  if (user.role === "seller" && user.isSellerVerified) {
    gate.classList.add("hidden");
    dashboard.classList.remove("hidden");
    await refreshDashboard();
  } else {
    gate.classList.remove("hidden");
    dashboard.classList.add("hidden");
  }

  verificationForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    ui.hide(verificationMessage);

    const formData = new FormData(verificationForm);

    try {
      await API.request("/seller/verify", {
        method: "POST",
        body: formData
      });

      ui.toast(verificationMessage, "Verification request sent successfully.", "success");
    } catch (error) {
      ui.toast(verificationMessage, error.message, "error");
    }
  });

  bookForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    ui.hide(dashboardMessage);

    const formData = new FormData(bookForm);

    try {
      await API.request("/books", {
        method: "POST",
        body: formData
      });

      ui.toast(dashboardMessage, "Book listed successfully.", "success");
      bookForm.reset();
      await refreshDashboard();
    } catch (error) {
      ui.toast(dashboardMessage, error.message, "error");
    }
  });
});
