
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBiI5XyEN6C7ZwhkLIXUdv7o6P4urAxqgo",
  authDomain: "rose-mae-d227c.firebaseapp.com",
  projectId: "rose-mae-d227c",
  storageBucket: "rose-mae-d227c.firebasestorage.app",
  messagingSenderId: "891774141024",
  appId: "1:891774141024:web:41d6df1264fe449278b905",
  measurementId: "G-7M2P2ZV9SV"
};

// REDIRECT DESTINATION
const LANDING_PAGE_URL =
  "https://sites.google.com/view/rosemaeraz/home";

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ELEMENTS
const form = document.getElementById("authForm");
const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const heading = document.getElementById("heading");
const subtitle = document.getElementById("subtitle");
const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const message = document.getElementById("message");
const togglePassword = document.getElementById("togglePassword");

let isSignup = true;

// MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.style.color =
    type === "success" ? "#d5b77e" : "#ff8b9c";
}

// REDIRECT
function redirectUser() {
  showMessage("Success! Redirecting to ROSE MAE...", "success");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE_URL);
  }, 1000);
}

// SWITCH SIGNUP / LOGIN
function setMode(signup) {
  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.hidden = !signup;
  nameInput.required = signup;

  heading.textContent = signup ? "Create Account" : "Welcome Back";

  subtitle.textContent = signup
    ? "Discover the beauty of your signature."
    : "Sign in to continue your beauty journey.";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT"
    : "LOGIN TO ACCOUNT";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  showMessage("");
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

// SHOW / HIDE PASSWORD
togglePassword.addEventListener("click", () => {
  const visible = passwordInput.type === "password";

  passwordInput.type = visible ? "text" : "password";
  togglePassword.textContent = visible ? "HIDE" : "SHOW";
});

// EMAIL AUTHENTICATION
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    nameInput.focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";

  try {
    if (isSignup) {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      redirectUser();

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectUser();
    }

  } catch (error) {
    console.error("Authentication error:", error);

    const errors = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Your password must be at least 6 characters.",
      "auth/user-not-found": "No account found with this email.",
      "auth/wrong-password": "Incorrect email or password.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
      "auth/network-request-failed": "Network error. Check your connection."
    };

    showMessage(
      errors[error.code] || "Something went wrong. Please try again."
    );

    submitBtn.disabled = false;
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "LOGIN TO ACCOUNT";
  }
});

// GOOGLE SIGN-IN
googleBtn.addEventListener("click", async () => {
  googleBtn.disabled = true;
  googleBtn.textContent = "CONNECTING TO GOOGLE...";

  try {
    await signInWithPopup(auth, googleProvider);
    redirectUser();

  } catch (error) {
    console.error("Google sign-in error:", error);

    const errors = {
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Please allow popups and try again.",
      "auth/unauthorized-domain": "This website is not authorized in Firebase.",
      "auth/account-exists-with-different-credential":
        "An account already exists with another sign-in method."
    };

    showMessage(
      errors[error.code] || "Google sign-in failed. Please try again."
    );

    googleBtn.disabled = false;
    googleBtn.textContent = "Continue with Google";
  }
});
