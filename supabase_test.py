from supabase import create_client

url = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
key = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

supabase = create_client(url, key)

data = {
    "name": "Pavan",
    "student_id": "A86605224039",
    "role": "Student",
    "status": "Success",
    "entry_exit": "entry",
    "authentication_methods": "Face",
    "source": "RaspberryPi"
}

response = supabase.table("access_logs").insert(data).execute()

print("Inserted Successfully")
print(response)
