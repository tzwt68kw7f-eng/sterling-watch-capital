
const SUPABASE_URL = "https://nfeyyzhorinkhesxwpdp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

async function registerMember(email, password, fullname) {
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        fullname: fullname
      }
    }
  });

  if (error) throw error;
  return data;
}

async function loginMember(email, password) {
  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) throw error;
  return data;
}

async function logoutMember() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) throw error;
}

async function checkLogin() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) throw error;
  return data.session;
}

async function getMemberProfile() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) return null;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .eq("id", userData.user.id)
    .single();

  if (error) throw error;

  return {
    ...data,
    email: userData.user.email
  };
}

window.SterlingAuth = {
  registerMember,
  loginMember,
  logoutMember,
  checkLogin,
  getMemberProfile,
  supabaseClient
};
