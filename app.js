
const SUPABASE_URL =
  "https://nfeyyzhorinkhesxwpdp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// =====================================
// MEMBER REGISTRATION
// =====================================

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

// =====================================
// MEMBER LOGIN
// =====================================

async function loginMember(email, password) {
  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) throw error;
  return data;
}

// =====================================
// MEMBER LOGOUT
// =====================================

async function logoutMember() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) throw error;
}

// =====================================
// CHECK LOGIN
// =====================================

async function checkLogin() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) throw error;
  return data.session;
}

// =====================================
// GET MEMBER PROFILE
// =====================================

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

// =====================================
// ADVERTISER REGISTRATION
// =====================================

async function registerAdvertiser(
  businessName,
  contactName,
  email,
  category
) {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;

  if (!user) {
    throw new Error("Please log in before registering a business.");
  }

  const { data: existing, error: checkError } =
    await supabaseClient
      .from("advertisers")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

  if (checkError) throw checkError;

  if (existing) {
    throw new Error(
      "This account already has an advertiser registration."
    );
  }

  const { data, error } = await supabaseClient
    .from("advertisers")
    .insert({
      user_id: user.id,
      business_name: businessName,
      contact_name: contactName,
      email: email,
      category: category,
      status: "pending"
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// GET ADVERTISER ACCOUNT
// =====================================

async function getAdvertiserProfile() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;

  if (!user) {
    throw new Error("Please log in first.");
  }

  const { data, error } = await supabaseClient
    .from("advertisers")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// =====================================
// GET ADVERTISER CAMPAIGNS
// =====================================

async function getAdvertiserCampaigns() {
  const advertiser = await getAdvertiserProfile();

  if (!advertiser) {
    return [];
  }

  const { data, error } = await supabaseClient
    .from("campaigns")
    .select("*")
    .eq("advertiser_id", advertiser.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// =====================================
// EXPOSE FUNCTIONS TO WEBSITE
// =====================================

window.SterlingAuth = {
  registerMember,
  loginMember,
  logoutMember,
  checkLogin,
  getMemberProfile,
  registerAdvertiser,
  getAdvertiserProfile,
  getAdvertiserCampaigns,
  supabaseClient
};
