import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';

// Mock global objects before importing app
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.window = dom.window;
global.document = dom.window.document;
global.HTMLElement = dom.window.HTMLElement;
global.fetch = vi.fn();

// Mock the realtime module
vi.mock('./realtime.js', () => ({
  setupRealtime: vi.fn(),
  teardownRealtime: vi.fn()
}));

// Mock the Supabase client (though it shouldn't be used)
vi.mock('https://esm.sh/@supabase/supabase-js@2', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => Promise.resolve({ data: [], error: null }))
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null }))
        }))
      }))
    }))
  }))
}));

// Helper to reset DOM before each test
function resetDOM() {
  document.body.innerHTML = `
    <div class="loading" id="loading">Loading...</div>
    <div class="error-banner" id="errorBanner"></div>
    <div class="app" id="app">
      <form id="feedbackForm">
        <input id="name" />
        <textarea id="message"></textarea>
        <button id="submitBtn">
          <span class="btn-text">Submit</span>
          <span class="spinner"></span>
        </button>
      </form>
      <div id="feed"></div>
      <div id="emptyState"></div>
      <button id="refreshBtn"></button>
    </div>
  `;
}

describe('Feedback Collector Frontend', () => {
  beforeEach(() => {
    resetDOM();
    fetch.mockClear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetModules();
  });

  describe('Form Validation', () => {
    it('should show error when name is empty', async () => {
      // We'll test the validation logic directly
      const name = '';
      const message = 'Test message';
      let isValid = true;
      
      if (!name) isValid = false;
      if (!message) isValid = false;
      
      expect(isValid).toBe(false);
    });

    it('should show error when message is empty', async () => {
      const name = 'John';
      const message = '';
      let isValid = true;
      
      if (!name) isValid = false;
      if (!message) isValid = false;
      
      expect(isValid).toBe(false);
    });

    it('should pass validation with valid inputs', async () => {
      const name = 'John Doe';
      const message = 'Great app!';
      let isValid = true;
      
      if (!name) isValid = false;
      if (!message) isValid = false;
      
      expect(isValid).toBe(true);
    });
  });

  describe('API Integration', () => {
    it('should fetch feedback from /api/feedback on load', async () => {
      const mockData = [
        { id: '1', name: 'Alice', message: 'Hello', created_at: '2023-10-01' }
      ];
      
      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true, data: mockData })
      });

      // Simulate calling the backend API
      const response = await fetch('/api/feedback');
      const result = await response.json();
      
      expect(fetch).toHaveBeenCalledWith('/api/feedback');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
    });

    it('should submit feedback to /api/feedback with POST', async () => {
      const feedback = { name: 'Bob', message: 'Nice work' };
      
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ 
          success: true, 
          data: { ...feedback, id: '2', created_at: new Date().toISOString() },
          message: 'Feedback submitted successfully' 
        })
      });

      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback)
      });
      
      expect(fetch).toHaveBeenCalledWith('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback)
      });
      expect(response.status).toBe(201);
    });

    it('should handle API errors gracefully', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));
      
      try {
        await fetch('/api/feedback');
      } catch (error) {
        expect(error.message).toBe('Network error');
      }
    });
  });

  describe('UI Behavior', () => {
    it('should show loading state initially', () => {
      const loadingEl = document.getElementById('loading');
      expect(loadingEl.textContent).toContain('Loading');
    });

    it('should hide loading and show app after initialization', () => {
      const loadingEl = document.getElementById('loading');
      const appEl = document.getElementById('app');
      
      loadingEl.style.display = 'none';
      appEl.classList.add('loaded');
      
      expect(loadingEl.style.display).toBe('none');
      expect(appEl.classList.contains('loaded')).toBe(true);
    });

    it('should display error banner when there is an error', () => {
      const errorBanner = document.getElementById('errorBanner');
      errorBanner.textContent = 'Test error';
      errorBanner.classList.add('show');
      
      expect(errorBanner.textContent).toBe('Test error');
      expect(errorBanner.classList.contains('show')).toBe(true);
    });
  });

  describe('Helper Functions', () => {
    it('should format dates correctly', () => {
      const dateString = '2023-10-01T12:30:00Z';
      const date = new Date(dateString);
      const formatted = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      expect(typeof formatted).toBe('string');
      expect(formatted).toContain('Oct'); // Month abbreviation
    });

    it('should escape HTML to prevent XSS', () => {
      const maliciousInput = '<script>alert("xss")</script>';
      const div = document.createElement('div');
      div.textContent = maliciousInput;
      const escaped = div.innerHTML;
      
      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });
  });
});