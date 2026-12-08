import { User, Profile } from '../models/index.js';

export const PROFILE_STATUSES = ['pending', 'approved', 'rejected'];

export const PENDING_APPROVAL_MESSAGE = 'Your account is pending admin approval';
export const REJECTED_ACCOUNT_MESSAGE = 'Your account was rejected by an admin';
export const TALENT_WRITE_FORBIDDEN_MESSAGE = 'Direct profile and portfolio updates are admin-only. Approved talent submit text changes with PUT /api/profiles/me; those stay pending until an admin approves them.';
export const TALENT_FEATURE_MESSAGE = 'This action is not available for talent accounts';
export const TALENT_UPLOAD_MESSAGE = 'Uploads are not available for talent accounts';

export function statusToAccount(profileStatus) {
  if (profileStatus === 'approved') return 'active';
  if (profileStatus === 'rejected') return 'rejected';
  return 'pending';
}

export function approvalError(accountStatus) {
  if (accountStatus === 'rejected') {
    return {
      status: 403,
      body: {
        error: REJECTED_ACCOUNT_MESSAGE,
        code: 'account_rejected',
        accountStatus: 'rejected',
      },
    };
  }
  return {
    status: 403,
    body: {
      error: PENDING_APPROVAL_MESSAGE,
      code: 'pending_approval',
      accountStatus: 'pending',
    },
  };
}

export async function resolveAccountStatus(user) {
  if (!user) return 'pending';
  if (user.role === 'admin') return 'active';
  if (user.accountStatus === 'active' || user.accountStatus === 'pending' || user.accountStatus === 'rejected') {
    return user.accountStatus;
  }
  const profile = await Profile.findOne({ userId: user._id || user.id }).select('status').lean();
  return statusToAccount(profile?.status);
}

export async function syncUserAccountStatus(userId, profileStatus) {
  if (!userId || !PROFILE_STATUSES.includes(profileStatus)) return;
  await User.updateOne(
    { _id: userId, role: { $ne: 'admin' } },
    { $set: { accountStatus: statusToAccount(profileStatus) } }
  );
}

/** Fill accountStatus only where it was never stored, so existing approved talent keep access. */
export async function backfillAccountStatuses() {
  const users = await User.find({
    $or: [{ accountStatus: { $exists: false } }, { accountStatus: null }],
  }).select('_id role');

  for (const user of users) {
    let accountStatus = 'active';
    if (user.role !== 'admin') {
      const profile = await Profile.findOne({ userId: user._id }).select('status').lean();
      accountStatus = statusToAccount(profile?.status);
    }
    await User.updateOne({ _id: user._id }, { $set: { accountStatus } });
  }
}
