
const password = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

togglePassword.addEventListener("click", () => {

    if (password.type === "password") {
        password.type = "text";
        togglePassword.innerText = "Hide";
    } else {
        password.type = "password";
        togglePassword.innerText = "Show";
    }

});

loginForm.addEventListener("submit", (event) => {

    event.preventDefault();

    message.innerText = "Demo completed successfully!";

    loginForm.reset();
    password.type = "password";
    togglePassword.innerText = "Show";

});
