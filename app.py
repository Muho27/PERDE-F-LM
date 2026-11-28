import os
from pathlib import Path
from flask import Flask, jsonify, send_file, abort, render_template

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
VIDEO_DIR = (BASE_DIR / "kutuphane").resolve()

VIDEO_EXTENSIONS = {".mp4"}


def scan_videos():
    videos = []

    for file in VIDEO_DIR.rglob("*"):
        if not file.is_file():
            continue

        if file.suffix.lower() not in VIDEO_EXTENSIONS:
            continue

        relative = file.relative_to(VIDEO_DIR)
        folders = relative.parts[:-1]

        category = (
            " / ".join(folders)
            if folders else "Kategorisiz"
        )

        videos.append({
            "id": relative.as_posix(),
            "title": file.stem,
            "filename": file.name,
            "category": category,
            "url": "/video/" + relative.as_posix()
        })

    return sorted(videos, key=lambda x: x["title"].casefold())


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/library")
def library():
    videos = scan_videos()

    categories = sorted(
        set(video["category"] for video in videos),
        key=str.casefold
    )

    return jsonify({
        "videos": videos,
        "categories": categories,
        "total": len(videos)
    })


@app.route("/video/<path:filename>")
def play_video(filename):
    requested = (VIDEO_DIR / filename).resolve()

    try:
        requested.relative_to(VIDEO_DIR)
    except ValueError:
        abort(404)

    if not requested.is_file():
        abort(404)

    if requested.suffix.lower() not in VIDEO_EXTENSIONS:
        abort(404)

    return send_file(
        requested,
        mimetype="video/mp4",
        conditional=True
    )


if __name__ == "__main__":
    VIDEO_DIR.mkdir(parents=True, exist_ok=True)
    port = int(os.environ.get("PORT", 5000))
    print(f"PERDE çalışıyor: port {port}")
    
    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
