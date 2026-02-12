import { supabase } from './supabase';

// TTL Configuration (in days)
const TTL_CONFIG = {
  OLD_TRANSACTIONS: 90,      // Keep transactions for 90 days
  INACTIVE_WATCHLIST: 180,   // Remove watchlist items not viewed in 180 days
  CLOSED_POSITIONS: 30,      // Keep closed positions for 30 days
  SESSION_DATA: 7,           // Clear old session data after 7 days
};

// Clean old transactions
export async function cleanOldTransactions() {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - TTL_CONFIG.OLD_TRANSACTIONS);

  try {
    const { error } = await supabase
      .from('Transaction')
      .delete()
      .lt('timestamp', cutoffDate.toISOString());

    if (error) throw error;
    return { success: true, message: 'Old transactions cleaned' };
  } catch (error) {
    console.error('Error cleaning transactions:', error);
    return { success: false, message: 'Failed to clean transactions' };
  }
}

// Clean inactive watchlist items
export async function cleanInactiveWatchlist() {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - TTL_CONFIG.INACTIVE_WATCHLIST);

  try {
    const { error } = await supabase
      .from('Watchlist')
      .delete()
      .lt('createdAt', cutoffDate.toISOString());

    if (error) throw error;
    return { success: true, message: 'Inactive watchlist items cleaned' };
  } catch (error) {
    console.error('Error cleaning watchlist:', error);
    return { success: false, message: 'Failed to clean watchlist' };
  }
}

// Archive and clean closed positions
export async function archiveClosedPositions() {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - TTL_CONFIG.CLOSED_POSITIONS);

  try {
    // Get positions with quantity 0 (closed positions)
    const { data: closedPositions, error: fetchError } = await supabase
      .from('Position')
      .select('*')
      .eq('quantity', 0)
      .lt('updatedAt', cutoffDate.toISOString());

    if (fetchError) throw fetchError;

    if (closedPositions && closedPositions.length > 0) {
      // Delete closed positions
      const { error: deleteError } = await supabase
        .from('Position')
        .delete()
        .eq('quantity', 0)
        .lt('updatedAt', cutoffDate.toISOString());

      if (deleteError) throw deleteError;
    }

    return { success: true, message: 'Closed positions archived' };
  } catch (error) {
    console.error('Error archiving positions:', error);
    return { success: false, message: 'Failed to archive positions' };
  }
}

// Update user last active timestamp
export async function updateUserActivity(userId: string) {
  try {
    const { error } = await supabase
      .from('User')
      .update({ 
        lastLogin: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating user activity:', error);
    return false;
  }
}

// Run all cleanup tasks
export async function runDataCleanup() {
  console.log('Starting data cleanup...');
  
  const results = await Promise.all([
    cleanOldTransactions(),
    cleanInactiveWatchlist(),
    archiveClosedPositions(),
  ]);

  console.log('Cleanup results:', results);
  return results;
}

// Add stock to watchlist with timestamp
export async function addToWatchlist(userId: string, symbol: string) {
  try {
    // Check if already exists
    const { data: existing } = await supabase
      .from('Watchlist')
      .select('id')
      .eq('userId', userId)
      .eq('symbol', symbol)
      .single();

    if (existing) {
      // Update timestamp
      const { error } = await supabase
        .from('Watchlist')
        .update({ 
          updatedAt: new Date().toISOString()
        })
        .eq('id', existing.id);

      if (error) throw error;
      return { success: true, message: 'Watchlist updated' };
    }

    // Add new
    const { error } = await supabase
      .from('Watchlist')
      .insert([{
        userId,
        symbol,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }]);

    if (error) throw error;
    return { success: true, message: 'Added to watchlist' };
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    return { success: false, message: 'Failed to add to watchlist' };
  }
}

// Remove from watchlist
export async function removeFromWatchlist(userId: string, symbol: string) {
  try {
    const { error } = await supabase
      .from('Watchlist')
      .delete()
      .eq('userId', userId)
      .eq('symbol', symbol);

    if (error) throw error;
    return { success: true, message: 'Removed from watchlist' };
  } catch (error) {
    console.error('Error removing from watchlist:', error);
    return { success: false, message: 'Failed to remove from watchlist' };
  }
}

// Get user statistics
export async function getUserStats(userId: string) {
  try {
    const [
      { data: positions },
      { data: transactions },
      { data: watchlist }
    ] = await Promise.all([
      supabase.from('Position').select('*').eq('userId', userId),
      supabase.from('Transaction').select('*').eq('userId', userId).order('timestamp', { ascending: false }).limit(10),
      supabase.from('Watchlist').select('*').eq('userId', userId)
    ]);

    return {
      totalPositions: positions?.length || 0,
      recentTransactions: transactions?.length || 0,
      watchlistCount: watchlist?.length || 0
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }
}

// Cleanup inactive users (no login for 1 year)
export async function cleanupInactiveUsers() {
  const cutoffDate = new Date();
  cutoffDate.setFullYear(cutoffDate.getFullYear() - 1);

  try {
    // Get inactive users
    const { data: inactiveUsers, error: fetchError } = await supabase
      .from('User')
      .select('id')
      .lt('lastLogin', cutoffDate.toISOString());

    if (fetchError) throw fetchError;

    if (inactiveUsers && inactiveUsers.length > 0) {
      // Delete related data first
      for (const user of inactiveUsers) {
        await Promise.all([
          supabase.from('Position').delete().eq('userId', user.id),
          supabase.from('Transaction').delete().eq('userId', user.id),
          supabase.from('Watchlist').delete().eq('userId', user.id)
        ]);
      }

      // Delete users
      const { error: deleteError } = await supabase
        .from('User')
        .delete()
        .lt('lastLogin', cutoffDate.toISOString());

      if (deleteError) throw deleteError;
    }

    return { success: true, message: `Cleaned ${inactiveUsers?.length || 0} inactive users` };
  } catch (error) {
    console.error('Error cleaning inactive users:', error);
    return { success: false, message: 'Failed to clean inactive users' };
  }
}
