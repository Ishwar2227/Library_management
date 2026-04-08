const ensureAdmin = async () => {
  const user = API.getUser();
  if (!user) {
    window.location.href = "/login";
    return false;
  }

  if (user.role !== "admin") {
    window.location.href = "/";
    return false;
  }

  return true;
};

document.addEventListener("DOMContentLoaded", async () => {
  await setupNav();
  const ok = await ensureAdmin();
  if (!ok) return;

  const metricsWrap = document.getElementById("admin-metrics");
  const requestsWrap = document.getElementById("verification-requests");

  const loadDashboard = async () => {
    const [metricsData, requestData] = await Promise.all([
      API.request("/admin/metrics"),
      API.request("/admin/verifications")
    ]);

    metricsWrap.innerHTML = `
      <div class="stat"><strong>${metricsData.metrics.users}</strong><span>Total users</span></div>
      <div class="stat"><strong>${metricsData.metrics.sellers}</strong><span>Verified sellers</span></div>
      <div class="stat"><strong>${metricsData.metrics.pendingRequests}</strong><span>Pending requests</span></div>
    `;

    requestsWrap.innerHTML = requestData.requests.length
      ? requestData.requests
          .map(
            (request) => `
              <div class="dashboard-card">
                <div class="meta-row">
                  <span class="badge">${request.status}</span>
                  <span class="badge">${request.method}</span>
                </div>
                <h3>${request.user?.name || "Unknown user"}</h3>
                <p class="muted">${request.user?.email || ""}</p>
                <p>${request.notes || "No note attached."}</p>
                ${request.idCardImage ? `<a class="btn btn-secondary" href="${request.idCardImage}" target="_blank" rel="noreferrer">Open ID Card</a>` : ""}
                <div class="actions-row">
                  <button class="btn btn-primary" data-id="${request._id}" data-status="approved">Approve</button>
                  <button class="btn btn-danger" data-id="${request._id}" data-status="rejected">Reject</button>
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="empty-state">No verification requests found.</div>`;
  };

  requestsWrap?.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;

    try {
      await API.request(`/admin/verifications/${button.dataset.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: button.dataset.status })
      });
      await loadDashboard();
    } catch (error) {
      alert(error.message);
    }
  });

  await loadDashboard();
});
