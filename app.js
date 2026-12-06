
const SUPABASE_URL =
  "https://nfeyyzhorinkhesxwpdp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// Register a member
async function registerMember(email, password, fullname) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: { fullname }
    }
  });

  if (error) throw error;
  return data;
}

// Log in
async function loginMember(email, password) {
  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) throw error;
  return data;
}

// Log out
async function logoutMember() {
  const { error } = await supabaseClient.auth.signOut();
  if (error) throw error;
}

// Check login session
async function checkLogin() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) throw error;
  return data.session;
}

// Retrieve the logged-in member's profile
async function getMemberProfile() {
  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;
  if (!user) return null;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .eq("id", user.id)
    .single();

  if (error) throw error;

  return {
    ...data,
    email: user.email
  };
}

window.SterlingAuth = {
  registerMember,
  loginMember,
  logoutMember,
  checkLogin,
  getMemberProfile
};

console.log("Sterling Watch Capital loaded successfully.");
