from mfrc522 import SimpleMFRC522

reader = SimpleMFRC522()

print("Scan new student's RFID card")

card_id, text = reader.read()

print("Registered RFID UID:", card_id)
