from supabase import create_client

url = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
key = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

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


if can_enter("A86605224039"):
    print("ALLOW ENTRY")
else:
    print("NOT EXITED")
