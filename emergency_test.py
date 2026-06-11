from supabase import create_client

SUPABASE_URL = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
SUPABASE_KEY = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

student_id = input("Enter Student ID: ")

result = supabase.table("emergency_usage") \
    .select("*") \
    .eq("student_id", student_id) \
    .execute()

if len(result.data) > 0:

    usage_count = result.data[0]["usage_count"]
    limit = result.data[0]["limit"]

    remaining = limit - usage_count

    print(f"Emergency Remaining: {remaining}/{limit}")

else:
    print("Student not found")
