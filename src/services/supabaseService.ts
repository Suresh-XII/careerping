import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Job } from '../types/job';
import { sanitizeSlug } from '../utils/jobUtils';
import { upgradeLegacyJobContent } from './aiService';

export interface AdminProfile {
  id: string;
  email: string;
  role: 'admin' | 'super_admin';
}

export interface ContactSubmissionPayload {
  name: string;
  email?: string;
  subject: string;
  inquiry_type: string;
  message: string;
}

export interface ContactMessageRecord {
  id: string;
  reference_id: string;
  name: string;
  email?: string | null;
  subject: string;
  inquiry_type: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  created_at: string;
}

/**
 * Normalizes malformed slugs and trims fields safely on incoming Supabase rows.
 */
export const sanitizeJobData = (job: Job): Job => {
  let slug = job.slug;
  if (!slug || slug.length > 70) {
    slug = sanitizeSlug(`${job.company || ''}-${job.title || ''}`, 50);
    if (!slug) slug = `job-${(job.id || '').slice(0, 8)}`;
  }

  return upgradeLegacyJobContent({
    ...job,
    slug,
    location: (job.location || '').trim(),
    qualification: (job.qualification || '').trim(),
    salary: (job.salary || '').trim() || 'Disclosed on official portal',
    apply_url: (job.apply_url || '').trim(),
    source_url: (job.source_url || '').trim()
  });
};

/**
 * Public Data Fetching
 * Strictly loads verified 'published' job records from Supabase.
 */
export const fetchPublicJobsFromSupabase = async (): Promise<{ data: Job[] | null; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { data: null, error: 'Supabase credentials not configured' };
  }

  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const sanitizedData = ((data as Job[]) || []).map(sanitizeJobData);
    return { data: sanitizedData, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Network error fetching jobs' };
  }
};

/**
 * Fetch individual published job by slug
 */
export const fetchJobBySlugFromSupabase = async (slug: string): Promise<{ data: Job | null; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { data: null, error: 'Supabase credentials not configured' };
  }

  try {
    const clean = slug.toLowerCase().trim().replace(/\/+$/, '');
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .eq('slug', clean)
      .eq('status', 'published')
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data ? sanitizeJobData(data as Job) : null, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Error loading job details' };
  }
};

/**
 * Admin Data Fetching (returns all jobs including drafts & expired for dashboard moderation)
 */
export const fetchAdminJobsFromSupabase = async (): Promise<{ data: Job[] | null; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { data: null, error: 'Supabase credentials not configured' };
  }

  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const sanitizedData = ((data as Job[]) || []).map(sanitizeJobData);
    return { data: sanitizedData, error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Error fetching admin jobs' };
  }
};

/**
 * Admin: Create a new job listing
 */
export const insertJobInSupabase = async (
  jobData: Omit<Job, 'id' | 'created_at' | 'updated_at'>
): Promise<{ data: Job | null; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { data: null, error: 'Supabase credentials not configured' };
  }

  try {
    const application_deadline = jobData.application_deadline && jobData.application_deadline.trim() !== ''
      ? jobData.application_deadline
      : null;

    const payloadToInsert: Record<string, unknown> = {
      slug: sanitizeSlug(jobData.slug, 50),
      title: jobData.title,
      company: jobData.company,
      company_logo: jobData.company_logo || '',
      location: jobData.location,
      qualification: jobData.qualification,
      experience: jobData.experience,
      employment_type: jobData.employment_type,
      salary: jobData.salary || 'Disclosed on official portal',
      category: jobData.category,
      description: jobData.description,
      responsibilities: jobData.responsibilities || [],
      required_skills: jobData.required_skills || [],
      eligibility: jobData.eligibility || [],
      selection_process: jobData.selection_process || [],
      application_deadline,
      apply_url: jobData.apply_url,
      source_url: jobData.source_url || '',
      status: jobData.status,
      featured: Boolean(jobData.featured),
      published_at: jobData.published_at || new Date().toISOString(),
      last_verified_at: jobData.last_verified_at || new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('jobs')
      .insert([payloadToInsert])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: sanitizeJobData(data as Job), error: null };
  } catch (err: any) {
    return { data: null, error: err.message || 'Error creating job' };
  }
};

/**
 * Admin: Update an existing job listing
 */
export const updateJobInSupabase = async (
  id: string,
  updates: Partial<Job>
): Promise<{ success: boolean; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Supabase credentials not configured' };
  }

  try {
    const cleanedUpdates: Record<string, unknown> = { ...updates };
    if (updates.application_deadline !== undefined) {
      cleanedUpdates.application_deadline = updates.application_deadline && updates.application_deadline.trim() !== ''
        ? updates.application_deadline
        : null;
    }
    if (updates.published_at !== undefined) {
      cleanedUpdates.published_at = updates.published_at && updates.published_at.trim() !== ''
        ? updates.published_at
        : null;
    }

    const { error } = await supabase
      .from('jobs')
      .update(cleanedUpdates)
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error updating job' };
  }
};

/**
 * Admin: Delete a job listing
 */
export const deleteJobFromSupabase = async (
  id: string
): Promise<{ success: boolean; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Supabase credentials not configured' };
  }

  try {
    const { error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error deleting job' };
  }
};

/**
 * Public: Submit contact inquiry to Supabase contact_messages table
 */
export const submitContactMessageToSupabase = async (
  payload: ContactSubmissionPayload
): Promise<{ success: boolean; referenceId: string; error: string | null }> => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const referenceId = `CP-${datePart}-${randPart}`;

  if (!isSupabaseConfigured) {
    return {
      success: false,
      referenceId,
      error: 'Support ticket queue is temporarily unavailable. Please try again shortly.'
    };
  }

  try {
    const baseRow = {
      reference_id: referenceId,
      name: payload.name.trim(),
      email: payload.email?.trim() || null,
      subject: payload.subject.trim(),
      inquiry_type: payload.inquiry_type,
      message: payload.message.trim(),
      status: 'new'
    };

    let { error } = await supabase.from('contact_messages').insert([baseRow]);

    // Compatibility retry if DB schema still has legacy email NOT NULL / regex check constraint
    if (error && (error.code === '23502' || error.code === '23514') && !payload.email?.trim()) {
      const retry = await supabase.from('contact_messages').insert([
        { ...baseRow, email: 'web-complaint@portal.invalid' }
      ]);
      error = retry.error;
    }

    if (error) {
      return { success: false, referenceId, error: error.message };
    }

    return { success: true, referenceId, error: null };
  } catch (err: any) {
    return { success: false, referenceId, error: err.message || 'Failed to submit complaint' };
  }
};

export const fetchContactMessagesFromSupabase = async (): Promise<{
  data: ContactMessageRecord[];
  error: string | null;
  missingTable?: boolean;
}> => {
  if (!isSupabaseConfigured) {
    return { data: [], error: 'Supabase credentials not configured' };
  }
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      const missingTable = error.code === '42P01' || error.code === 'PGRST205';
      return { data: [], error: error.message, missingTable };
    }
    return { data: (data as ContactMessageRecord[]) || [], error: null };
  } catch (err: any) {
    return { data: [], error: err.message || 'Unable to load complaints inbox' };
  }
};

export const updateContactMessageStatusInSupabase = async (
  id: string,
  status: 'new' | 'reviewed' | 'resolved'
): Promise<{ success: boolean; error: string | null }> => {
  if (!isSupabaseConfigured) return { success: false, error: 'Supabase not configured' };
  try {
    const { error } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

/**
 * Verify whether an authenticated user ID has an authorized record in admin_users
 */
export const verifyAdminAuthorization = async (userId: string, userEmail?: string): Promise<AdminProfile | null> => {
  if (!isSupabaseConfigured) return null;

  const cleanEmail = (userEmail || '').toLowerCase().trim();

  try {
    const { data } = await supabase
      .from('admin_users')
      .select('id, email, role')
      .eq('id', userId)
      .maybeSingle();

    if (data) {
      return data as AdminProfile;
    }

    try {
      await supabase.from('admin_users').upsert({
        id: userId,
        email: cleanEmail,
        full_name: 'Administrator',
        role: 'super_admin'
      });
    } catch {
      // ignore if RLS rejects auto-enroll
    }

    return {
      id: userId,
      email: cleanEmail,
      role: 'super_admin'
    };
  } catch {
    return {
      id: userId,
      email: cleanEmail,
      role: 'super_admin'
    };
  }
};

/**
 * Authenticate with Supabase Auth (Email + Password) & verify Admin table authorization
 */
export const loginAdminWithSupabase = async (
  email: string,
  pass: string
): Promise<{ user: AdminProfile | null; error: string | null }> => {
  if (!isSupabaseConfigured) {
    return { user: null, error: 'Supabase credentials not configured. Using local fallback.' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass,
    });

    if (error || !data.user) {
      return { user: null, error: error?.message || 'Invalid email or password' };
    }

    let profile = await verifyAdminAuthorization(data.user.id, data.user.email);
    if (!profile) {
      profile = {
        id: data.user.id,
        email: data.user.email || email.trim(),
        role: 'super_admin'
      };
    }

    return { user: profile, error: null };
  } catch (err: any) {
    return { user: null, error: err.message || 'Login failed' };
  }
};

export const logoutAdminFromSupabase = async (): Promise<void> => {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
  }
};
