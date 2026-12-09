#!/usr/bin/env python3
"""Upload a rendered MP4 to YouTube using OAuth2 refresh token from environment secrets.

Always defaults to privacy=private. Never run automatically without explicit user approval.
"""
import argparse
import os
import sys


def get_env_required(name: str) -> str:
    val = os.environ.get(name, "").strip()
    if not val:
        print(f"Missing required environment secret: {name}", file=sys.stderr)
        sys.exit(1)
    return val


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload rendered video to YouTube (private by default).")
    parser.add_argument("--video", required=True, help="Path to MP4 file")
    parser.add_argument("--title", required=True, help="Video title")
    parser.add_argument("--description", default="", help="Video description")
    parser.add_argument("--privacy", default="private", choices=["private", "unlisted"], help="Privacy status")
    parser.add_argument("--thumbnail", default="", help="Optional PNG/JPG thumbnail path")
    args = parser.parse_args()

    if not os.path.isfile(args.video):
        print(f"Video file not found: {args.video}", file=sys.stderr)
        sys.exit(1)

    client_id = get_env_required("YOUTUBE_CLIENT_ID")
    client_secret = get_env_required("YOUTUBE_CLIENT_SECRET")
    refresh_token = get_env_required("YOUTUBE_REFRESH_TOKEN")

    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    creds = Credentials(
        token=None,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=client_id,
        client_secret=client_secret,
        scopes=["https://www.googleapis.com/auth/youtube.upload"],
    )
    youtube = build("youtube", "v3", credentials=creds)

    body = {
        "snippet": {"title": args.title, "description": args.description, "categoryId": "24"},
        "status": {"privacyStatus": args.privacy, "selfDeclaredMadeForKids": False},
    }
    media = MediaFileUpload(args.video, mimetype="video/mp4", resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        _, response = request.next_chunk()
    video_id = response["id"]
    print(f"Uploaded video id={video_id} privacy={args.privacy}")

    if args.thumbnail and os.path.isfile(args.thumbnail):
        thumb_media = MediaFileUpload(args.thumbnail)
        youtube.thumbnails().set(videoId=video_id, media_body=thumb_media).execute()
        print(f"Uploaded thumbnail for video id={video_id}")


if __name__ == "__main__":
    main()
