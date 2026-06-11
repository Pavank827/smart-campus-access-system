from flask import Flask, Response
from flask_cors import CORS
from picamera2 import Picamera2
import cv2

app = Flask(__name__)
CORS(app)

# Initialize Camera
picam2 = Picamera2()

config = picam2.create_preview_configuration(
    main={
        "size": (640, 480),
        "format": "RGB888"
    }
)

picam2.configure(config)
picam2.start()

# Optional image tuning
picam2.set_controls({
    "AwbEnable": True,
    "AeEnable": True,
    "Brightness": 0.0,
    "Contrast": 1.1,
    "Saturation": 1.1
})

def generate():
    while True:
        frame = picam2.capture_array()

        # Fix color channels
        frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)

        ret, buffer = cv2.imencode('.jpg', frame)

        if not ret:
            continue

        frame_bytes = buffer.tobytes()

        yield (
            b'--frame\r\n'
            b'Content-Type: image/jpeg\r\n\r\n' +
            frame_bytes +
            b'\r\n'
        )

@app.route('/video')
def video():
    return Response(
        generate(),
        mimetype='multipart/x-mixed-replace; boundary=frame'
    )

@app.route('/video/capture')
def capture():
    frame = picam2.capture_array()

    # Fix color channels
    frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)

    ret, buffer = cv2.imencode('.jpg', frame)

    if not ret:
        return Response("Capture Failed", status=500)

    return Response(
        buffer.tobytes(),
        mimetype='image/jpeg'
    )

@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "*"
    response.headers["Access-Control-Allow-Private-Network"] = "true"
    return response

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        threaded=True
    )
