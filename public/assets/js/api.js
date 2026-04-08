const API = {
  baseUrl: "/api",

  getToken() {
    return localStorage.getItem("marketplaceToken");
  },

  getUser() {
    const raw = localStorage.getItem("marketplaceUser");
    return raw ? JSON.parse(raw) : null;
  },

  setSession(token, user) {
    localStorage.setItem("marketplaceToken", token);
    localStorage.setItem("marketplaceUser", JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem("marketplaceToken");
    localStorage.removeItem("marketplaceUser");
  },

  async request(path, options = {}) {
    const headers = options.headers || {};
    const token = this.getToken();

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = headers["Content-Type"] || "application/json";
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }
};

const ui = {
  toast(target, message, type = "") {
    if (!target) return;
    target.className = `message-box ${type}`.trim();
    target.textContent = message;
    target.classList.remove("hidden");
  },

  hide(target) {
    if (target) target.classList.add("hidden");
  },

  formatPrice(price) {
    return `Rs. ${Number(price || 0).toLocaleString("en-IN")}`;
  },

  stars(score) {
    const rounded = Math.round(score || 0);
    return "★★★★★".slice(0, rounded) + "☆☆☆☆☆".slice(0, 5 - rounded);
  },

  placeholderImage(label = "Book") {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="900" height="620" viewBox="0 0 900 620">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#d1fae5" />
            <stop offset="100%" stop-color="#fef3c7" />
          </linearGradient>
        </defs>
        <rect width="900" height="620" fill="url(#g)" />
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#0f766e" font-size="52" font-family="Segoe UI, sans-serif">${label}</text>
      </svg>
    `;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
};
