package main

import (
	"net"
	"os"
	"syscall"
)

// Winsock's default SOMAXCONN can reject bursts before Serve calls Accept.
// SOMAXCONN_HINT(n) is encoded as -n. Set it before publishing the address.
func listenLoopback(port int) (net.Listener, error) {
	fd, err := syscall.Socket(syscall.AF_INET, syscall.SOCK_STREAM, syscall.IPPROTO_TCP)
	if err != nil {
		return nil, err
	}
	syscall.CloseOnExec(fd)
	addr := &syscall.SockaddrInet4{Port: port, Addr: [4]byte{127, 0, 0, 1}}
	if err := syscall.Bind(fd, addr); err != nil {
		syscall.Closesocket(fd)
		return nil, err
	}
	if err := syscall.Listen(fd, -2048); err != nil {
		syscall.Closesocket(fd)
		return nil, err
	}
	f := os.NewFile(uintptr(fd), "office-v6")
	defer f.Close()
	return net.FileListener(f)
}
