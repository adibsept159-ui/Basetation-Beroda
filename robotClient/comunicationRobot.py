import socket
import json
import struct
class comunicationRobot():
    def __init__(self,ip,port):
        self.ip = ip
        self.port = port
        self.dataFormation = None
        self.dataConnect = None
        
        with open("config.json") as file:
            self.multicastAddress = json.load(file)
        
        server_address = (self.ip,self.port )
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.bind(server_address)
        # Join multicast group
        group = socket.inet_aton(server_address[0])
        mreq = struct.pack('4sL', group, socket.INADDR_ANY)
        self.sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
        
    def jsonLoad(self,message):
        try:
            return json.loads(message)
        except json.JSONDecodeError as e:
            print(f"Error decoding JSON: {e}")
            return None
        
    def jsonEncode(self,message):
        try:
            # Mengubah objek Python menjadi JSON string dan mengencode ke UTF-8
            return json.dumps(message).encode('utf-8')
        except (TypeError, ValueError) as e:
            # Menangani kesalahan saat encoding JSON
            print(f"Error encoding JSON: {e}")
            return None
        
        
    def isServer(self,addr):
        if addr[0] == self.multicastAddress["ip"] and addr[1] == self.multicastAddress["port"]:
            return True
        return False
    
    def dataSend(self):
        return self.dataFormation
        
    def connectRobot(self):
        self.isConnect = False
        
        while not self.isConnect :
            try:
                self.sock.settimeout(2)
                receive, addr = self.sock.recvfrom(1024) # buffer size is 1024 bytes
                print(receive)
                self.dataConnect = self.jsonLoad(receive.decode('utf-8'))
                if self.isServer(addr):
                    if receive:
                        if self.dataConnect["user"] == "r1" and self.dataConnect["status"] == "0" :
                            self.dataConnect["status"] = "1"
                            self.dataConnect = self.jsonEncode(self.dataConnect)
                            self.sock.sendto(self.dataConnect, addr)
                        self.isConnect = True
                        print("connect")
                        return self.isConnect 
            except socket.timeout:
                print("Connecting")
                
    def receiveFormation(self):
        while True:
            try :
                self.sock.settimeout(1)
                receive, addr = self.sock.recvfrom(1024)
                print(receive)
                if self.isServer(addr):
                    self.dataFormation = self.jsonLoad(receive.decode("utf-8"))
                    print(self.dataFormation)
                    validasi = self.jsonEncode(self.dataFormation)
                    self.sock.sendto(validasi, addr)
            except socket.timeout :
                print("need Formation")


comunication = comunicationRobot("239.1.1.1",6666)
while True:
    comunication.connectRobot()
    comunication.receiveFormation()
                 
                
                
                
        

		