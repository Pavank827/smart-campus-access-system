from pyfingerprint.pyfingerprint import PyFingerprint

try:
    f = PyFingerprint('/dev/serial0', 57600)

    if not f.verifyPassword():
        raise ValueError('Wrong sensor password')

    print('Place finger on sensor...')

    while not f.readImage():
        pass

    f.convertImage(0x01)

    position = f.storeTemplate()

    print('Fingerprint enrolled successfully!')
    print('Fingerprint ID:', position)

except Exception as e:
    print('Error:', e)


