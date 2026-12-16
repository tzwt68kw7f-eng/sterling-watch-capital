
(function () {
  "use strict";

  const SUPABASE_URL = "https://nfeyyzhorinkhesxwpdp.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_HNHgB0Ilaw4A6Onpm7kiSA_oSpUt93a";

  if (!window.supabase) {
    console.error("Supabase library did not load.");
    return;
  }

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  function formatPhoneNumber(phone) {
    let value = String(phone || "").replace(/[\s()-]/g, "");

    if (value.startsWith("00")) value = "+" + value.slice(2);
    else if (value.startsWith("0")) value = "+263" + value.slice(1);
    else if (value.startsWith("263")) value = "+" + value;

    if (!/^\+[1-9]\d{7,14}$/.test(value)) {
      throw new Error("Enter a valid phone number.");
    }

    return value;
  }

  async function registerMember(email, password, fullName, phone) {
    const { data, error } = await supabaseClient.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone ? formatPhoneNumber(phone) : null
        }
      }
    });

    if (error) throw error;
    return data;
  }

  async function loginMember(email, password) {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email: email.trim(),
        password
      });

    if (error) throw error;
    return data;
  }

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
    const { data: authData, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError) throw authError;

    const user = authData.user;
    if (!user) return null;

    const { data, error } = await supabaseClient
      .from("profiles")
      .select("id, full_name, phone, created_at")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    return {
      ...(data || {}),
      full_name:
        data?.full_name ||
        user.user_metadata?.full_name ||
        "Member",
      phone:
        data?.phone ||
        user.user_metadata?.phone ||
        "",
      email: user.email || ""
    };
  }

  async function registerAdvertiser(
    businessName,
    contactName,
    email,
    category
  ) {
    const { data: authData, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError) throw authError;
    if (!authData.user) throw new Error("Please log in first.");

    const user = authData.user;

    if (!businessName.trim()) {
      throw new Error("Enter your business name.");
    }

    const { data: existing, error: existingError } =
      await supabaseClient
        .from("advertisers")
        .select("id, status")
        .eq("user_id", user.id)
        .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
      throw new Error(
        "You already have an advertiser application. Status: " +
        existing.status
      );
    }

    const { data, error } = await supabaseClient
      .from("advertisers")
      .insert({
        user_id: user.id,
        business_name: businessName.trim(),
        contact_name: contactName.trim(),
        email: email.trim(),
        category: category.trim(),
        status: "pending"
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function getAdvertiserProfile() {
    const { data: authData, error: authError } =
      await supabaseClient.auth.getUser();

    if (authError) throw authError;
    if (!authData.user) return null;

    const { data, error } = await supabaseClient
      .from("advertisers")
      .select("*")
      .eq("user_id", authData.user.id)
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
      .eq("advertiser_id", advertiser.id);

    if (error) throw error;
    return data || [];
  }

  async function getAdminStatus() {
    const { data, error } =
      await supabaseClient.auth.getUser();

    if (error) throw error;

    const user = data.user;

    return {
      isAdmin: !!user &&
        user.app_metadata?.role === "admin",
      user
    };
  }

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
      throw new Error("Invalid table selection.");
    }

    const { data, error } = await supabaseClient
      .from(tableName)
      .select("*")
      .limit(100);

    if (error) throw error;
    return data || [];
  }

  window.SterlingAuth = {
    supabaseClient,
    registerMember,
    loginMember,
    loginMemberWithPhone,
    logoutMember,
    checkLogin,
    getMemberProfile,
    registerAdvertiser,
    getAdvertiserProfile,
    getAdvertiserCampaigns,
    getAdminStatus,
    getAdminRecords
  };

  console.log("Sterling Watch Capital application loaded.");
})();
