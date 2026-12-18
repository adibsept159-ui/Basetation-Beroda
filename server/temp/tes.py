import socket
import struct

multicast_group = '239.255.255.250'
server_address = ('', 6666)

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(server_address)

group = socket.inet_aton(multicast_group)
mreq = struct.pack('4sL', group, socket.INADDR_ANY)
sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)

while True:
    print('Menunggu pesan...')
    data, address = sock.recvfrom(1024)
    print("Diterima dari {address} : {data}".format(address=address, data=data.decode()))
    sock.sendto(b"connected",address)
