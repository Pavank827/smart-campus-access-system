from pyfingerprint.pyfingerprint import PyFingerprint

try:
    f = PyFingerprint('/dev/serial0', 57600)

    if f.verifyPassword():
        print("Fingerprint sensor detected!")
    else:
        print("Wrong sensor password!")

except Exception as e:
    print("Error:", e)
