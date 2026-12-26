const signupForms = document.querySelectorAll(".signup-form");

signupForms.forEach(form => {

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const email = form.querySelector("input").value.trim();

        sessionStorage.setItem("signupEmail", email);

        window.location.href = "signup.html";

    });

});