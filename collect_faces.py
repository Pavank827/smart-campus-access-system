from picamera2 import Picamera2
import cv2
import face_recognition
import os

picam2 = Picamera2()
picam2.start()

save_dir = "faces/Pavan"
os.makedirs(save_dir, exist_ok=True)

count = 0

while True:
    frame = picam2.capture_array()

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    locations = face_recognition.face_locations(rgb)

    for top, right, bottom, left in locations:

        cv2.rectangle(frame,
                      (left, top),
                      (right, bottom),
                      (0, 255, 0),
                      2)

        face = frame[top:bottom, left:right]

        if face.size > 0 and count < 100:
            cv2.imwrite(
                f"{save_dir}/face_{count}.jpg",
                face
            )
            count += 1

    cv2.putText(
        frame,
        f"Saved: {count}/100",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    cv2.imshow("Face Collector", frame)

    key = cv2.waitKey(1)

    if key == ord('q') or count >= 100:
        break

    if cv2.getWindowProperty(
        "Face Collector",
        cv2.WND_PROP_VISIBLE
    ) < 1:
        break

cv2.destroyAllWindows()
picam2.stop()
