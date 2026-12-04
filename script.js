const header = document.querySelector("#site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

document.querySelectorAll(".brand").forEach((brand) => {
  brand.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function closeNavigation() {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  navigation.classList.remove("is-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeNavigation();
});

const bookingForm = document.querySelector("#booking-form");
const bookingStatus = document.querySelector("#booking-status");
const bookingEmailLink = document.querySelector("#booking-email-link");

document.querySelectorAll(".room-choice").forEach((choice) => {
  choice.addEventListener("click", () => {
    bookingForm.elements.namedItem("room").value = choice.dataset.room;
  });
});

const checkinField = bookingForm.elements.namedItem("checkin");
const checkoutField = bookingForm.elements.namedItem("checkout");
const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const earliestCheckin = today.toISOString().slice(0, 10);

checkinField.min = earliestCheckin;

function validateBookingDates() {
  checkoutField.min = checkinField.value || earliestCheckin;
  checkoutField.setCustomValidity(
    checkinField.value && checkoutField.value && checkoutField.value <= checkinField.value
      ? "Check-out must be after check-in."
      : ""
  );
}

checkinField.addEventListener("input", validateBookingDates);
checkinField.addEventListener("change", validateBookingDates);
checkoutField.addEventListener("input", validateBookingDates);
checkoutField.addEventListener("change", validateBookingDates);

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingForm.classList.add("was-validated");
  validateBookingDates();

  if (!bookingForm.reportValidity()) return;

  const inquiry = new FormData(bookingForm);
  const message = [
    `Name: ${inquiry.get("name")}`,
    `Email: ${inquiry.get("email")}`,
    `Accommodation: ${inquiry.get("room")}`,
    `Guests: ${inquiry.get("guests")}`,
    `Check-in: ${inquiry.get("checkin")}`,
    `Check-out: ${inquiry.get("checkout")}`,
    `Message: ${inquiry.get("message") || "None"}`
  ].join("\n");
  const subject = encodeURIComponent("Reservation inquiry - Rovaniemi Arctic Retreat");
  const body = encodeURIComponent(message);
  const draftUrl = `mailto:frontenddev344@gmail.com?subject=${subject}&body=${body}`;

  bookingEmailLink.href = draftUrl;
  bookingStatus.hidden = false;
  window.location.href = draftUrl;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNavigation();
});

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("has-motion");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}
