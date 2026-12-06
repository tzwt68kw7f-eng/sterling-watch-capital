
async function registerAdvertiser(businessName, contactName, email, category) {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) throw userError;

  const user = userData.user;
  if (!user) throw new Error("Please log in first.");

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
