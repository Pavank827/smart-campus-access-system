import face_recognition
import cv2
from picamera2 import Picamera2
from supabase import create_client

SUPABASE_URL = "https://xfojhbmxofqjqbtxbmuq.supabase.co"
SUPABASE_KEY = "sb_publishable_N7eNdkBVekIUGz3jQsr0Hg_T3q3ccvC"

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

user = supabase.table("users").select("*").eq("name", "Pavan").execute()

if len(user.data) > 0:
    student_name = user.data[0]["name"]
    student_id = user.data[0]["student_id"]
else:
    student_name = "Unknown"
    student_id = "N/A"

known_image = face_recognition.load_image_file(
    "faces/Pavan/face_0.jpg"
)

known_encoding = face_recognition.face_encodings(
    known_image
)[0]

known_encodings = [known_encoding]
known_names = [student_name]

picam2 = Picamera2()

picam2.configure(
    picam2.create_preview_configuration(
        main={"size": (640, 480)}
    )
)

picam2.start()

while True:

    frame = picam2.capture_array()

    rgb = cv2.cvtColor(
        frame,
        cv2.COLOR_BGR2RGB
    )

    face_locations = face_recognition.face_locations(rgb)

    face_encodings = face_recognition.face_encodings(
        rgb,
        face_locations
    )

    for (top, right, bottom, left), face_encoding in zip(
        face_locations,
        face_encodings
    ):

        matches = face_recognition.compare_faces(
            known_encodings,
            face_encoding
        )

        name = "Unknown"

        if True in matches:

            first_match = matches.index(True)
            name = known_names[first_match]

            print("NAME =", name)
            print("STUDENT_ID =", student_id)

            latest = supabase.table("access_logs") \
                .select("*") \
                .eq("student_id", student_id) \
                .order("created_at", desc=True) \
                .limit(1) \
                .execute()

            print("LATEST =", latest.data)

            if len(latest.data) > 0:

                last_status = latest.data[0]["entry_exit"]

                print("LAST STATUS =", last_status)

                if last_status == "entry":

                    print("YOU ARE ALREADY INSIDE")
                    print("PLEASE EXIT FIRST")

                elif last_status == "exit":

                    print("ENTRY ALLOWED")

                    supabase.table("access_logs").insert({
                        "name": student_name,
                        "student_id": student_id,
                        "role": "Student",
                        "status": "Success",
                        "entry_exit": "entry",
                        "authentication_methods": "Face",
                        "source": "Camera"
                    }).execute()

            else:

                print("FIRST ENTRY")
                print("ENTRY ALLOWED")

                supabase.table("access_logs").insert({
                    "name": student_name,
                    "student_id": student_id,
                    "role": "Student",
                    "status": "Success",
                    "entry_exit": "entry",
                    "authentication_methods": "Face",
                    "source": "Camera"
                }).execute()

        cv2.rectangle(
            frame,
            (left, top),
            (right, bottom),
            (0, 255, 0),
            2
        )

        cv2.putText(
            frame,
            f"{name} - {student_id}",
            (left, top - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

    cv2.imshow(
        "Face Recognition",
        frame
    )

    key = cv2.waitKey(1)

    if key == ord('q'):
        break

    if cv2.getWindowProperty(
        "Face Recognition",
        cv2.WND_PROP_VISIBLE
    ) < 1:
        break

cv2.destroyAllWindows()
picam2.stop()
