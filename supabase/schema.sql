-- Create the watchlist table
CREATE TABLE IF NOT EXISTS public.watchlist (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    address TEXT UNIQUE NOT NULL,
    label TEXT,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows all users to select (read) from the watchlist
-- In a real production app, you would tie this to auth.uid()
CREATE POLICY "Enable read access for all users" ON public.watchlist
    FOR SELECT USING (true);

-- Create a policy that allows all users to insert into the watchlist
CREATE POLICY "Enable insert access for all users" ON public.watchlist
    FOR INSERT WITH CHECK (true);

-- Create a policy that allows all users to delete from the watchlist
CREATE POLICY "Enable delete access for all users" ON public.watchlist
    FOR DELETE USING (true);
