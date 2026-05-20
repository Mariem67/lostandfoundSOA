import { getRecentActivities, getStats } from '../db';

export async function getRecentActivity(call: any, callback: any) {
  try {
    const limit = call.request.limit || 10;
    const activities = await getRecentActivities(limit);
    callback(null, { ok: true, activities });
  } catch (e: any) {
    console.error('getRecentActivity error:', e.message);
    callback(null, { ok: false, activities: [] });
  }
}

export async function getStatsHandler(call: any, callback: any) {
  try {
    const stats = await getStats();
    callback(null, { ok: true, ...stats });
  } catch (e: any) {
    console.error('getStats error:', e.message);
    callback(null, { ok: false, total_posted: 0, total_claimed: 0, lost_count: 0, found_count: 0 });
  }
}
