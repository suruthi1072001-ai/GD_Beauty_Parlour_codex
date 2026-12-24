
/* =========================================
   JOSHIKA CABS
   PREMIUM WEBSITE JAVASCRIPT
========================================= */


/* =========================================
   1. CONTACT DETAILS
========================================= */

const CALL_NUMBER = "+917845676554";

const CONTACT_NUMBER = "918925596048";


/* =========================================
   2. CALL NOW FUNCTION
========================================= */

document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.href = `tel:${CALL_NUMBER}`;
});

// Give the vehicle showcase images a subtle pointer-controlled 3D tilt.
document.querySelectorAll("[data-aura-3d]").forEach((view) => {
    const image = view.querySelector("img");
    if (!image) return;

    view.addEventListener("pointermove", (event) => {
        const bounds = view.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
        const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
        image.style.transform = `perspective(1100px) rotateX(${vertical * -5}deg) rotateY(${horizontal * 12}deg) scale(1)`;
    });

    view.addEventListener("pointerleave", () => {
        image.style.transform = "perspective(1100px) rotateX(0) rotateY(0) scale(.96)";
    });
});


/* =========================================
   3. WHATSAPP INTEGRATION
========================================= */

function openWhatsApp(message = "") {

    const whatsappURL =
        `https://wa.me/${CONTACT_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");

}


/* =========================================
   4. ENQUIRY MODAL
========================================= */

const modal = document.getElementById("enquiryModal");

const closeButton = document.querySelector(".close-enquiry");


function openEnquiry() {

    if (!modal) return;

    modal.classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeEnquiry() {

    if (!modal) return;

    modal.classList.remove("active");

    document.body.style.overflow = "auto";

}


// Close button

if (closeButton && modal) {

    closeButton.addEventListener("click", closeEnquiry);

}


// Click outside modal

if (modal) {

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {

            closeEnquiry();

        }

    });

}


// Escape key

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeEnquiry();

    }

});


/* =========================================
   5. ABOUT SECTION SMOOTH SCROLL
========================================= */

document.querySelectorAll('a[href="#about"]').forEach(link => {

    link.addEventListener("click", function (event) {

        const aboutSection = document.getElementById("about");

        if (aboutSection) {

            event.preventDefault();

            aboutSection.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

});


/* =========================================
   6. PREMIUM SCROLL REVEAL
========================================= */

const revealElements = document.querySelectorAll(
    '.car-card, .service-card, .feature-card, #about, #driver'
);

revealElements.forEach(element => {

    element.classList.add("reveal");

});


if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("show");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.15
    });


    revealElements.forEach(element => {

        observer.observe(element);

    });

} else {

    revealElements.forEach(element => {

        element.classList.add("show");

    });

}


/* =========================================
   7. PREMIUM HEADER SCROLL EFFECT
========================================= */

window.addEventListener("scroll", function () {

    const header = document.querySelector("header");

    if (header) {

        if (window.scrollY > 50) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }

    }

});


/* =========================================
   8. TRAVEL DATE RESTRICTION
========================================= */

const dateInput = document.getElementById("travelDate");

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

if (dateInput) {

    // Disable past dates in calendar
    dateInput.min = getTodayDate();

    // Check date after leaving the input field (Tab / Click)
    dateInput.addEventListener("blur", function () {

        const selectedDate = this.value;

        if (!selectedDate) return;

        if (selectedDate < getTodayDate()) {

            alert("Past dates are not allowed. Please select today or a future date.");

            this.value = "";

        }

    });

}



/* =========================================
   9. BOOKING FORM - WHATSAPP SUBMISSION
========================================= */

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    const clearFieldError = (field) => {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
        const error = field.closest(".form-group")?.querySelector(".field-error");
        if (error) error.remove();
    };

    bookingForm.querySelectorAll("[required]").forEach((field) => {
        field.addEventListener("input", () => clearFieldError(field));
        field.addEventListener("change", () => clearFieldError(field));
    });

    bookingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const requiredFields = Array.from(bookingForm.querySelectorAll("[required]"));
        requiredFields.forEach(clearFieldError);
        const invalidFields = requiredFields.filter(field => !field.value.trim() || !field.validity.valid);

        if (invalidFields.length) {
            invalidFields.forEach((field) => {
                const group = field.closest(".form-group");
                const error = document.createElement("small");
                error.className = "field-error";
                error.id = `${field.id}-error`;
                error.setAttribute("role", "alert");
                error.textContent = !field.value.trim()
                    ? "Please fill out this field."
                    : field.id === "customerPhone"
                        ? "Please enter a valid 10-digit mobile number."
                        : field.validationMessage;
                group.appendChild(error);
                field.setAttribute("aria-invalid", "true");
                field.setAttribute("aria-describedby", error.id);
            });
            invalidFields[0].focus({ preventScroll: true });
            invalidFields[0].scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }


        const getValue = (selector) => {

            const element = bookingForm.querySelector(selector);

            return element ? element.value.trim() : "";

        };
        const selectedDate = bookingForm.querySelector("#travelDate").value;

        if (!selectedDate) {
            alert("Please select your travel date.");
            return;
        }

        if (selectedDate < getTodayDate()) {
            alert("Past dates are not allowed. Please select today or a future date.");
            bookingForm.querySelector("#travelDate").value = "";
            return;
        }

        const name = getValue("#customerName");

        const phone = getValue("#customerPhone");

        const pickup = getValue("#pickup");

        const destination = getValue("#destination");

        const date = getValue("#travelDate");

        /*const time = getValue("#travelTime");*/
        const rawTime = bookingForm.querySelector("#travelTime").value;
        const time = formatPickupTime(rawTime);

        const vehicle = getValue("#vehicle");

        const fuel = getValue("#fuel");

        const trip = getValue("#tripType");

        const passengers = getValue("#passengers");

        const requirements =
            getValue("#requirements") || "None";


        if (!/^[0-9]{10}$/.test(phone)) {

            alert("Please enter a valid 10-digit mobile number.");

            return;

        }

        function formatPickupTime(time) {
            if (!time) return "";

            let [hours, minutes] = time.split(":").map(Number);

            const period = hours >= 12 ? "PM" : "AM";
            hours = hours % 12 || 12;

            return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
        }


        const language = window.siteLanguage || document.documentElement.lang || "en";
        const localize = (value) => window.translateSiteText ? window.translateSiteText(value, language) : value;
        const localizedVehicle = localize(vehicle);
        const localizedFuel = localize(fuel);
        const localizedTrip = localize(trip);
        const localizedRequirements = requirements === "None"
            ? (language === "ta" ? "எதுவுமில்லை" : language === "hi" ? "कोई नहीं" : requirements)
            : requirements;

        const enquiryTemplates = {
            en: `🚘 JOSHIKA CABS - BOOKING ENQUIRY\n\nCustomer Name: ${name}\nMobile Number: ${phone}\n\nPickup Location: ${pickup}\nDestination: ${destination}\n\nJourney Date: ${date}\nPickup Time: ${time}\n\nVehicle: ${localizedVehicle}\nFuel: ${localizedFuel}\n\nTrip Type: ${localizedTrip}\nPassengers: ${passengers}\n\nAdditional Requirements: ${localizedRequirements}\n\nPlease share the trip fare and availability.\n\nThank you!`,
            ta: `🚘 ஜோஷிகா கேப்ஸ் - பயண முன்பதிவு விசாரணை\n\nவாடிக்கையாளர் பெயர்: ${name}\nகைபேசி எண்: ${phone}\n\nஏறும் இடம்: ${pickup}\nசேருமிடம்: ${destination}\n\nபயண தேதி: ${date}\nஏறும் நேரம்: ${time}\n\nவாகனம்: ${localizedVehicle}\nஎரிபொருள்: ${localizedFuel}\n\nபயண வகை: ${localizedTrip}\nபயணிகள் எண்ணிக்கை: ${passengers}\n\nகூடுதல் தேவைகள்: ${localizedRequirements}\n\nபயணக் கட்டணம் மற்றும் வாகனக் கிடைப்பைத் தெரிவிக்கவும்.\n\nநன்றி!`,
            hi: `🚘 जोशिका कैब्स - यात्रा बुकिंग पूछताछ\n\nग्राहक का नाम: ${name}\nमोबाइल नंबर: ${phone}\n\nपिकअप स्थान: ${pickup}\nगंतव्य: ${destination}\n\nयात्रा की तारीख: ${date}\nपिकअप का समय: ${time}\n\nगाड़ी: ${localizedVehicle}\nईंधन: ${localizedFuel}\n\nयात्रा का प्रकार: ${localizedTrip}\nयात्रियों की संख्या: ${passengers}\n\nअतिरिक्त आवश्यकताएँ: ${localizedRequirements}\n\nकृपया किराया और उपलब्धता बताएं।\n\nधन्यवाद!`
        };
        const message = enquiryTemplates[language] || enquiryTemplates.en;


        const whatsappURL =
            `https://wa.me/${CONTACT_NUMBER}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");
        bookingForm.reset();
        requiredFields.forEach(clearFieldError);

    });

}


/* =========================================
   10. ACTIVE NAVIGATION SYSTEM
   JOSHIKA CABS
========================================= */

const currentPage = window.location.pathname
    .split("/")
    .pop()
    .toLowerCase();


const navLinks = document.querySelectorAll("header nav a");


navLinks.forEach(function (link) {

    const linkPage = new URL(
        link.getAttribute("href"),
        window.location.href
    ).pathname.split("/").pop().toLowerCase();


    link.classList.remove("active");

    link.removeAttribute("aria-current");


    if (linkPage === currentPage) {

        link.classList.add("active");

        link.setAttribute("aria-current", "page");

    }

});


/* =========================================
   11. END OF JOSHIKA CABS JAVASCRIPT
========================================= */

/* =====================================
   SERVICE TYPE PASSING
   USING SESSION STORAGE
===================================== */

// SERVICES PAGE

document.querySelectorAll(".service-card-link[data-trip-type]")
    .forEach(function (link) {

        link.addEventListener("click", function () {

            const tripType = this.dataset.tripType;

            sessionStorage.setItem("selectedTripType", tripType);

        });

    });


// CONTACT PAGE

document.addEventListener("DOMContentLoaded", function () {

    // Preselect the car and fuel when the visitor books from a vehicle card.
    const bookingParams = new URLSearchParams(window.location.search);
    const vehicleSelect = document.getElementById("vehicle");
    const fuelSelect = document.getElementById("fuel");

    const requestedVehicle = bookingParams.get("vehicle");
    const requestedFuel = bookingParams.get("fuel");

    if (requestedVehicle && vehicleSelect && Array.from(vehicleSelect.options).some(option => option.value === requestedVehicle)) {
        vehicleSelect.value = requestedVehicle;
        vehicleSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }

    if (requestedFuel && fuelSelect && Array.from(fuelSelect.options).some(option => option.value === requestedFuel)) {
        fuelSelect.value = requestedFuel;
        fuelSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }

    const selectedTripType =
        sessionStorage.getItem("selectedTripType");

    const tripTypeSelect =
        document.getElementById("tripType");

    const bookingForm =
        document.getElementById("bookingForm");

    if (selectedTripType && tripTypeSelect) {

        const matchingOption = Array.from(
            tripTypeSelect.options
        ).find(option =>
            option.value.trim().toLowerCase() ===
                selectedTripType.trim().toLowerCase() ||
            option.textContent.trim().toLowerCase() ===
                selectedTripType.trim().toLowerCase()
        );

        if (matchingOption) {

            tripTypeSelect.value = matchingOption.value;

            tripTypeSelect.dispatchEvent(
                new Event("change", { bubbles: true })
            );

            // Scroll to booking form
            if (bookingForm) {
                bookingForm.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        }

        // Clear stored value after processing
        sessionStorage.removeItem("selectedTripType");

    }

});
