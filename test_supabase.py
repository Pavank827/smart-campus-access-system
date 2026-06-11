from supabase import create_client

SUPABASE_URL = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
SUPABASE_KEY = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

response = supabase.table("users").select("*").execute()

print(response.data)
