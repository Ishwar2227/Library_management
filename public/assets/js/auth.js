document.addEventListener("DOMContentLoaded", async () => {
  await setupNav();

  const registerForm = document.getElementById("register-form");
  const loginForm = document.getElementById("login-form");
  const registerMessage = document.getElementById("register-message");
  const loginMessage = document.getElementById("login-message");
  const branchSelect = document.getElementById("branch");

  fillBranchOptions(branchSelect);

  registerForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    ui.hide(registerMessage);

    const formData = new FormData(registerForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const data = await API.request("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      API.setSession(data.token, data.user);
      ui.toast(registerMessage, "Account created. Welcome to the marketplace.", "success");
      setTimeout(() => {
        window.location.href = "/";
      }, 900);
    } catch (error) {
      ui.toast(registerMessage, error.message, "error");
    }
  });

  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    ui.hide(loginMessage);

    const formData = new FormData(loginForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const data = await API.request("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      API.setSession(data.token, data.user);
      ui.toast(loginMessage, "Login successful. Redirecting...", "success");
      setTimeout(() => {
        window.location.href = data.user.role === "admin" ? "/admin" : "/";
      }, 800);
    } catch (error) {
      ui.toast(loginMessage, error.message, "error");
    }
  });
});
