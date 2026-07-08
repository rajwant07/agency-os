import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.NEW_OWNER_EMAIL;
const password = process.env.NEW_OWNER_PASSWORD;
const fullName = process.env.NEW_OWNER_FULL_NAME ?? "Agency Owner";

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing Supabase environment variables.");
}

if (!email || !password) {
  throw new Error("Missing NEW_OWNER_EMAIL or NEW_OWNER_PASSWORD.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

async function createOrReuseAuthUser() {
  const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    throw listError;
  }

  const existing = existingUsers.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName
      }
    });

    if (updateError) {
      throw updateError;
    }

    return { userId: existing.id, reused: true };
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName
    }
  });

  if (error || !data.user) {
    throw error ?? new Error("Supabase did not return a user.");
  }

  return { userId: data.user.id, reused: false };
}

async function upsertProfile(userId) {
  const primaryProfile = {
    id: userId,
    email,
    full_name: fullName,
    role: "owner"
  };

  const primaryResult = await supabase.from("profiles").upsert(primaryProfile, { onConflict: "id" });
  if (!primaryResult.error) {
    return { mode: "id" };
  }

  const fallbackProfile = {
    id: userId,
    auth_user_id: userId,
    email,
    full_name: fullName,
    role: "owner"
  };

  const fallbackResult = await supabase.from("profiles").upsert(fallbackProfile, { onConflict: "id" });
  if (!fallbackResult.error) {
    return { mode: "id+auth_user_id" };
  }

  throw new Error(
    `Failed to upsert profile. Primary: ${primaryResult.error.message}. Fallback: ${fallbackResult.error.message}.`
  );
}

const { userId, reused } = await createOrReuseAuthUser();
const profile = await upsertProfile(userId);

console.log(
  JSON.stringify(
    {
      ok: true,
      email,
      password,
      full_name: fullName,
      role: "owner",
      user_id: userId,
      reused_existing_auth_user: reused,
      profile_mode: profile.mode
    },
    null,
    2
  )
);
