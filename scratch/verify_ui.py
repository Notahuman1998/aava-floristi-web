import base64
import hashlib
import json
import socket
import struct
import subprocess
import time
import urllib.request

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT = "/Users/huyhoang/.gemini/antigravity/brain/592859f2-e593-4d5e-b5e4-6fd70d8d6bea/scratch"

def ws_connect(url):
    host_port = url.split("ws://")[1].split("/")[0]
    path = "/" + url.split("ws://")[1].split("/", 1)[1]
    host, port = host_port.split(":")
    sock = socket.create_connection((host, int(port)), timeout=10)
    key = base64.b64encode(b"aava-verify-key!").decode()
    req = (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host_port}\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        "Sec-WebSocket-Version: 13\r\n\r\n"
    )
    sock.sendall(req.encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        buf += sock.recv(4096)
    return sock

def ws_send(sock, obj):
    payload = json.dumps(obj).encode("utf-8")
    mask = b"\x12\x34\x56\x78"
    header = bytearray([0x81])
    n = len(payload)
    if n < 126:
        header.append(0x80 | n)
    elif n < 65536:
        header.append(0x80 | 126)
        header.extend(struct.pack("!H", n))
    else:
        header.append(0x80 | 127)
        header.extend(struct.pack("!Q", n))
    header.extend(mask)
    masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
    sock.sendall(bytes(header) + masked)

def ws_recv_exact(sock, n):
    data = bytearray()
    while len(data) < n:
        chunk = sock.recv(n - len(data))
        if not chunk:
            raise RuntimeError("EOF")
        data.extend(chunk)
    return bytes(data)

def ws_recv_msg(sock):
    while True:
        b1, b2 = ws_recv_exact(sock, 2)
        opcode = b1 & 0x0F
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack("!H", ws_recv_exact(sock, 2))[0]
        elif length == 127:
            length = struct.unpack("!Q", ws_recv_exact(sock, 8))[0]
        if b2 & 0x80:
            ws_recv_exact(sock, 4)
        payload = ws_recv_exact(sock, length)
        if opcode == 0x8:
            raise RuntimeError("WS closed")
        if opcode == 0x9:
            # pong
            continue
        if opcode == 0x1:
            return json.loads(payload.decode("utf-8"))

class CDP:
    def __init__(self, ws_url):
        self.sock = ws_connect(ws_url)
        self.mid = 0

    def call(self, method, params=None):
        self.mid += 1
        cid = self.mid
        ws_send(self.sock, {"id": cid, "method": method, "params": params or {}})
        while True:
            msg = ws_recv_msg(self.sock)
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(msg["error"])
                return msg.get("result", {})

    def eval(self, expr):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in res:
            raise RuntimeError(res["exceptionDetails"])
        return res.get("result", {}).get("value")

    def shot(self, name):
        res = self.call("Page.captureScreenshot", {"format": "png"})
        with open(f"{OUT}/{name}", "wb") as f:
            f.write(base64.b64decode(res["data"]))

    def close(self):
        self.sock.close()

def main():
    proc = subprocess.Popen(
        [CHROME, "--headless=new", "--disable-gpu", "--incognito", "--user-data-dir=/tmp/chrome-cdp", "--remote-debugging-port=9233", "about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    try:
        for _ in range(30):
            try:
                pages = json.loads(urllib.request.urlopen("http://127.0.0.1:9233/json/list").read())
                ws = pages[0]["webSocketDebuggerUrl"]
                break
            except Exception:
                time.sleep(0.2)
        else:
            raise RuntimeError("CDP did not come up")

        cdp = CDP(ws)
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 1100, "deviceScaleFactor": 1, "mobile": False})
        cdp.call("Page.enable")
        cdp.call("Page.navigate", {"url": "file:///Users/huyhoang/Documents/RadiuSs/AavaFloristi/index.html?lang=en"})
        time.sleep(1.2)

        # Dismiss campaign popup cleanly so screenshots aren't obscured
        cdp.eval("sessionStorage.setItem('aava-campaign-dismissed','1'); document.getElementById('campaign-backdrop') && document.getElementById('campaign-backdrop').classList.remove('is-open'); document.body.style.overflow='';")
        time.sleep(1.5)
        cdp.eval("document.getElementById('campaign-close-btn') && document.getElementById('campaign-close-btn').click()")
        time.sleep(0.2)

        # 1. Click Pedicures tab in #spa and scroll to #spa
        cdp.eval("document.querySelector('#spa-menu-tabs [data-spa-cat=\"pedicures\"]').click()")
        cdp.eval("document.getElementById('spa-menu-tabs').scrollIntoView({behavior:'instant', block:'start'}); window.scrollBy(0, -100)")
        time.sleep(0.3)
        spa_rows = cdp.eval("Array.from(document.querySelectorAll('#spa-detail-list .spa-detail-row')).map(r => r.querySelector('h4').textContent + ' | ' + r.querySelector('.spa-detail-price').textContent)")
        print("SPA_PEDICURES:", len(spa_rows), spa_rows[:2])
        cdp.shot("check_spa_pedicures.png")

        # 2. Scroll to #visit, pick Head Spa category & test Saturday 17:00 disabled rule
        cdp.eval("document.getElementById('visit').scrollIntoView({behavior:'instant', block:'start'})")
        cdp.eval("document.querySelector('#booking-cat-tabs [data-booking-cat=\"headspa\"]').click()")
        cdp.eval("var d=document.getElementById('booking-date-input'); d.value='2026-12-05'; d.dispatchEvent(new Event('change'));")
        time.sleep(0.2)
        sat_17_disabled = cdp.eval("document.querySelector('#booking-slot-grid [data-time-slot=\"17:00\"]').disabled")
        summary_en = cdp.eval("document.getElementById('booking-summary-line').textContent")
        print("SATURDAY_17_DISABLED:", sat_17_disabled, "SUMMARY:", summary_en)
        cdp.shot("check_visit_booking_dark.png")

        # 3. Click Continue Booking Request -> switches to pre-filled form
        cdp.eval("document.getElementById('booking-confirm-btn').click()")
        time.sleep(0.2)
        prefilled = cdp.eval("({bookingHidden: document.getElementById('timma-booking-pane').hidden, inquiryHidden: document.getElementById('timma-inquiry-pane').hidden, svc: document.getElementById('inquiry-service').value, msg: document.getElementById('inquiry-message').value})")
        print("PREFILLED_BOOKING:", prefilled)
        cdp.shot("check_visit_prefilled_form.png")

        # 4. Switch back to Booking tab + Light theme
        cdp.eval("document.querySelector('#booking-mode-switch [data-panel-mode=\"booking\"]').click()")
        cdp.eval("document.getElementById('theme-toggle').click()")
        cdp.eval("document.getElementById('visit').scrollIntoView({behavior:'instant', block:'start'})")
        time.sleep(0.2)
        cdp.shot("check_visit_booking_light.png")
        # Restore dark theme
        cdp.eval("document.getElementById('theme-toggle').click()")

        # 5. Check 390x844 Mobile layout & horizontal overflow
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 960, "deviceScaleFactor": 2, "mobile": True})
        time.sleep(0.3)
        cdp.eval("document.getElementById('visit').scrollIntoView({behavior:'instant', block:'start'})")
        time.sleep(0.2)
        mob_overflow = cdp.eval("({scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, bodyW: document.body.scrollWidth})")
        print("MOBILE_WIDTHS:", mob_overflow)
        cdp.shot("check_mobile_visit.png")

        # 6. Check nails.html menu tabs in Massage category
        cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 1100, "deviceScaleFactor": 1, "mobile": False})
        cdp.call("Page.navigate", {"url": "file:///Users/huyhoang/Documents/RadiuSs/AavaFloristi/nails.html?lang=en"})
        time.sleep(1.0)
        cdp.eval("document.querySelector('#spa-menu-tabs [data-spa-cat=\"massage\"]').click()")
        cdp.eval("document.getElementById('nail-menu').scrollIntoView({behavior:'instant', block:'start'})")
        time.sleep(0.3)
        massage_rows = cdp.eval("Array.from(document.querySelectorAll('#spa-detail-list .spa-detail-row')).map(r => r.querySelector('h4').textContent + ' | ' + r.querySelector('.spa-detail-price').textContent)")
        print("NAILS_MASSAGE:", len(massage_rows), massage_rows[:2])
        cdp.shot("check_nails_massage_menu.png")

        cdp.close()
    finally:
        proc.terminate()
        proc.wait(timeout=5)

if __name__ == "__main__":
    main()
