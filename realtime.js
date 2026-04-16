// Module-level state for channel management
let channels = [];

/**
 * Setup realtime subscriptions for feedback table
 * @param {object} supabase - Supabase client instance
 * @param {function} onChange - Callback function for changes
 */
export function setupRealtime(supabase, onChange) {
    if (!supabase) {
        console.error('Supabase client not provided for realtime setup');
        return;
    }

    // Subscribe to feedback table changes
    const feedbackChannel = supabase
        .channel('app_126c_feedback_changes')
        .on(
            'postgres_changes',
            {
                event: '*', // INSERT, UPDATE, DELETE
                schema: 'public',
                table: 'app_126c_feedback'
            },
            (payload) => {
                console.log('Realtime payload received:', payload);
                if (onChange && typeof onChange === 'function') {
                    onChange(payload);
                }
            }
        )
        .subscribe((status) => {
            console.log('Realtime subscription status:', status);
        });

    channels.push(feedbackChannel);
}

/**
 * Teardown all realtime subscriptions
 */
export function teardownRealtime() {
    channels.forEach(channel => {
        try {
            channel.unsubscribe();
        } catch (error) {
            console.warn('Error unsubscribing from channel:', error);
        }
    });
    
    channels = [];
    console.log('All realtime channels torn down');
}