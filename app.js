
const SUPABASE_URL = "https://nfeyyzhorinkhesxwpdp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

function formatPhoneNumber(phone) {
  let number = String(phone || "").trim().replace(/[\s\-()]/g, "");

  if (number.startsWith("00")) number = "+" + number.slice(2);
  if (number.startsWith("0")) number = "+263" + number.slice(1);
  else if (number.startsWith("263")) number = "+" + number;

  if (!/^\+[1-9]\d{7,14}$/.test(number)) {
    throw new Error("Enter a valid international phone number.");
  }

  return number;
}

async function registerMember(email, password, fullname) {
  const { data, error } = await supabaseClient.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { fullname: fullname.trim() } }
  });
  if (error) throw error;
  return data;
}

async function registerMemberWithPhone(phone, password, fullname) {
  const { data, error } = await supabaseClient.auth.signUp({
    phone: formatPhoneNumber(phone),
    password,
    options: { data: { fullname: fullname.trim() } }
  });
  if (error) throw error;
  return data;
}

async function loginMember(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });
  if (error) throw error;
  return data;
}

async function loginMemberWithPhone(phone, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    phone: formatPhoneNumber(phone),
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
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) throw error;
  return data.session;
}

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

async function registerAdvertiser(businessName, contactName, email, category) {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please log in first.");

  const user = userData.user;

  const { data: existing, error: checkError } = await supabaseClient
    .from("advertisers")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (checkError) throw checkError;
  if (existing) throw new Error("Advertiser registration already exists.");

  const { data, error } = await supabaseClient
    .from("advertisers")
    .insert({
      user_id: user.id,
      business_name: businessName,
      contact_name: contactName,
      email,
      category,
      status: "pending"
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function getAdvertiserProfile() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error("Please log in first.");

  const { data, error } = await supabaseClient
    .from("advertisers")
    .select("*")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function getAdvertiserCampaigns() {
  const advertiser = await getAdvertiserProfile();
  if (!advertiser) return [];

  const { data, error } = await supabaseClient
    .from("campaigns")
    .select("*")
    .eq("advertiser_id", advertiser.id)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// ADMIN VERIFICATION

async function getAdminStatus() {
  const { data, error } = await supabaseClient.auth.getUser();
  if (error) throw error;

  const user = data.user;

  return {
    isAdmin: !!user && user.app_metadata?.role === "admin",
    user
  };
}

// ADMIN TABLE READING

const ADMIN_TABLES = [
  "profiles",
  "advertisers",
  "campaigns",
  "campaign_videos",
  "advertiser_payments",
  "membership_plans",
  "memberships",
  "membership_payments",
  "reward_fund_allocations",
  "reward_ledger",
  "video_tasks",
  "video_completions",
  "referrals",
  "withdrawal_requests",
  "host_settings"
];

async function getAdminRecords(tableName) {
  const admin = await getAdminStatus();

  if (!admin.isAdmin) {
    throw new Error("Administrator access required.");
  }

  if (!ADMIN_TABLES.includes(tableName)) {
    throw new Error("Invalid database section.");
  }

  const { data, error } = await supabaseClient
    .from(tableName)
    .select("*")
    .limit(100);

  if (error) throw error;
  return data || [];
}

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
  getAdminStatus,
  getAdminRecords,
  ADMIN_TABLES,
  formatPhoneNumber,
  supabaseClient
};
