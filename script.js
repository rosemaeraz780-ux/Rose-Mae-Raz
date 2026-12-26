
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

// =====================================
// REDIRECT SETTINGS
// =====================================

// Replace with your actual landing page URL.
const LANDING_PAGE_URL = "YOUR-LANDING-PAGE-URL";

// =====================================
// ELEMENTS
// =====================================

const authForm = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameGroup = document.getElementById("nameGroup");
const fullname = document.getElementById("fullname");

const email = document.getElementById("email");
const password = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const message = document.getElementById("message");
const togglePassword = document.getElementById("togglePassword");

let isSignup = true;

// =====================================
// MESSAGE FUNCTION
// =====================================

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// =====================================
// FORM MODE
// =====================================

function setMode(signup) {
  isSignup = signup;

  clearMessage();

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameGroup.classList.toggle("hidden", !signup);
  fullname.required = signup;

  if (signup) {
    formTitle.innerHTML = 'Join the <span>Rouge.</span>';
    formSubtitle.textContent =
      "Create your account and become part of our world.";

    submitBtn.textContent = "CREATE ACCOUNT";
    password.autocomplete = "new-password";
  } else {
    formTitle.innerHTML = 'Welcome <span>Back.</span>';
    formSubtitle.textContent =
      "Sign in to continue your VELVÉT ROUGE experience.";

    submitBtn.textContent = "LOGIN TO ACCOUNT";
    password.autocomplete = "current-password";
  }
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

// =====================================
// SHOW / HIDE PASSWORD
// =====================================

togglePassword.addEventListener("click", () => {
  const isHidden = password.type === "password";

  password.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "HIDE" : "SHOW";
});

// =====================================
// BUTTON LOADING
// =====================================

function setLoading(loading, text) {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? "PLEASE WAIT..."
    : text;
}

// =====================================
// FIREBASE ERROR HANDLER
// =====================================

function getErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      console.error(error);
      return "Something went wrong. Please try again.";
  }
}

// =====================================
// EMAIL & PASSWORD AUTHENTICATION
// =====================================

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const userName = fullname.value.trim();

  if (!userEmail || !userPassword) {
    showMessage("Please complete all required fields.", "error");
    return;
  }

  if (isSignup && !userName) {
    showMessage("Please enter your full name.", "error");
    return;
  }

  if (isSignup && userPassword.length < 6) {
    showMessage("Password must be at least 6 characters.", "error");
    return;
  }

  const originalText = isSignup
    ? "CREATE ACCOUNT"
    : "LOGIN TO ACCOUNT";

  setLoading(true, originalText);

  try {
    if (isSignup) {

      // CREATE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      // SAVE DISPLAY NAME
      await updateProfile(userCredential.user, {
        displayName: userName
      });

      showMessage(
        "Welcome to VELVÉT ROUGE! Your account was created successfully.",
        "success"
      );

    } else {

      // LOGIN
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Login successful! Welcome back.",
        "success"
      );
    }

    // REDIRECT AFTER SUCCESS
    setTimeout(() => {
      window.location.replace(LANDING_PAGE_URL);
    }, 1200);

  } catch (error) {

    showMessage(getErrorMessage(error), "error");

    setLoading(false, originalText);
  }
});

// =====================================
// GOOGLE SIGN-IN
// =====================================

googleBtn.addEventListener("click", async () => {

  clearMessage();

  googleBtn.disabled = true;
  submitBtn.disabled = true;
  googleBtn.textContent = "CONNECTING TO GOOGLE...";

  try {

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    showMessage(
      "Welcome, " + (result.user.displayName || "User") + "!",
      "success"
    );

    setTimeout(() => {
      window.location.replace(LANDING_PAGE_URL);
    }, 1200);

  } catch (error) {

    showMessage(getErrorMessage(error), "error");

    googleBtn.disabled = false;
    submitBtn.disabled = false;
    googleBtn.innerHTML =
      '<span class="google-icon">G</span> Continue with Google';
  }
});
