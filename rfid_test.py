from mfrc522 import SimpleMFRC522
import time

reader = SimpleMFRC522()

print("Waiting for RFID card...")

try:
    while True:
        card_id, text = reader.read_no_block()

        if card_id:
            print("RFID UID:", card_id)

            while reader.read_no_block()[0]:
                time.sleep(0.1)

        time.sleep(0.1)

except KeyboardInterrupt:
    print("\nStopped")
