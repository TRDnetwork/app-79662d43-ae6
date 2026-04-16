-- Create feedback table
CREATE TABLE IF NOT EXISTS app_126c_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for sorting by creation time
CREATE INDEX IF NOT EXISTS idx_app_126c_feedback_created_at 
ON app_126c_feedback(created_at DESC);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_app_126c_feedback_updated_at ON app_126c_feedback;
CREATE TRIGGER update_app_126c_feedback_updated_at
  BEFORE UPDATE ON app_126c_feedback
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE app_126c_feedback ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read access" ON app_126c_feedback;
DROP POLICY IF EXISTS "Allow public insert access" ON app_126c_feedback;
DROP POLICY IF EXISTS "Allow public update access" ON app_126c_feedback;
DROP POLICY IF EXISTS "Allow public delete access" ON app_126c_feedback;

-- Create policies for public access (since this is an anonymous feedback app)
-- Allow anyone to read all feedback
CREATE POLICY "Allow public read access" ON app_126c_feedback
  FOR SELECT USING (true);

-- Allow anyone to insert feedback
CREATE POLICY "Allow public insert access" ON app_126c_feedback
  FOR INSERT WITH CHECK (true);

-- Allow anyone to update feedback (optional, for future features)
CREATE POLICY "Allow public update access" ON app_126c_feedback
  FOR UPDATE USING (true);

-- Allow anyone to delete feedback (optional, for future features)
CREATE POLICY "Allow public delete access" ON app_126c_feedback
  FOR DELETE USING (true);

-- Add table to realtime publication for live updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'app_126c_feedback'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.app_126c_feedback;
  END IF;
END $$;