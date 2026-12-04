import argparse
import json
import re
import subprocess
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit, urlunsplit


class Listing(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.icons = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("property", "").startswith("og:"):
            self.meta[attrs["property"]] = attrs.get("content", "")
        if tag == "img" and attrs.get("alt") == "Icon image" and attrs.get("src"):
            self.icons.add(attrs["src"].split("=", 1)[0])


def package(url):
    parsed = urlsplit(url)
    ids = parse_qs(parsed.query).get("id", [])
    if (parsed.scheme != "https" or parsed.netloc != "play.google.com"
            or parsed.path != "/store/apps/details" or len(ids) != 1
            or not re.fullmatch(r"[\w]+(?:\.[\w]+)+", ids[0], re.ASCII)):
        raise ValueError("需要带唯一应用包名的 Google Play 详情链接")
    return ids[0]


def download(url, path):
    subprocess.run(["curl", "-fsS", "--proto", "=https", "--max-time", "45",
                    "--output", str(path), url], check=True)


def prepare(url, output):
    app_id = package(url)
    page = urlsplit(url)
    query = {"id": app_id, "hl": "en"}
    region = parse_qs(page.query).get("gl")
    if region:
        query["gl"] = region[0]
    listing_url = urlunsplit(("https", "play.google.com", page.path, urlencode(query), ""))
    if output.suffix.lower() != ".webp":
        raise ValueError("输出文件名需使用 .webp")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        tmp = Path(temp)
        download(listing_url, tmp / "page")
        listing = Listing()
        listing.feed((tmp / "page").read_text(encoding="utf-8"))
        if package(listing.meta.get("og:url", "")) != app_id:
            raise ValueError("商店页面的包名不匹配")
        image = listing.meta.get("og:image", "").split("=", 1)[0]
        origin = urlsplit(image)
        if (origin.scheme != "https" or origin.netloc != "play-lh.googleusercontent.com"
                or image not in listing.icons):
            raise ValueError("商店元数据与页面实际图标不匹配")
        download(image + "=s512", tmp / "original")
        subprocess.run(["cwebp", "-quiet", "-lossless", "-exact", str(tmp / "original"),
                        "-o", str(tmp / "icon.webp")], check=True)
        info = subprocess.check_output(["webpinfo", "-summary", str(tmp / "icon.webp")], text=True)
        if (set(re.findall(r"^\s*Width: (\d+)$", info, re.M)) != {"512"}
                or set(re.findall(r"^\s*Height: (\d+)$", info, re.M)) != {"512"}
                or not re.search(r"^Number of frames: 1$", info, re.M) or "Animation: 1" in info):
            raise ValueError("图标不是 512 × 512 的单帧 WebP")
        (tmp / "icon.webp").replace(output)
    return {"package": app_id, "title": listing.meta["og:title"], "file": str(output.resolve())}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="保存已核对包名的 Google Play 官方图标")
    parser.add_argument("play_url")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    print(json.dumps(prepare(args.play_url, args.output), ensure_ascii=False))
