import { setupRealtime, teardownRealtime } from './realtime.js';

// Supabase client setup
let supabase = null;

// App state
let currentFeedback = [];
let isSubmitting = false;

// DOM elements
let appEl, loadingEl, errorBannerEl, feedbackForm, feedEl, emptyStateEl;
let nameInput, messageInput, nameErrorEl, messageErrorEl, formErrorEl, submitBtn, refreshBtn;

// Initialize the app
async function init() {
    try {
        // Get DOM elements
        appEl = document.getElementById('app');
        loadingEl = document.getElementById('loading');
        errorBannerEl = document.getElementById('errorBanner');
        feedbackForm = document.getElementById('feedbackForm');
        feedEl = document.getElementById('feed');
        emptyStateEl = document.getElementById('emptyState');
        nameInput = document.getElementById('name');
        messageInput = document.getElementById('message');
        nameErrorEl = document.getElementById('nameError');
        messageErrorEl = document.getElementById('messageError');
        formErrorEl = document.getElementById('formError');
        submitBtn = document.getElementById('submitBtn');
        refreshBtn = document.getElementById('refreshBtn');

        // Set current year in footer
        document.getElementById('currentYear').textContent = new Date().getFullYear();

        // Check for Supabase credentials
        if (!window.__SUPABASE_URL__ || !window.__SUPABASE_ANON_KEY__) {
            showError('Supabase credentials not injected');
            return;
        }

        // Initialize Supabase client
        const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
        supabase = createClient(window.__SUPABASE_URL__, window.__SUPABASE_ANON_KEY__);

        // Load initial feedback
        await loadFeedback();

        // Setup realtime updates
        setupRealtime(supabase, handleRealtimeUpdate);

        // Setup event listeners
        setupEventListeners();

    } catch (error) {
        console.error('Initialization error:', error);
        showError('Failed to initialize app. Please refresh the page.');
    } finally {
        // Always hide loading and show app
        loadingEl.style.display = 'none';
        appEl.classList.add('loaded');
    }
}

// Show error banner
function showError(message) {
    errorBannerEl.textContent = message;
    errorBannerEl.classList.add('show');
}

// Clear error banner
function clearError() {
    errorBannerEl.classList.remove('show');
}

// Load feedback from Supabase
async function loadFeedback() {
    try {
        clearError();
        
        const { data, error } = await supabase
            .from('app_126c_feedback')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        currentFeedback = data || [];
        renderFeedback();
        
    } catch (error) {
        console.error('Error loading feedback:', error);
        showError('Failed to load feedback. Please try again.');
    }
}

// Render feedback to the page
function renderFeedback() {
    if (currentFeedback.length === 0) {
        emptyStateEl.style.display = 'block';
        feedEl.innerHTML = '';
        return;
    }

    emptyStateEl.style.display = 'none';
    
    const feedbackHTML = currentFeedback.map(item => `
        <div class="feedback-card" data-id="${item.id}">
            <div class="card-header">
                <div class="avatar">${item.name.charAt(0).toUpperCase()}</div>
                <div class="name">${escapeHtml(item.name)}</div>
                <div class="timestamp">${formatDate(item.created_at)}</div>
            </div>
            <div class="message">${escapeHtml(item.message)}</div>
        </div>
    `).join('');

    feedEl.innerHTML = feedbackHTML;
}

// Handle form submission
async function handleSubmit(event) {
    event.preventDefault();
    
    if (isSubmitting) return;
    
    // Clear previous errors
    nameErrorEl.textContent = '';
    messageErrorEl.textContent = '';
    formErrorEl.textContent = '';
    clearError();
    
    // Get form values
    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    
    // Validation
    let isValid = true;
    
    if (!name) {
        nameErrorEl.textContent = 'Name is required';
        isValid = false;
    } else if (name.length > 100) {
        nameErrorEl.textContent = 'Name must be less than 100 characters';
        isValid = false;
    }
    
    if (!message) {
        messageErrorEl.textContent = 'Message is required';
        isValid = false;
    } else if (message.length > 1000) {
        messageErrorEl.textContent = 'Message must be less than 1000 characters';
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Start submission
    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').style.display = 'none';
    submitBtn.querySelector('.spinner').style.display = 'block';
    
    try {
        const { data, error } = await supabase
            .from('app_126c_feedback')
            .insert([{ name, message }])
            .select()
            .single();

        if (error) throw error;
        
        // Add to local state and render
        currentFeedback.unshift(data);
        renderFeedback();
        
        // Clear form
        feedbackForm.reset();
        
        // Scroll to new feedback
        const newCard = document.querySelector(`[data-id="${data.id}"]`);
        if (newCard) {
            newCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        
    } catch (error) {
        console.error('Error submitting feedback:', error);
        formErrorEl.textContent = 'Failed to submit feedback. Please try again.';
        showError('Submission failed. Please check your connection.');
    } finally {
        // Reset submission state
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').style.display = 'block';
        submitBtn.querySelector('.spinner').style.display = 'none';
    }
}

// Handle realtime updates
function handleRealtimeUpdate(payload) {
    console.log('Realtime update:', payload);
    
    const { eventType, new: newItem, old: oldItem } = payload;
    
    switch (eventType) {
        case 'INSERT':
            // Add new feedback at the beginning
            currentFeedback.unshift(newItem);
            renderFeedback();
            break;
            
        case 'UPDATE':
            // Update existing feedback
            const updateIndex = currentFeedback.findIndex(item => item.id === newItem.id);
            if (updateIndex !== -1) {
                currentFeedback[updateIndex] = newItem;
                renderFeedback();
            }
            break;
            
        case 'DELETE':
            // Remove deleted feedback
            currentFeedback = currentFeedback.filter(item => item.id !== oldItem.id);
            renderFeedback();
            break;
    }
}

// Setup event listeners
function setupEventListeners() {
    feedbackForm.addEventListener('submit', handleSubmit);
    refreshBtn.addEventListener('click', () => loadFeedback());
    
    // Real-time validation
    nameInput.addEventListener('input', () => {
        nameErrorEl.textContent = '';
    });
    
    messageInput.addEventListener('input', () => {
        messageErrorEl.textContent = '';
    });
}

// Helper: Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Helper: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    teardownRealtime();
});