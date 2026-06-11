from pyfingerprint.pyfingerprint import PyFingerprint

try:
    f = PyFingerprint('/dev/serial0', 57600)

    if not f.verifyPassword():
        raise ValueError('Wrong sensor password')

    print('Place finger on sensor...')

    while not f.readImage():
        pass

    f.convertImage(0x01)

    result = f.searchTemplate()

    positionNumber = result[0]
    accuracyScore = result[1]

    if positionNumber == -1:
        print('No match found!')
    else:
        print('Fingerprint matched!')
        print('Fingerprint ID:', positionNumber)
        print('Accuracy:', accuracyScore)

except Exception as e:
    print('Error:', e)
