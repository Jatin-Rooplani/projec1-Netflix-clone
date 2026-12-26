const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

// Show and Hide Password
togglePassword.addEventListener("click", () => {

    if (password.type === "password") {
        password.type = "text";
        togglePassword.innerText = "Hide";
    } else {
        password.type = "password";
        togglePassword.innerText = "Show";
    }

});

// Login Authentication
loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const passwordValue = password.value;

    try {

        const response = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                email: email,
                password: passwordValue
            })

        });

        const data = await response.json();

        if (response.ok) {

            message.style.color = "green";
            message.innerText = data.message;

            loginForm.reset();
            password.type = "password";
            togglePassword.innerText = "Show";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } else {

            message.style.color = "red";
            message.innerText = data.message;

        }

    } catch (error) {

        message.style.color = "red";
        message.innerText = "Unable to connect to server";

    }

});