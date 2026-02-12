import { NextResponse } from 'next/server';
import { runDataCleanup, cleanupInactiveUsers } from '@/lib/dataCleanup';

export async function GET() {
  try {
    const cleanupResults = await runDataCleanup();
    const inactiveUsersResult = await cleanupInactiveUsers();

    return NextResponse.json({
      success: true,
      results: {
        cleanup: cleanupResults,
        inactiveUsers: inactiveUsersResult
      }
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json(
      { success: false, error: 'Cleanup failed' },
      { status: 500 }
    );
  }
}
