export const ClaimedStatus = {
  NOT_STARTED: 'not_started',
  ONGOING: 'ongoing',
  DELAYED: 'delayed',
  COMPLETED: 'completed',
  UNKNOWN: 'unknown'
};

export const CLAIMED_STATUS_VALUES = Object.values(ClaimedStatus);

export const VoteType = {
  FULFILLED: 'fulfilled',
  NOT_FULFILLED: 'not_fulfilled',
  UNSURE: 'unsure'
};

export const VOTE_TYPE_VALUES = Object.values(VoteType);

export const UserRole = {
  CITIZEN: 'citizen',
  ADMIN: 'admin'
};

export const USER_ROLE_VALUES = Object.values(UserRole);

export const ScrapeJobStatus = {
  PENDING: 'pending',
  AUTO_APPROVED: 'auto_approved',
  PARTIALLY_APPROVED: 'partially_approved',
  REJECTED: 'rejected',
  FAILED: 'failed'
};

export const SCRAPE_JOB_STATUS_VALUES = Object.values(ScrapeJobStatus);

export const EntryStatus = {
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
  FLAGGED: 'flagged'
};

export const ENTRY_STATUS_VALUES = Object.values(EntryStatus);
