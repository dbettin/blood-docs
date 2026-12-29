# blood_net

Zero-heap, zero-`unsafe` Ethernet, IPv4, ICMP, UDP, DHCP, and TCP stack in pure Blood, intended for bare-metal ESP32-C6 SRAM and host testing.

| Module | Contents |
|---|---|
| `types.blood` | `MacAddr`, `Ipv4Addr`, `NetStats`, big-endian byte helpers, and the `FrameDev` service (`poll_rx`, `send_tx`, `now_ms`). |
| `checksum.blood` | RFC 1071 ones'-complement IPv4/ICMP/UDP/TCP checksums. |
| `eth_arp.blood` | Ethernet II parser/builder, 16-entry LRU ARP table, ARP request/reply, gratuitous ARP. |
| `icmp.blood` | ICMP echo request/reply. |
| `udp.blood` | UDP parser/builder and bounded RX/TX queues (`UDP_MAX_PAYLOAD = 512`). |
| `dhcp.blood` | DHCPv4 server (16-client pool `.2..17`) and client (STA `DISCOVER -> OFFER -> REQUEST -> ACK` and renewal). |
| `tcp.blood` | 4-slot RFC 793 TCP server with 2 KB RX / 8 KB TX rings per slot, sliding-window TX flush, retransmission timers, and stateless RST. |
| `stack.blood` | `NetStack` (~78 KB static memory, 0 heap allocations) wrapping all layers behind `NetStack.poll()`. |
| `net_tests.blood` | Host tests over an in-memory loopback `FrameDev`. |

`blood_net` makes no direct hardware or FFI calls. On ESP32-C6, wire `blood_net.FrameDev` to `compiler/wifi_rt/` (`wifi_rt_poll_rx`, `wifi_rt_send_tx`, `wifi_rt_now_ms`); on Linux, wire it to the loopback layer.

```sh
cd net/blood_net
blood check
blood lint
blood test
```
