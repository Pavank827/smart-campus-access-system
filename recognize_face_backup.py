import face_recognition
import cv2
from picamera2 import Picamera2
import numpy as np
import os

# Load known face
known_image = face_recognition.load_image_file(
    "faces/Pavan/face_0.jpg"
)

known_encoding = face_recognition.face_encodings(
    known_image
)[0]

known_encodings = [known_encoding]
known_names = ["Pavan"]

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

        cv2.rectangle(
            frame,
            (left, top),
            (right, bottom),
            (0, 255, 0),
            2
        )

        cv2.putText(
            frame,
            name,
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
