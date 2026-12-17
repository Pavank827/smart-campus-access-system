from supabase import create_client

url = "https://YOUR_PROJECT_REF.supabase.co"
key = "YOUR_SUPABASE_ANON_KEY"

supabase = create_client(url, key)

data = {
    "name": "Pavan",
    "student_id": "YOUR_CAMPUS_ID",
    "role": "Student",
    "status": "Success",
    "entry_exit": "entry",
    "authentication_methods": "Face",
    "source": "RaspberryPi"
}

response = supabase.table("access_logs").insert(data).execute()

print("Inserted Successfully")
print(response)
