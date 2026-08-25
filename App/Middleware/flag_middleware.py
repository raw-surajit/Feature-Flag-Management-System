import time
import requests


class FlagMiddleware:

    def __init__(self, api_url: str, cache_ttl: int = 30):
        self.api_url = api_url.rstrip("/")
        self.cache_ttl = cache_ttl
        self.cache = {}

    def get_flag(
        self,
        flag_key: str,
        environment_name: str,
        user_context: dict | None = None
    ):

        cache_key = self._create_cache_key(
            flag_key,
            environment_name,
            user_context
        )

        cached_result = self._get_from_cache(cache_key)

        if cached_result is not None:
            return cached_result

        result = self._fetch_from_api(
            flag_key,
            environment_name,
            user_context
        )

        self._save_to_cache(cache_key, result)

        return result

    def _create_cache_key(
        self,
        flag_key: str,
        environment_name: str,
        user_context: dict | None
    ):

        user_id = ""

        if user_context:
            user_id = str(user_context.get("user_id", ""))

        return f"{environment_name}:{flag_key}:{user_id}"

    def _get_from_cache(self, cache_key: str):

        cached_item = self.cache.get(cache_key)

        if cached_item is None:
            return None

        result, timestamp = cached_item

        if time.time() - timestamp > self.cache_ttl:
            del self.cache[cache_key]
            return None

        return result

    def _save_to_cache(self, cache_key: str, result):

        self.cache[cache_key] = (
            result,
            time.time()
        )

    def _fetch_from_api(
        self,
        flag_key: str,
        environment_name: str,
        user_context: dict | None
    ):

        response = requests.post(
            f"{self.api_url}/evaluate",
            json={
                "flag_key": flag_key,
                "environment_name": environment_name,
                "user_context": user_context
            },
            timeout=5
        )

        response.raise_for_status()

        return response.json()