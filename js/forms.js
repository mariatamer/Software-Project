// =====================================================
// KHAYT · js/forms.js
// Shared form helpers: rules, field states, validation.
// Used by Login, Register and Checkout.
// =====================================================
import { icon } from "./icons.js";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^(?:\+20|0020|0)?1[0125]\d{8}$/;   // Egyptian mobile numbers
const PHONE_MESSAGE = "Enter a valid Egyptian mobile number (e.g. 010 1234 5678)";

/* ---------- Rules: each returns "" when OK, or the error message ---------- */
export const rules = {
  fullName: (value) => (value.trim().length < 2 ? "Please enter your full name." : ""),

  email: (value) => {
    if (value.trim() === "") return "Please enter your email address.";
    return EMAIL_PATTERN.test(value.trim()) ? "" : "Enter a valid email address, e.g. name@example.com";
  },

  // Optional phone: empty is fine, but if typed it must be valid
  phone: (value) => {
    const clean = value.replace(/[\s-]/g, "");
    return clean === "" || PHONE_PATTERN.test(clean) ? "" : PHONE_MESSAGE;
  },

  // Required phone (checkout)
  phoneRequired: (value) => (PHONE_PATTERN.test(value.replace(/[\s-]/g, "")) ? "" : PHONE_MESSAGE),

  loginPassword: (value) => (value === "" ? "Please enter your password." : ""),

  password: (value) => (value.length < 8 ? "Password must be at least 8 characters." : ""),

  confirm: (value, form) =>
    value !== form.querySelector('[name="password"]').value ? "Passwords do not match." : "",

  terms: (checked) => (checked ? "" : "You must accept the terms to create an account."),
};

// Makes a rule from a message: the field just must not be empty
export const required = (message) => (value) => (String(value).trim() === "" ? message : "");

/* ---------- Showing the three states of a field ---------- */
function parts(form, name) {
  const field = form.querySelector(`[data-field="${name}"]`);
  return {
    field,
    input: field.querySelector("input, select"),
    icon: field.querySelector(".field__icon"),
    helper: field.querySelector(".field__helper"),
  };
}

export function clearState(form, name) {
  const p = parts(form, name);
  p.field.classList.remove("field--error", "field--valid");
  p.input.removeAttribute("aria-invalid");
  if (p.input.type === "checkbox") p.input.closest(".checkbox").classList.remove("checkbox--error");
  if (p.icon) p.icon.innerHTML = "";
  p.helper.innerHTML = "";
}

export function showError(form, name, message) {
  clearState(form, name);
  const p = parts(form, name);
  p.field.classList.add("field--error");
  p.input.setAttribute("aria-invalid", "true");
  if (p.input.type === "checkbox") p.input.closest(".checkbox").classList.add("checkbox--error");
  if (p.icon) p.icon.innerHTML = icon("alert", 20);
  p.helper.innerHTML = `${icon("alert", 14)}<span>${message}</span>`;
}

export function showValid(form, name, message) {
  clearState(form, name);
  const p = parts(form, name);
  p.field.classList.add("field--valid");
  if (p.icon) p.icon.innerHTML = icon("check-circle", 20);
  p.helper.innerHTML = `${icon("check", 14)}<span>${message}</span>`;
}

/* ---------- Checking fields ---------- */
// config = [{ name: "email", rule: "email" or a function, showValid: true }, ...]
function readValue(form, name) {
  const input = parts(form, name).input;
  return input.type === "checkbox" ? input.checked : input.value;
}

export function validateField(form, item) {
  const rule = typeof item.rule === "function" ? item.rule : rules[item.rule];
  const value = readValue(form, item.name);
  const message = rule(value, form);

  if (message) {
    showError(form, item.name, message);
    return false;
  }
  if (item.showValid && value !== "") showValid(form, item.name, "Looks good.");
  else clearState(form, item.name);
  return true;
}

export function validateAll(form, config) {
  let firstInvalid = null;
  config.forEach((item) => {
    const ok = validateField(form, item);
    if (!ok && !firstInvalid) firstInvalid = parts(form, item.name).input;
  });
  if (firstInvalid) firstInvalid.focus();   // move the cursor to the first problem
  return firstInvalid === null;
}

// Validate a field when the user leaves it, and keep it up to date while typing
export function watchFields(form, config) {
  config.forEach((item) => {
    const input = parts(form, item.name).input;
    const instant = input.type === "checkbox" || input.tagName === "SELECT";
    const event = instant ? "change" : "input";

    input.addEventListener("blur", () => validateField(form, item));
    input.addEventListener(event, () => {
      const p = parts(form, item.name);
      const touched = p.field.classList.contains("field--error") || p.field.classList.contains("field--valid");
      if (touched || instant) validateField(form, item);

      // Changing the password changes whether "confirm" matches
      if (item.name === "password") {
        const confirm = config.find((c) => c.name === "confirm");
        if (confirm && readValue(form, "confirm") !== "") validateField(form, confirm);
      }
    });
  });
}

/* ---------- Show / hide password ---------- */
export function setupPasswordToggles(form) {
  form.querySelectorAll("[data-toggle-password]").forEach((button) => {
    const input = button.closest(".field__control").querySelector("input");
    button.innerHTML = icon("eye", 20);
    button.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.innerHTML = icon(show ? "eye-off" : "eye", 20);
      button.setAttribute("aria-pressed", String(show));
      button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });
}

// Disable the button (and change its text) while we wait for the server
export function setBusy(button, busy, busyText) {
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = busyText;
  } else {
    button.textContent = button.dataset.label;
  }
  button.disabled = busy;
}