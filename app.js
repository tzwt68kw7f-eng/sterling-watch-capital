
const SUPABASE_URL =
  "https://nfeyyzhorinkhesxwpdp.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// =====================================
// PHONE NUMBER FORMATTING
// =====================================

function formatPhoneNumber(phone) {
  let number = String(phone || "").trim();

  // Remove spaces, brackets and hyphens
  number = number.replace(/[\s\-()]/g, "");

  // Convert international dialing prefix
  if (number.startsWith("00")) {
    number = "+" + number.slice(2);
  }

  // Zimbabwe local format: 0771234567
  if (number.startsWith("0")) {
    number = "+263" + number.slice(1);
  }

  // Zimbabwe international format without +
  else if (number.startsWith("263")) {
    number = "+" + number;
  }

  // Validate international format
  if (!/^\+[1-9]\d{7,14}$/.test(number)) {
    throw new Error(
      "Enter a valid phone number with country code, e.g. +263771234567."
    );
  }

  return number;
}

// =====================================
// MEMBER REGISTRATION - EMAIL
// =====================================

async function registerMember(email, password, fullname) {
  const { data, error } = await supabaseClient.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        fullname: fullname.trim()
      }
    }
  });

  if (error) throw error;
  return data;
}

// =====================================
// MEMBER REGISTRATION - PHONE
// NO SMS VERIFICATION
// =====================================

async function registerMemberWithPhone(
  phone,
  password,
  fullname
) {
  const formattedPhone = formatPhoneNumber(phone);

  const { data, error } = await supabaseClient.auth.signUp({
    phone: formattedPhone,
    password,
    options: {
      data: {
        fullname: fullname.trim()
      }
    }
  });

  if (error) throw error;

  return data;
}

// =====================================
// MEMBER LOGIN - EMAIL
// =====================================

async function loginMember(email, password) {
  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

  if (error) throw error;
  return data;
}

// =====================================
// MEMBER LOGIN - PHONE
// =====================================

async function loginMemberWithPhone(phone, password) {
  const formattedPhone = formatPhoneNumber(phone);

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      phone: formattedPhone,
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

  const user = userData.user;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .eq("id", user.id)
    .single();

  if (error) throw error;

  return {
    ...data,
    email: user.email || null,
    phone: data.phone || user.phone || null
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
    throw new Error(
      "Please log in before registering a business."
    );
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
  registerMemberWithPhone,

  loginMember,
  loginMemberWithPhone,

  logoutMember,
  checkLogin,
  getMemberProfile,

  registerAdvertiser,
  getAdvertiserProfile,
  getAdvertiserCampaigns,

  formatPhoneNumber,

  supabaseClient
};
