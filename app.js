
const SUPABASE_URL = "https://nfeyyzhorinkhesxwpdp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Check whether a member is logged in
async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error.message);
    return null;
  }

  return data.session;
}

// Register a new member
async function registerMember(email, password) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) {
    throw error;
  }

  return data;
}

// Log in an existing member
async function loginMember(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    throw error;
  }

  return data;
}

// Log out
async function logoutMember() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    throw error;
  }
}

// Make functions available to the website
window.SterlingAuth = {
  registerMember,
  loginMember,
  logoutMember,
  checkLogin
};

console.log("Sterling Watch Capital authentication module loaded.");
