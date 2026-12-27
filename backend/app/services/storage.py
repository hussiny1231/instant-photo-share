import boto3
from botocore.config import Config

from app.config import settings


def get_r2_client():
    endpoint_url = f"https://{settings.R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
    return boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=settings.R2_ACCESS_KEY_ID,
        aws_secret_access_key=settings.R2_SECRET_ACCESS_KEY,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def upload_bytes_to_r2(key: str, data: bytes, content_type: str = "image/jpeg") -> str:
    client = get_r2_client()
    client.put_object(
        Bucket=settings.R2_BUCKET_NAME,
        Key=key,
        Body=data,
        ContentType=content_type,
    )
    return key


def generate_presigned_url(
    key: str,
    download_filename: str | None = None,
    expires_in: int | None = None,
) -> str:
    if settings.R2_PUBLIC_BASE_URL and not download_filename:
        base = settings.R2_PUBLIC_BASE_URL.rstrip("/")
        return f"{base}/{key.lstrip('/')}"

    client = get_r2_client()
    params = {"Bucket": settings.R2_BUCKET_NAME, "Key": key}
    if download_filename:
        safe_name = download_filename.replace('"', "")
        params["ResponseContentDisposition"] = f'attachment; filename="{safe_name}"'

    return client.generate_presigned_url(
        "get_object",
        Params=params,
        ExpiresIn=expires_in or settings.R2_PRESIGN_EXPIRES,
    )


def delete_object_from_r2(key: str) -> None:
    client = get_r2_client()
    client.delete_object(Bucket=settings.R2_BUCKET_NAME, Key=key)
