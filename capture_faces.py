import os
import cv2
import time
from picamera2 import Picamera2

student_name = "TestStudent"

folder = f"faces/{student_name}"
os.makedirs(folder, exist_ok=True)

picam2 = Picamera2()
picam2.configure(
    picam2.create_preview_configuration(
        main={"size": (640, 480)}
    )
)

picam2.start()

time.sleep(2)

count = 0

while count < 15:

    frame = picam2.capture_array()

    filename = f"{folder}/face_{count}.jpg"

    cv2.imwrite(filename, frame)

    print(f"Saved: {filename}")

    count += 1

    time.sleep(0.5)

picam2.stop()

print("Registration Complete")
print(f"15 images saved in {folder}")
