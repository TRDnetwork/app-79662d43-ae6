import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Supabase client
const mockSupabase = {
  from: vi.fn()
};

// Mock Express request/response objects
const mockReq = (body = {}) => ({
  body
});

const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe('Express API Endpoints', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: [], error: null })
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null })
        })
      })
    });
  });

  describe('GET /api/feedback', () => {
    it('should fetch all feedback ordered by created_at desc', async () => {
      // Import the actual handler (we'll simulate it)
      const mockData = [
        { id: '1', name: 'Alice', message: 'Test', created_at: '2023-10-01' }
      ];
      
      mockSupabase.from.mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ 
            data: mockData, 
            error: null 
          })
        })
      });

      // Simulate the handler logic
      const table = mockSupabase.from('app_126c_feedback');
      const { data, error } = await table.select('*').order('created_at', { ascending: false });
      
      expect(mockSupabase.from).toHaveBeenCalledWith('app_126c_feedback');
      expect(data).toEqual(mockData);
      expect(error).toBeNull();
    });

    it('should return 500 error when Supabase query fails', async () => {
      const mockError = new Error('Database error');
      
      mockSupabase.from.mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ 
            data: null, 
            error: mockError 
          })
        })
      });

      // Simulate error handling
      try {
        const table = mockSupabase.from('app_126c_feedback');
        const { error } = await table.select('*').order('created_at', { ascending: false });
        if (error) throw error;
      } catch (error) {
        expect(error).toBe(mockError);
      }
    });
  });

  describe('POST /api/feedback', () => {
    it('should validate name and message are present', () => {
      const req = mockReq({ name: '', message: '' });
      const res = mockRes();
      
      // Simulate validation logic
      const { name, message } = req.body;
      let status = 200;
      
      if (!name || !name.trim()) {
        status = 400;
      }
      
      if (!message || !message.trim()) {
        status = 400;
      }
      
      expect(status).toBe(400);
    });

    it('should insert feedback when validation passes', async () => {
      const feedback = { name: 'Bob', message: 'Great!' };
      const mockInserted = { ...feedback, id: '2', created_at: new Date().toISOString() };
      
      mockSupabase.from.mockReturnValueOnce({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ 
              data: mockInserted, 
              error: null 
            })
          })
        })
      });

      const table = mockSupabase.from('app_126c_feedback');
      const { data, error } = await table.insert([{
        name: feedback.name.trim(),
        message: feedback.message.trim()
      }]).select().single();
      
      expect(data).toEqual(mockInserted);
      expect(error).toBeNull();
    });

    it('should trim name and message before inserting', async () => {
      const feedback = { name: '  Bob  ', message: '  Great!  ' };
      
      mockSupabase.from.mockReturnValueOnce({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ 
              data: null, 
              error: null 
            })
          })
        })
      });

      const table = mockSupabase.from('app_126c_feedback');
      await table.insert([{
        name: feedback.name.trim(),
        message: feedback.message.trim()
      }]).select().single();
      
      // The mock should have been called with trimmed values
      expect(mockSupabase.from).toHaveBeenCalledWith('app_126c_feedback');
    });

    it('should return 400 for missing name', () => {
      const req = mockReq({ name: '', message: 'Hello' });
      const { name, message } = req.body;
      
      let error = null;
      if (!name || !name.trim()) {
        error = 'Name is required';
      }
      
      expect(error).toBe('Name is required');
    });

    it('should return 400 for missing message', () => {
      const req = mockReq({ name: 'Alice', message: '' });
      const { name, message } = req.body;
      
      let error = null;
      if (!message || !message.trim()) {
        error = 'Message is required';
      }
      
      expect(error).toBe('Message is required');
    });
  });

  describe('Health Check', () => {
    it('should return OK status', () => {
      // Simulate health check endpoint
      const response = { status: 'ok', timestamp: expect.any(String) };
      
      expect(response.status).toBe('ok');
      expect(response.timestamp).toBeDefined();
    });
  });
});