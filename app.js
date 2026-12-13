
const SUPABASE_URL = "https://nfeyyzhorinkhesxwpdp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// =====================================
// PHONE NUMBER FORMATTING
// =====================================

function formatPhoneNumber(phone) {
  let number = String(phone || "")
    .trim()
    .replace(/[\s\-()]/g, "");

  if (number.startsWith("00")) {
    number = "+" + number.slice(2);
  } else if (number.startsWith("0")) {
    number = "+263" + number.slice(1);
  } else if (number.startsWith("263")) {
    number = "+" + number;
  }

  if (!/^\+[1-9]\d{7,14}$/.test(number)) {
    throw new Error("Enter a valid international phone number.");
  }

  return number;
}

// =====================================
// MEMBER REGISTRATION
// =====================================

async function registerMember(email, password, fullname, phone) {
  if (!fullname || !email || !password) {
    throw new Error("Complete all required registration fields.");
  }

  const metadata = {
    full_name: fullname.trim(),
    fullname: fullname.trim(),
    phone: phone ? formatPhoneNumber(phone) : null
  };

  const { data, error } = await supabaseClient.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: metadata
    }
  });

  if (error) throw error;

  return data;
}

// =====================================
// PHONE REGISTRATION
// =====================================

async function registerMemberWithPhone(phone, password, fullname) {
  const formattedPhone = formatPhoneNumber(phone);

  const { data, error } = await supabaseClient.auth.signUp({
    phone: formattedPhone,
    password,
    options: {
      data: {
        full_name: fullname.trim(),
        fullname: fullname.trim(),
        phone: formattedPhone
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
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });

  if (error) throw error;

  return data;
}

// =====================================
// PHONE LOGIN
// =====================================

async function loginMemberWithPhone(phone, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    phone: formatPhoneNumber(phone),
    password
  });

  if (error) throw error;

  return data;
}

// =====================================
// LOGOUT
// =====================================

async function logoutMember() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) throw error;
}

// =====================================
// CHECK LOGIN SESSION
// =====================================

async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) throw error;

  return data.session;
}

// =====================================
// MEMBER PROFILE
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
    .maybeSingle();

  if (error) throw error;

  return {
    ...(data || {}),
    id: user.id,
    full_name:
      data?.full_name ||
      user.user_metadata?.full_name ||
      user.user_metadata?.fullname ||
      "Member",
    email: user.email || null,
    phone:
      data?.phone ||
      user.user_metadata?.phone ||
      user.phone ||
      null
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

  if (!userData.user) {
    throw new Error("Please log in first.");
  }

  if (!businessName || !contactName || !email || !category) {
    throw new Error("Complete all advertiser registration fields.");
  }

  const user = userData.user;

  const { data: existing, error: checkError } =
    await supabaseClient
      .from("advertisers")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

  if (checkError) throw checkError;

  if (existing) {
    throw new Error("Advertiser registration already exists.");
  }

  const { data, error } = await supabaseClient
    .from("advertisers")
    .insert({
      user_id: user.id,
      business_name: businessName.trim(),
      contact_name: contactName.trim(),
      email: email.trim().toLowerCase(),
      category: category.trim(),
      status: "pending"
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// GET ADVERTISER PROFILE
// =====================================

async function getAdvertiserProfile() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) {
    throw new Error("Please log in first.");
  }

  const { data, error } = await supabaseClient
    .from("advertisers")
    .select("*")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// =====================================
// GET ADVERTISER CAMPAIGNS
// =====================================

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

// =====================================
// ADMIN VERIFICATION
// =====================================

async function getAdminStatus() {
  const { data: sessionData, error: sessionError } =
    await supabaseClient.auth.getSession();

  if (sessionError) throw sessionError;

  if (!sessionData.session) {
    return {
      isAdmin: false,
      user: null
    };
  }

  const { data, error } =
    await supabaseClient.auth.getUser();

  if (error) throw error;

  const user = data.user;

  const isAdmin =
    !!user &&
    user.app_metadata?.role === "admin";

  return {
    isAdmin,
    user
  };
}

// =====================================
// ADMIN TABLES
// =====================================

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

// =====================================
// ADMIN RECORD RETRIEVAL
// =====================================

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

// =====================================
// EXPORT APPLICATION FUNCTIONS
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
  getAdminStatus,
  getAdminRecords,
  ADMIN_TABLES,
  formatPhoneNumber,
  supabaseClient
};
