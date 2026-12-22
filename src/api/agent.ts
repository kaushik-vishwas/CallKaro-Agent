import {apiRequest} from './client';
import {toClientOnboardingLink} from '../config/env';
import type {
  ReceiverCredentials,
  ReceiverListItem,
  ReceiverProfile,
  ReceiverStatus,
} from '../data/mockReceivers';

export type Agent = {
  id: string;
  email: string;
  name: string;
  phone: string;
  agentCode: string;
  avatarUrl: string;
};

export type ReceiverStats = {
  total: number;
  active: number;
  totalCalls: number;
  totalEarnings: number;
  stats: Array<{id: string; label: string; value: string}>;
};

export type CreatedReceiverResult = {
  receiver: ReceiverProfile & {statusKey?: string; onboardingLink?: string};
  onboardingLink: string;
};

export async function loginAgent(email: string, password: string) {
  return apiRequest<{token: string; agent: Agent}>('/agent/login', {
    method: 'POST',
    body: JSON.stringify({email, password}),
  });
}

/** Per-minute call rate for a receiver category, set by admin (Call Rates tab). */
export type AgentCallRate = {
  level: number;
  label: string;
  coinsPerMinute: number;
  receiverSharePerMinute: number;
};

export async function fetchCallRates() {
  return apiRequest<{rates: AgentCallRate[]}>('/agent/call-rates');
}

export async function fetchAgentMe() {
  return apiRequest<{agent: Agent}>('/agent/me');
}

export async function updateAgentProfile(payload: {
  name?: string;
  phone?: string;
  avatarUrl?: string;
}) {
  return apiRequest<{agent: Agent}>('/agent/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}


export async function createReceiver(payload: {
  name: string;
  /** YYYY-MM-DD. The backend derives age from it. */
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  asDraft?: boolean;
}) {
  const result = await apiRequest<CreatedReceiverResult>('/agent/receivers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const onboardingLink = toClientOnboardingLink(result.onboardingLink);
  return {
    ...result,
    onboardingLink,
    receiver: {
      ...result.receiver,
      onboardingLink,
    },
  };
}

export async function listReceivers(params?: {
  status?: ReceiverStatus | 'All';
  q?: string;
}) {
  const search = new URLSearchParams();
  if (params?.status && params.status !== 'All') {
    search.set('status', params.status);
  }
  if (params?.q) search.set('q', params.q);
  const qs = search.toString();
  return apiRequest<{receivers: ReceiverListItem[]}>(
    `/agent/receivers${qs ? `?${qs}` : ''}`,
  );
}

export async function listPendingApprovals() {
  return apiRequest<{
    pending: Array<{
      id: string;
      name: string;
      photoCount: number;
      submittedAgo: string;
    }>;
  }>('/agent/receivers/pending');
}

export async function fetchReceiverStats() {
  return apiRequest<ReceiverStats>('/agent/receivers/stats');
}

export type AgentAnalytics = {
  stats: Array<{id: string; label: string; value: string}>;
  monthlyTrend: Array<{month: string; value: number}>;
  topPerformers: ReceiverListItem[];
};

export async function fetchAgentAnalytics() {
  return apiRequest<{analytics: AgentAnalytics}>('/agent/analytics');
}

export async function uploadAgentPhoto(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest<{
    url: string;
    key: string;
    size: number;
    storageUrl?: string;
  }>('/uploads/photo', {
    method: 'POST',
    body: formData,
  });
}

export async function uploadAgentVideo(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest<{
    url: string;
    key: string;
    size: number;
    storageUrl?: string;
  }>('/uploads/video', {
    method: 'POST',
    body: formData,
  });
}

export async function fetchReceiver(id: string) {
  const result = await apiRequest<{
    receiver: ReceiverProfile & {onboardingLink?: string};
  }>(`/agent/receivers/${id}`);

  if (result.receiver?.onboardingLink) {
    return {
      ...result,
      receiver: {
        ...result.receiver,
        onboardingLink: toClientOnboardingLink(result.receiver.onboardingLink),
      },
    };
  }
  return result;
}

export async function listCredentialReceivers() {
  return apiRequest<{receivers: ReceiverListItem[]}>(
    '/agent/receivers/credentials',
  );
}

export async function fetchReceiverCredentials(id: string) {
  return apiRequest<ReceiverCredentials & {id: string; name: string}>(
    `/agent/receivers/${id}/credentials`,
  );
}

export async function submitReceiverForReview(id: string) {
  return apiRequest<{receiver: ReceiverProfile}>(
    `/agent/receivers/${id}/submit-for-review`,
    {method: 'POST', body: JSON.stringify({})},
  );
}

/** Agent approval (step 1 of 2). The agent must set the level (1-3). Admin approval follows. */
export async function approveReceiverByAgent(id: string, level: number) {
  return apiRequest<{receiver: ReceiverProfile}>(
    `/agent/receivers/${id}/approve`,
    {method: 'POST', body: JSON.stringify({level})},
  );
}

export async function rejectReceiverByAgent(id: string, reason: string) {
  return apiRequest<{receiver: ReceiverProfile}>(
    `/agent/receivers/${id}/reject`,
    {method: 'POST', body: JSON.stringify({reason})},
  );
}

export async function updateReceiverProxyProfile(
  id: string,
  payload: {
    enabled: boolean;
    name: string;
    bio?: string;
    photos: string[];
    videoUrl?: string;
    videoThumb?: string;
  },
) {
  return apiRequest<{receiver: ReceiverProfile}>(
    `/agent/receivers/${id}/proxy-profile`,
    {method: 'PATCH', body: JSON.stringify(payload)},
  );
}
