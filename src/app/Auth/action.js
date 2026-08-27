'use server'

import { createServerSupabaseClient } from '@/utils/supabaseServer'
import { redirect } from 'next/navigation'

export async function login(formData) {
  const email = formData.get('email')?.toString().trim();
  const password = formData.get('password')?.toString();

  if (!email || !password) {
    return { error: "Please enter both your email address and password." };
  }

  const supabase = await createServerSupabaseClient();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData?.user) {
    return { error: "Invalid email or password. Please check your credentials and try again." };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single();

  if (profileError || !profile) {
    console.error(`Profile fetch failed for user ${authData.user.id}:`, profileError?.message);
    return { error: "We couldn't verify your account permissions. Please contact system support." };
  }

  if (profile.role !== 'INV Administrator') {
    await supabase.auth.signOut();
    return { error: "Access Denied: This portal is restricted exclusively to Inventory Administrators." };
  }

  redirect('/Inventory/dashboard');
}