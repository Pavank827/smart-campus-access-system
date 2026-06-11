from supabase import create_client

url = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
key = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

supabase = create_client(url, key)

student_id = "A86605224039"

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
