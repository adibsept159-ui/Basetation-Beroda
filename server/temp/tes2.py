import sys
import socket
from PyQt5 import QtWidgets

class MainWindow(QtWidgets.QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Contoh Close Event dengan UDP")
        self.setGeometry(100, 100, 300, 200)

        # Inisialisasi socket UDP
        self.udp_socket = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        self.server_address = ('127.0.0.1', 12345)  # Ganti dengan alamat dan port server Anda

    def closeEvent(self, event):
        # Kirim karakter ke server UDP sebelum menutup aplikasi
        try:
            message = "Karakter sebelum close"
            self.udp_socket.sendto(message.encode(), self.server_address)
            print(f"Pesan '{message}' dikirim ke server UDP.")
        except Exception as e:
            print(f"Gagal mengirim pesan: {e}")
        finally:
            self.udp_socket.close()  # Tutup socket setelah pengiriman

        # Terima atau tolak penutupan jendela
        event.accept()  # Terima event, aplikasi akan menutup

if __name__ == "__main__":
    app = QtWidgets.QApplication(sys.argv)
    mainWindow = MainWindow()
    mainWindow.show()
    sys.exit(app.exec_())
