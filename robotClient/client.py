import socket
import json
import struct
import threading
import time
class comunicationRobot():
    def __init__(self,ip,port):
        self.ip = ip
        self.port = port
        self.dataFormation = None
        self.dataConnect = None
        self.isConnect = False
        self.isRunning = False
        self.dataVision = None
        
        with open("RobotClient/config.json") as file:
            self.multicastAddress = json.load(file)
        
        server_address = (self.ip,self.port )
        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.sock.bind(server_address)
        # Join multicast group
        group = socket.inet_aton(server_address[0])
        self.mreq = struct.pack('4sL', group, socket.INADDR_ANY)
        self.sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, self.mreq)
        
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
        
        
        while not self.isConnect :
            try:
                self.sock.settimeout(2)
                receive, addr = self.sock.recvfrom(1024) # buffer size is 1024 bytes
                self.addr = addr
                print(receive)
                self.dataConnect = self.jsonLoad(receive.decode('utf-8'))
                if self.isServer(addr):
                    if receive:
                        if self.dataConnect["user"] == "r1" and self.dataConnect["status"] == "0" :
                            self.dataConnect["status"] = "1"
                            self.dataConnect = self.jsonEncode(self.dataConnect)
                            self.sock.sendto(self.dataConnect, addr)
                        self.isConnect = True
                        self.isRunning = True
                        print("connect")
                        return self.isConnect 
            except socket.timeout:
                print("Connecting")
    
    def disconnectRobot(self):
        if self.isConnect and self.isRunning:
            # self.sock.setsockopt(socket.IPPROTO_IP, socket.IP_DROP_MEMBERSHIP, self.mreq)
            self.isConnect = False
            self.isRunning = False
            print("Socket ditutup.")
            self.isConnect = False
            return self.isConnect
        pass
                
    def receiveFormation(self):
        print("terima")
        while self.isRunning:
            try :
                self.sock.settimeout(1)
                receive, addr = self.sock.recvfrom(1024)
                disconnect = self.jsonLoad(receive.decode("utf-8"))
                try :
                    print(type(disconnect))
                    if disconnect["disconnect"] == True:
                        print("disconnect")
                        self.disconnectRobot()
                except :
                    if self.isServer(addr):
                        self.dataFormation = self.jsonLoad(receive.decode("utf-8"))
                        print(self.dataFormation)
                        validasi = self.jsonEncode(self.dataFormation)
                        self.sock.sendto(validasi, addr)
            except socket.timeout :
                print("need Formation")
    
    def sendFormatinToRobot(self) :
        return self.dataFormation
    
    def getDataVision(self,data):
        self.dataVision = data
        self.sendToServer()
        print(f"client {self.dataVision}")
        # return self.dataVision
        
    
    def sendToServer(self):
        # print("send")
        time.sleep(1)
        try:
            message = self.dataVision  # Contoh data
            msgBuffer = self.jsonEncode(message)
            self.sock.sendto(msgBuffer, self.addr)
            print("Sent to server:", message)
        except Exception as e:
            print("Error sending:", e)


# comunication = comunicationRobot("239.1.1.1",6666)
# while True:
#     comunication.connectRobot()
#     # Thread untuk menerima data
    # receive_thread = threading.Thread(target=comunication.receiveFormation)
    # receive_thread.start()

    #     # Thread untuk mengirim data
    # send_thread = threading.Thread(target=comunication.sendToServer)
    # send_thread.start()

    #     # Tunggu kedua thread selesai
    # receive_thread.join()
    # send_thread.join()
    # # comunication.receiveFormation()
                 
                
        

		
