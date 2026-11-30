/**
 * MindFit - main.js
 * Page navigation, form handling and toast messages.
 * (Functions are global because the HTML calls them from onclick attributes.)
 */
"use strict";

/** IDs of the <section> elements that act as pages. */
const PAGES = ["home", "signup", "login", "dashboard", "games"];

let toastTimer;

/**
 * Show a short message at the bottom of the screen.
 * @param {string} message
 */
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.remove("hide");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hide"), 2800);
}

/**
 * Show one page and hide the others.
 * @param {string} id - one of PAGES
 */
function show(id) {
  PAGES.forEach((page) => {
    document.getElementById(page).classList.toggle("hide", page !== id);
  });
  document.body.dataset.page = id;

  document.querySelectorAll("#siteHeader nav a").forEach((link) => {
    link.classList.toggle("on", link.dataset.go === id);
  });
  window.scrollTo(0, 0);
}

/**
 * Handle the sign-up and log-in forms (demo only, no server).
 * @param {SubmitEvent} event
 * @param {"signup"|"login"} type
 */
function submitForm(event, type) {
  event.preventDefault();
  const form = event.target;

  if (type === "signup") {
    const [password, confirm] = form.querySelectorAll("input[type=password]");
    if (password.value !== confirm.value) {
      toast("كلمتا المرور غير متطابقتين.");
      return;
    }
    const fullName = form.querySelector("input").value.trim();
    if (fullName) {
      const firstName = fullName.split(" ")[0];
      document.querySelectorAll("[data-name]").forEach((el) => {
        el.textContent = firstName;
      });
    }
  }

  form.reset();
  show("dashboard");
}

/** Toggle password visibility from the eye icon. */
function eye(icon) {
  const input = icon.parentNode.querySelector("input");
  input.type = input.type === "password" ? "text" : "password";
}

/** Placeholder for sections that are not built yet. */
function soon(name) {
  toast(`قسم ${name} قيد التجهيز حالياً.`);
}

/** Log out and go back to the home page. */
function logout() {
  show("home");
  toast("تم تسجيل الخروج بنجاح.");
}
