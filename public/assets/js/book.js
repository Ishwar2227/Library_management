document.addEventListener("DOMContentLoaded", async () => {
  await setupNav();

  const bookRoot = document.getElementById("book-root");
  if (!bookRoot) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const ratingForm = document.getElementById("rating-form");
  const ratingMessage = document.getElementById("rating-message");

  if (!id) {
    bookRoot.innerHTML = `<div class="message-box error">Book id is missing.</div>`;
    return;
  }

  const renderPage = async () => {
    try {
      const data = await API.request(`/books/${id}`);
      const { book, sellerRating, reviews } = data;
      const image = book.image || ui.placeholderImage("CampusShelf");
      const whatsapp = book.seller?.whatsappNumber
        ? `https://wa.me/${book.seller.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi, I'm interested in "${book.title}" listed on CampusShelf.`)}`
        : null;

      bookRoot.innerHTML = `
        <div class="detail-layout">
          <div class="detail-card">
            <div class="detail-image">
              <img src="${image}" alt="${book.title}">
            </div>
          </div>
          <div class="detail-card">
            <div class="meta-row">
              <span class="badge">${book.branch}</span>
              <span class="badge">Semester ${book.semester}</span>
              <span class="badge">${book.condition}</span>
            </div>
            <h1 class="page-title">${book.title}</h1>
            <p class="page-subtitle">${book.author || "Author not specified"}</p>
            <div class="price">${ui.formatPrice(book.price)}</div>
            <p>${book.description || "Seller has not added extra details yet."}</p>
            <div class="detail-meta">
              <div class="dashboard-card">
                <h3>${book.seller?.name || "Verified seller"}</h3>
                <p class="muted">${book.seller?.email || ""}</p>
                <p class="muted">${book.seller?.branch || "Campus seller"}</p>
                <div class="stars">${ui.stars(sellerRating.averageRating)}</div>
                <p class="muted">${sellerRating.averageRating}/5 across ${sellerRating.totalRatings} ratings</p>
              </div>
            </div>
            <div class="actions-row">
              ${whatsapp ? `<a class="btn btn-primary" href="${whatsapp}" target="_blank" rel="noreferrer">Contact Seller</a>` : `<span class="muted">Seller contact will appear after they add WhatsApp.</span>`}
            </div>
          </div>
        </div>
        <section class="section">
          <div class="section-head">
            <div>
              <h2>Buyer Reviews</h2>
              <p class="muted">Students can rate the seller after connecting.</p>
            </div>
          </div>
          <div class="rating-grid">
            ${
              reviews.length
                ? reviews
                    .map(
                      (review) => `
                        <div class="dashboard-card">
                          <div class="stars">${ui.stars(review.score)}</div>
                          <p>${review.review || "No written review provided."}</p>
                          <p class="muted">${review.buyer?.name || "Buyer"}</p>
                        </div>
                      `
                    )
                    .join("")
                : `<div class="empty-state">No ratings yet. Be the first to review this seller.</div>`
            }
          </div>
        </section>
      `;

      ratingForm?.classList.remove("hidden");
      ratingForm.dataset.bookId = book._id;
    } catch (error) {
      bookRoot.innerHTML = `<div class="message-box error">${error.message}</div>`;
    }
  };

  ratingForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    ui.hide(ratingMessage);

    const user = API.getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const payload = Object.fromEntries(new FormData(ratingForm).entries());
    payload.bookId = ratingForm.dataset.bookId;

    try {
      await API.request("/ratings", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      ui.toast(ratingMessage, "Your rating has been submitted.", "success");
      ratingForm.reset();
      await renderPage();
    } catch (error) {
      ui.toast(ratingMessage, error.message, "error");
    }
  });

  await renderPage();
});
