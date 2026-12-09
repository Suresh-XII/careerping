import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Job, JobStatus } from '../types/job';
import { INITIAL_JOBS } from '../data/mockJobs';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchPublicJobsFromSupabase,
  fetchAdminJobsFromSupabase,
  insertJobInSupabase,
  updateJobInSupabase,
  deleteJobFromSupabase,
  loginAdminWithSupabase,
  logoutAdminFromSupabase,
  verifyAdminAuthorization,
  sanitizeJobData,
  AdminProfile
} from '../services/supabaseService';
import { isJobDeadlinePassed, isVerifiedPublicApplyUrl, sanitizeSlug } from '../utils/jobUtils';

interface JobContextType {
  jobs: Job[];
  currentUser: AdminProfile | null;
  isLiveSupabase: boolean;
  isLoading: boolean;
  loginAsAdmin: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  getJobBySlug: (slug: string) => Job | undefined;
  addJob: (jobData: Omit<Job, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; job?: Job; error?: string }>;
  updateJob: (id: string, updates: Partial<Job>) => Promise<{ success: boolean; error?: string }>;
  deleteJob: (id: string) => Promise<{ success: boolean; error?: string }>;
  togglePublishStatus: (id: string) => Promise<void>;
  markExpired: (id: string, autoDelete?: boolean) => Promise<void>;
  purgeExpiredJobs: () => Promise<number>;
  checkDuplicate: (sourceUrl?: string, company?: string, title?: string) => Job | undefined;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

const LEGACY_STORAGE_KEY = 'careerping_jobs_v1';
const STORAGE_KEY = 'careerping_jobs_v2';
const AUTH_KEY = 'careerping_auth_admin';

export const JobProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [jobs, setJobs] = useState<Job[]>(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .filter((j: Job) => j.status === 'published' && isVerifiedPublicApplyUrl(j.apply_url))
            .map(sanitizeJobData)
            .map((j: Job) =>
              isJobDeadlinePassed(j.application_deadline)
                ? { ...j, status: 'expired' as JobStatus }
                : j
            );
        }
      }
    } catch {
      // Ignore storage read failures
    }
    return isSupabaseConfigured ? [] : INITIAL_JOBS;
  });

  const [currentUser, setCurrentUser] = useState<AdminProfile | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  const loadJobs = useCallback(async (isAdmin: boolean) => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      if (isAdmin) {
        const { data } = await fetchAdminJobsFromSupabase();
        if (data) {
          const sanitized = data.map(sanitizeJobData);
          setJobs(sanitized);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
        }
      } else {
        const { data } = await fetchPublicJobsFromSupabase();
        if (data) {
          // Only verified published non-aggregator records from Supabase; auto-flag passed deadlines as expired
          const normalized = data
            .filter(j => j.status === 'published' && isVerifiedPublicApplyUrl(j.apply_url))
            .map(sanitizeJobData)
            .map(j =>
              isJobDeadlinePassed(j.application_deadline)
                ? { ...j, status: 'expired' as JobStatus }
                : j
            );
          setJobs(normalized);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        }
      }
    } catch (e) {
      console.warn('Could not sync with Supabase, using local cache:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (session?.user) {
          const profile = await verifyAdminAuthorization(session.user.id, session.user.email);
          if (profile) {
            setCurrentUser(profile);
            localStorage.setItem(AUTH_KEY, JSON.stringify(profile));
            loadJobs(true);
            return;
          }
        }
        loadJobs(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const profile = await verifyAdminAuthorization(session.user.id, session.user.email);
          if (profile) {
            setCurrentUser(profile);
            localStorage.setItem(AUTH_KEY, JSON.stringify(profile));
            loadJobs(true);
            return;
          }
        }
        setCurrentUser(null);
        localStorage.removeItem(AUTH_KEY);
        loadJobs(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [loadJobs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch (e) {
      console.error('Failed to persist jobs:', e);
    }
  }, [jobs]);

  const loginAsAdmin = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured && password) {
      const { user, error } = await loginAdminWithSupabase(email, password);
      if (error || !user) {
        return { success: false, error: error || 'Authentication failed' };
      }
      setCurrentUser(user);
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      await loadJobs(true);
      return { success: true };
    }

    const adminUser: AdminProfile = {
      id: 'admin-uuid-001',
      email: email.trim().toLowerCase(),
      role: 'admin'
    };
    setCurrentUser(adminUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(adminUser));
    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      await logoutAdminFromSupabase();
    }
    setCurrentUser(null);
    localStorage.removeItem(AUTH_KEY);
    await loadJobs(false);
  };

  const getJobBySlug = (slug: string) => {
    const cleanSlug = slug.toLowerCase().trim().replace(/\/+$/, '');
    const found = jobs.find((j) => j.slug.toLowerCase() === cleanSlug);
    if (!found) return undefined;
    // Draft listings are never accessible publicly
    if (found.status === 'draft' && !currentUser) {
      return undefined;
    }
    return isJobDeadlinePassed(found.application_deadline)
      ? { ...found, status: 'expired' as JobStatus }
      : found;
  };

  const checkDuplicate = (sourceUrl?: string, company?: string, title?: string): Job | undefined => {
    if (sourceUrl && sourceUrl.trim() !== '') {
      const cleanUrl = sourceUrl.trim().toLowerCase();
      const match = jobs.find(j => j.source_url && j.source_url.toLowerCase() === cleanUrl);
      if (match) return match;
    }

    if (company && title) {
      const cleanCompany = company.trim().toLowerCase();
      const cleanTitle = title.trim().toLowerCase();
      const match = jobs.find(
        j => j.company.toLowerCase() === cleanCompany && j.title.toLowerCase() === cleanTitle
      );
      if (match) return match;
    }

    return undefined;
  };

  const addJob = async (jobData: Omit<Job, 'id' | 'created_at' | 'updated_at'>) => {
    let finalSlug = sanitizeSlug(jobData.slug || `${jobData.company}-${jobData.title}`, 50);
    if (!finalSlug) finalSlug = `job-${Date.now().toString().slice(-6)}`;

    const existingSlug = jobs.find(j => j.slug === finalSlug);
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const now = new Date().toISOString();
    const newJob: Job = {
      ...jobData,
      id: crypto.randomUUID ? crypto.randomUUID() : `job-${Date.now()}`,
      slug: finalSlug,
      published_at: jobData.status === 'published' ? now : '',
      created_at: now,
      updated_at: now,
      last_verified_at: jobData.last_verified_at || now,
    };

    if (isSupabaseConfigured) {
      const { data, error } = await insertJobInSupabase(newJob);
      if (error) {
        return { success: false, error };
      }
      if (data) {
        setJobs(prev => [data, ...prev]);
        return { success: true, job: data };
      }
    }

    setJobs(prev => [newJob, ...prev]);
    return { success: true, job: newJob };
  };

  const updateJob = async (id: string, updates: Partial<Job>) => {
    const now = new Date().toISOString();

    if (isSupabaseConfigured) {
      const { success, error } = await updateJobInSupabase(id, {
        ...updates,
        updated_at: now
      });
      if (!success) {
        return { success: false, error: error || 'Failed to update job in Supabase' };
      }
    }

    setJobs(prev =>
      prev.map(j => {
        if (j.id === id) {
          const published_at =
            updates.status === 'published' && !j.published_at
              ? now
              : updates.published_at ?? j.published_at;

          return {
            ...j,
            ...updates,
            published_at,
            updated_at: now,
            slug: updates.slug || j.slug
          };
        }
        return j;
      })
    );
    return { success: true };
  };

  const deleteJob = async (id: string) => {
    if (isSupabaseConfigured) {
      await deleteJobFromSupabase(id);
    }
    setJobs(prev => prev.filter(j => j.id !== id));
    return { success: true };
  };

  const togglePublishStatus = async (id: string) => {
    const job = jobs.find(j => j.id === id);
    if (!job) return;

    const nextStatus: JobStatus = job.status === 'published' ? 'draft' : 'published';
    const now = new Date().toISOString();
    const published_at = nextStatus === 'published' ? (job.published_at || now) : job.published_at;

    await updateJob(id, {
      status: nextStatus,
      published_at
    });
  };

  const markExpired = async (id: string, autoDelete: boolean = true) => {
    if (autoDelete) {
      await deleteJob(id);
    } else {
      await updateJob(id, { status: 'expired' });
    }
  };

  const purgeExpiredJobs = async (): Promise<number> => {
    const expired = jobs.filter(j => j.status === 'expired' || isJobDeadlinePassed(j.application_deadline));
    for (const j of expired) {
      await deleteJob(j.id);
    }
    return expired.length;
  };

  return (
    <JobContext.Provider
      value={{
        jobs,
        currentUser,
        isLiveSupabase: isSupabaseConfigured,
        isLoading,
        loginAsAdmin,
        logout,
        getJobBySlug,
        addJob,
        updateJob,
        deleteJob,
        togglePublishStatus,
        markExpired,
        purgeExpiredJobs,
        checkDuplicate,
      }}
    >
      {children}
    </JobContext.Provider>
  );
};

export const useJobs = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};
