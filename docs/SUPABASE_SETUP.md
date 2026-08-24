# Supabase Authentication Setup

This guide will help you set up Supabase authentication with Google OAuth for the AI Site Builder.

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create an account
2. Click "New Project" 
3. Choose your organization and give your project a name
4. Set a strong database password
5. Select a region close to your users
6. Click "Create new project"

## 2. Get Project Credentials

Once your project is created:

1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://your-project-id.supabase.co`)
   - **Project API Key** (anon public key)

## 3. Configure Environment Variables

Create a `.env.local` file in your project root:

```env
# OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# OAuth Redirect URL (for development)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 4. Set Up Database Schema

### Create Profiles Table

Go to **SQL Editor** in your Supabase dashboard and run this query:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to read their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Create policy for users to update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create policy for users to insert their own profile
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to handle profile updates
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS trigger AS $$
BEGIN
  UPDATE public.profiles
  SET 
    email = new.email,
    full_name = new.raw_user_meta_data->>'full_name',
    avatar_url = new.raw_user_meta_data->>'avatar_url',
    updated_at = timezone('utc'::text, now())
  WHERE id = new.id;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to update profile when user is updated
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_update();
```

## 5. Configure Google OAuth

### Create Google OAuth App

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Google+ API** and **People API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
5. Choose "Web application"
6. Add authorized redirect URIs:
   - For development: `https://your-project-id.supabase.co/auth/v1/callback`
   - For production: `https://your-production-domain.com/auth/v1/callback`

### Configure in Supabase

1. Go to **Authentication** → **Providers** in your Supabase dashboard
2. Enable **Google**
3. Add your Google OAuth credentials:
   - **Client ID**: From Google Cloud Console
   - **Client Secret**: From Google Cloud Console
4. Click **Save**

## 6. Configure Authentication Settings

### Site URL Configuration

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your domain:
   - Development: `http://localhost:3000`
   - Production: `https://your-domain.com`
3. Add **Redirect URLs**:
   - `http://localhost:3000/auth/callback` (development)
   - `https://your-domain.com/auth/callback` (production)

### Email Templates (Optional)

Go to **Authentication** → **Email Templates** to customize:
- Confirmation emails
- Password reset emails
- Magic link emails

## 7. Test Authentication

1. Start your development server: `npm run dev`
2. Go to `http://localhost:3000`
3. Click "Continue with Google"
4. Complete the OAuth flow
5. Check that you're redirected to `/editor`
6. Verify your profile was created in the database

## 8. Production Deployment

### Environment Variables

Update your production environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NEXT_PUBLIC_SITE_URL=https://your-production-domain.com
```

### Update OAuth Redirects

1. Update Google OAuth app with production domain
2. Update Supabase redirect URLs with production domain
3. Update Site URL in Supabase settings

## Troubleshooting

### Common Issues

1. **"Invalid redirect URI"**
   - Check OAuth redirect URIs in Google Console
   - Ensure Supabase redirect URLs match

2. **"Access denied"**
   - Verify Google OAuth app is set to "External" users
   - Check that required scopes are enabled

3. **Profile not created**
   - Check database triggers are working
   - Verify RLS policies allow inserts

4. **Session not persisting**
   - Check Site URL configuration
   - Verify domain cookies are allowed

### Debug Commands

Check authentication state:
```javascript
// In browser console
const { data, error } = await supabase.auth.getSession()
console.log('Session:', data.session)
console.log('User:', data.session?.user)
```

Check profile creation:
```sql
-- In Supabase SQL editor
SELECT * FROM profiles;
SELECT * FROM auth.users;
```

## Security Notes

- Never expose your `service_role` key in client-side code
- Always use Row Level Security (RLS) for user data
- Regularly rotate your API keys
- Use HTTPS in production
- Validate user data on the server side

Your authentication system is now ready! Users can sign in with Google and access the protected editor page. 
## 8. Project Persistence Table

The editor auto-saves websites to a `projects` table (falling back to
localStorage until this table exists). Run this in the Supabase SQL editor:

```sql
create table if not exists public.projects (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.projects enable row level security;

create policy "Users manage their own projects"
  on public.projects
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```
