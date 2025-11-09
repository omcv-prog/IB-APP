import { supabase, isSupabaseConfigured } from './supabase';

export type Module = {
  id: string;
  slug: string;
  title: string;
  order_index: number;
};

export type Submodule = {
  id: string;
  module_id: string;
  slug: string;
  title: string;
  order_index: number;
  xp_required: number;
};

async function ensureSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Provide EXPO_PUBLIC_SUPABASE_URL and key.');
  }
}

export async function fetchModules(): Promise<Module[]> {
  await ensureSupabase();
  const { data, error } = await supabase
    .from('modules')
    .select('id, slug, title, order_index')
    .order('order_index', { ascending: true });
  if (error) {
    throw error;
  }
  return data ?? [];
}

export async function fetchSubmodules(moduleId: string): Promise<Submodule[]> {
  await ensureSupabase();
  const { data, error } = await supabase
    .from('submodules')
    .select('id, module_id, slug, title, order_index, xp_required')
    .eq('module_id', moduleId)
    .order('order_index', { ascending: true });
  if (error) {
    throw error;
  }
  return data ?? [];
}

export async function upsertModule(payload: Partial<Module>) {
  await ensureSupabase();
  const { error } = await supabase.from('modules').upsert(payload).select().maybeSingle();
  if (error) {
    throw error;
  }
}

export async function upsertSubmodule(payload: Partial<Submodule>) {
  await ensureSupabase();
  const { error } = await supabase.from('submodules').upsert(payload).select().maybeSingle();
  if (error) {
    throw error;
  }
}

export async function deleteSubmodule(id: string) {
  await ensureSupabase();
  const { error } = await supabase.from('submodules').delete().eq('id', id);
  if (error) {
    throw error;
  }
}
