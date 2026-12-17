// =====================================================
// KHAYT · js/auth-page.js
// Login and Register pages. The validation helpers live
// in forms.js and are shared with the Checkout.
// =====================================================
import { showToast } from "./main.js";
import { registerUser, loginUser, resetPassword, getCurrentUser, safeNext } from "./auth.js";
import {
  rules, showError, validateAll, watchFields, setupPasswordToggles, setBusy,
} from "./forms.js";

// Already signed in? Nothing to do here.
if (getCurrentUser()) location.replace(safeNext());

// Links between login and register keep the ?next=... part
document.querySelectorAll("[data-keep-next]").forEach((link) => {
  link.href += location.search;
});

/* =====================================================
   Login
   ===================================================== */
function initLogin() {
  const form = document.getElementById("login-form");
  const button = form.querySelector('[type="submit"]');
  const config = [
    { name: "email", rule: "email" },
    { name: "password", rule: "loginPassword" },
  ];

  setupPasswordToggles(form);
  watchFields(form, config);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateAll(form, config)) return;

    setBusy(button, true, "Logging in…");
    try {
      await loginUser(
        form.elements.email.value,
        form.elements.password.value,
        form.elements.remember.checked
      );
      showToast("Welcome back.");
      setTimeout(() => location.replace(safeNext()), 600);
    } catch (error) {
      showToast("Check your email and password, then try again.", "error", "Sign-in failed");
      showError(form, "password", "Incorrect email or password. Try again or reset it.");
      setBusy(button, false);
    }
  });

  // "Forgot password?"
  form.querySelector("[data-forgot]").addEventListener("click", async () => {
    const message = rules.email(form.elements.email.value);
    if (message) {
      showError(form, "email", message);
      form.elements.email.focus();
      return;
    }
    await resetPassword(form.elements.email.value);
    showToast(`If an account exists for ${form.elements.email.value.trim()}, a reset link is on its way.`, "info");
  });

  // Google / Apple buttons
  document.querySelectorAll("[data-social]").forEach((social) => {
    social.addEventListener("click", () => showToast("Social sign-in isn't available in this demo.", "info"));
  });
}

/* =====================================================
   Register
   ===================================================== */
function initRegister() {
  const form = document.getElementById("register-form");
  const button = form.querySelector('[type="submit"]');
  const config = [
    { name: "fullName", rule: "fullName" },
    { name: "email", rule: "email", showValid: true },
    { name: "phone", rule: "phone" },
    { name: "password", rule: "password" },
    { name: "confirm", rule: "confirm" },
    { name: "terms", rule: "terms" },
  ];

  setupPasswordToggles(form);
  watchFields(form, config);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateAll(form, config)) return;

    setBusy(button, true, "Creating account…");
    try {
      await registerUser({
        fullName: form.elements.fullName.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value,
        password: form.elements.password.value,
      });
      showToast("Account created. Welcome to KHAYT.");
      setTimeout(() => location.replace(safeNext()), 900);
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        showError(form, "email", "An account with this email already exists. Log in instead.");
        form.elements.email.focus();
      } else {
        showToast("Something went wrong. Please try again.", "error", "Could not create the account");
      }
      setBusy(button, false);
    }
  });
}

/* ---------- Run the right code ---------- */
if (document.body.dataset.page === "login") initLogin();
if (document.body.dataset.page === "register") initRegister();