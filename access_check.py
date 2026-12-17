from supabase import create_client

url = "https://YOUR_PROJECT_REF.supabase.co"
key = "YOUR_SUPABASE_ANON_KEY"

supabase = create_client(url, key)

def can_enter(student_id):

    data = supabase.table("access_logs") \
        .select("*") \
        .eq("student_id", student_id) \
        .order("created_at", desc=True) \
        .limit(1) \
        .execute()

    if len(data.data) == 0:
        return True

    last = data.data[0]["entry_exit"]

    if last == "entry":
        return False

    return True


if can_enter("YOUR_CAMPUS_ID"):
    print("ALLOW ENTRY")
else:
    print("NOT EXITED")
