import socket
import struct
import json

multicast_group = '239.255.255.250'
server_address = ('', 6666)

# Create UDP socket
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(server_address)

# Join multicast group
group = socket.inet_aton(multicast_group)
mreq = struct.pack('4sL', group, socket.INADDR_ANY)
sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)

# Data to send
dataSendServer = {
    "Ball": {
        "Dball": "12",
        "Zball": "55",
        "Xball": "88",
        "Yball": "33"
    },
    "Robot": {
        "Xrobot": "90",
        "Yrobot": "75",
        "Zrobot": "40",
    },
    "ack": ""
}

print("ack : {}".format(dataSendServer["ack"]))  # Changed to .format()

while True:
    data, addr = sock.recvfrom(1024)  # buffer size is 1024 bytes
    print("ack : {}".format(dataSendServer["ack"]))  # Changed to .format()
    if data:
        # Update ack value
        dataSendServer["ack"] = "ack"
        
        # Convert dataSendServer to JSON and then to bytes
        dataSendServer_bytes = json.dumps(dataSendServer).encode('utf-8')
        
        print(data)
        print(addr)
        print(dataSendServer_bytes)

		# Send data
        sock.sendto(dataSendServer_bytes, addr)
        print("ack : {}".format(dataSendServer["ack"]))  # Changed to .format()
