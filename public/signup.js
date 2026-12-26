const signupForm = document.getElementById("signupForm");
const emailInput = document.getElementById("email");
const message = document.getElementById("message");

// Get email from home page
emailInput.value = sessionStorage.getItem("signupEmail") || "";

// Signup Authentication
signupForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {

        message.style.color = "red";
        message.innerText = "Passwords do not match";

        return;
    }

    try {

        const response = await fetch("/api/signup", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (response.ok) {

            message.style.color = "green";
            message.innerText = data.message;

            sessionStorage.removeItem("signupEmail");

            signupForm.reset();

            passwordInput.type = "password";
            confirmPasswordInput.type = "password";

            togglePassword.innerText = "Show";
            toggleConfirmPassword.innerText = "Show";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } else {

            message.style.color = "red";
            message.innerText = data.message;

        }

    } catch (error) {

        message.style.color = "red";
        message.innerText = "Unable to connect to server";

    }

});
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const togglePassword = document.getElementById("togglePassword");
const toggleConfirmPassword = document.getElementById("toggleConfirmPassword");

// Show/Hide Create Password
togglePassword.addEventListener("click", () => {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.innerText = "Hide";
    } else {
        passwordInput.type = "password";
        togglePassword.innerText = "Show";
    }

});

// Show/Hide Confirm Password
toggleConfirmPassword.addEventListener("click", () => {

    if (confirmPasswordInput.type === "password") {
        confirmPasswordInput.type = "text";
        toggleConfirmPassword.innerText = "Hide";
    } else {
        confirmPasswordInput.type = "password";
        toggleConfirmPassword.innerText = "Show";
    }

});