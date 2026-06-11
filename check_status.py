from supabase import create_client

url = "https://YOUR_PROJECT_REF.supabase.co"
key = "YOUR_SUPABASE_ANON_KEY"

supabase = create_client(url, key)

student_id = "YOUR_CAMPUS_ID"

response = (
    supabase.table("access_logs")
    .select("*")
    .eq("student_id", student_id)
    .order("created_at", desc=True)
    .limit(1)
    .execute()
)

if response.data:
    latest = response.data[0]

    print("Latest Record:")
    print(latest["entry_exit"])

    if latest["entry_exit"] == "entry":
        print("YOU HAVE NOT EXITED")
    else:
        print("ALLOW ENTRY")
else:
    print("No records found")
