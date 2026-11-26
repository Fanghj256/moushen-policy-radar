import argparse
import ctypes
import json
import subprocess
import sys
import time
from ctypes import wintypes
from pathlib import Path

import pyperclip
from PIL import ImageGrab

LIB = Path(__file__).resolve().parents[1]
OUT = LIB / "\u0030\u0036_\u62a5\u544a\u8f93\u51fa" / "\u65e5\u62a5"
OCR = Path(__file__).with_name("ocr_lines.ps1")
U = ctypes.windll.user32

WECHAT_TITLE = "\u5fae\u4fe1"
TARGET = "\u6587\u4ef6\u4f20\u8f93\u52a9\u624b"
REPORT = "\u6bcf\u65e5\u653f\u7b56\u770b\u70b9"

HWND_TOPMOST = -1
HWND_NOTOPMOST = -2
SWP_NOSIZE = 0x0001
SWP_NOMOVE = 0x0002
SWP_SHOWWINDOW = 0x0040
SW_RESTORE = 9
SW_MINIMIZE = 6
VK_CONTROL = 0x11
VK_V = 0x56
VK_RETURN = 0x0D
MOUSEEVENTF_LEFTDOWN = 0x0002
MOUSEEVENTF_LEFTUP = 0x0004
MOUSEEVENTF_WHEEL = 0x0800


def windows():
    result = []

    @ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
    def callback(hwnd, lparam):
        if not U.IsWindowVisible(hwnd):
            return True
        n = U.GetWindowTextLengthW(hwnd)
        if n == 0:
            return True
        buf = ctypes.create_unicode_buffer(n + 1)
        U.GetWindowTextW(hwnd, buf, n + 1)
        cls = ctypes.create_unicode_buffer(256)
        U.GetClassNameW(hwnd, cls, 256)
        rect = wintypes.RECT()
        U.GetWindowRect(hwnd, ctypes.byref(rect))
        result.append({
            "hwnd": hwnd,
            "title": buf.value,
            "cls": cls.value,
            "rect": (rect.left, rect.top, rect.right, rect.bottom),
        })
        return True

    U.EnumWindows(callback, 0)
    return result


def find_wechat():
    candidates = [
        w for w in windows()
        if w["title"] == WECHAT_TITLE
        and w["cls"].startswith("Qt")
        and w["rect"][2] - w["rect"][0] > 800
        and w["rect"][3] - w["rect"][1] > 600
    ]
    if not candidates:
        return None
    return max(candidates, key=lambda w: (w["rect"][2] - w["rect"][0]) * (w["rect"][3] - w["rect"][1]))


def find_openchamber():
    for w in windows():
        if "OpenChamber" in w["title"]:
            return w
    return None


def focus(hwnd):
    U.ShowWindow(hwnd, SW_RESTORE)
    U.SetWindowPos(hwnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE | SWP_SHOWWINDOW)
    U.SetForegroundWindow(hwnd)
    time.sleep(0.6)


def click(x, y):
    U.SetCursorPos(int(x), int(y))
    time.sleep(0.1)
    U.mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
    time.sleep(0.08)
    U.mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)


def key(vk):
    U.keybd_event(vk, 0, 0, 0)
    U.keybd_event(vk, 0, 2, 0)


def ctrl_v():
    U.keybd_event(VK_CONTROL, 0, 0, 0)
    key(VK_V)
    U.keybd_event(VK_CONTROL, 0, 2, 0)


def screenshot(path):
    ImageGrab.grab().save(path)


def ocr(png):
    js = png.with_suffix(".json")
    subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(OCR), "-Path", str(png), "-Out", str(js)],
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(js.read_text(encoding="utf-8-sig"))


def norm(text):
    return "".join(str(text).split())


def header_ok(lines, rect):
    left, top, right, bottom = rect
    for line in lines:
        if TARGET in norm(line.get("text", "")) and line.get("y", 0) < top + 130 and line.get("x", 0) > left + 300:
            return True
    return False


def find_row(lines, rect):
    left, top, right, bottom = rect
    for line in lines:
        if TARGET in norm(line.get("text", "")):
            x, y, w, h = line.get("x", 0), line.get("y", 0), line.get("w", 0), line.get("h", 0)
            if x < left + 460 and y > top + 120:
                return x + w // 2, y + h // 2
    return None


def open_target(rect, tmp_png):
    left, top, right, bottom = rect
    screenshot(tmp_png)
    lines = ocr(tmp_png)
    if header_ok(lines, rect):
        return lines
    row = find_row(lines, rect)
    if row:
        click(*row)
        time.sleep(1.2)
        screenshot(tmp_png)
        lines = ocr(tmp_png)
        if header_ok(lines, rect):
            return lines
    # scroll chat list to top and retry
    U.SetCursorPos(left + 260, top + 500)
    for _ in range(4):
        U.mouse_event(MOUSEEVENTF_WHEEL, 0, 0, 120, 0)
        time.sleep(0.6)
        screenshot(tmp_png)
        lines = ocr(tmp_png)
        if header_ok(lines, rect):
            return lines
        row = find_row(lines, rect)
        if row:
            click(*row)
            time.sleep(1.2)
            screenshot(tmp_png)
            lines = ocr(tmp_png)
            if header_ok(lines, rect):
                return lines
    raise RuntimeError("cannot open or verify chat: " + TARGET)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--date", required=True)
    parser.add_argument("--verify-only", action="store_true")
    args = parser.parse_args()

    text_path = OUT / f"{args.date}_微信.txt"
    image_path = OUT / f"{args.date}_微信长图_扫码.png"
    if not text_path.exists():
        raise SystemExit(f"missing text: {text_path}")
    if not image_path.exists():
        raise SystemExit(f"missing image: {image_path}")

    wx = find_wechat()
    if not wx:
        raise SystemExit("WeChat main window not found; open WeChat and keep it logged in")
    oc = find_openchamber()
    if oc:
        U.ShowWindow(oc["hwnd"], SW_MINIMIZE)
        time.sleep(0.5)

    tmp_png = OUT / f".wechat_{args.date}.png"
    try:
        focus(wx["hwnd"])
        lines = open_target(wx["rect"], tmp_png)
        print("chat: " + TARGET)
        if args.verify_only:
            return

        left, top, right, bottom = wx["rect"]
        input_x = left + (right - left) // 2
        input_y = bottom - 55

        # image
        subprocess.run(
            ["agent-desktop", "clipboard-set", "--image", str(image_path)],
            check=True,
            capture_output=True,
            text=True,
        )
        click(input_x, input_y)
        time.sleep(0.2)
        ctrl_v()
        time.sleep(1.6)
        key(VK_RETURN)
        time.sleep(1.2)
        print("image sent")

        # text
        pyperclip.copy(text_path.read_text(encoding="utf-8"))
        click(input_x, input_y)
        time.sleep(0.2)
        ctrl_v()
        time.sleep(1.0)
        key(VK_RETURN)
        time.sleep(1.6)
        print("text sent")

        screenshot(tmp_png)
        lines = ocr(tmp_png)
        if any(REPORT in norm(line.get("text", "")) for line in lines):
            print("verified: report text appears in chat")
        else:
            print("warning: report text not found in OCR after send")
    finally:
        U.SetWindowPos(wx["hwnd"], HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE)
        if oc:
            U.ShowWindow(oc["hwnd"], SW_RESTORE)
            U.SetForegroundWindow(oc["hwnd"])
        try:
            tmp_png.unlink()
        except OSError:
            pass


if __name__ == "__main__":
    main()
