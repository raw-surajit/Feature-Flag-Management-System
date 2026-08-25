from unittest.mock import patch

from App.Middleware.flag_middleware import FlagMiddleware


def test_flag_is_cached_locally():

    middleware = FlagMiddleware(
        api_url="http://127.0.0.1:8000",
        cache_ttl=30
    )

    api_response = {
        "success": True,
        "message": "No targeting rule matched",
        "environment": "Development",
        "flag": "new_dashboard",
        "enabled": True,
        "value": "true"
    }

    with patch("requests.post") as mock_post:

        mock_post.return_value.json.return_value = api_response
        mock_post.return_value.raise_for_status.return_value = None

        first_result = middleware.get_flag(
            flag_key="new_dashboard",
            environment_name="Development",
            user_context=None
        )

        second_result = middleware.get_flag(
            flag_key="new_dashboard",
            environment_name="Development",
            user_context=None
        )

        assert first_result == api_response
        assert second_result == api_response

        assert mock_post.call_count == 1

def test_flag_cache_expires():

    middleware = FlagMiddleware(
        api_url="http://127.0.0.1:8000",
        cache_ttl=30
    )

    api_response = {
        "success": True,
        "message": "No targeting rule matched",
        "environment": "Development",
        "flag": "new_dashboard",
        "enabled": True,
        "value": "true"
    }

    with patch("requests.post") as mock_post:

        mock_post.return_value.json.return_value = api_response
        mock_post.return_value.raise_for_status.return_value = None

        with patch("time.time") as mock_time:

            mock_time.return_value = 1000

            first_result = middleware.get_flag(
                flag_key="new_dashboard",
                environment_name="Development",
                user_context=None
            )

            mock_time.return_value = 1031

            second_result = middleware.get_flag(
                flag_key="new_dashboard",
                environment_name="Development",
                user_context=None
            )

            assert first_result == api_response
            assert second_result == api_response

            assert mock_post.call_count == 2

def test_flag_cache_is_separate_for_users():

    middleware = FlagMiddleware(
        api_url="http://127.0.0.1:8000",
        cache_ttl=30
    )

    user_1_response = {
        "success": True,
        "message": "Matched User Targeting Rule",
        "environment": "Development",
        "flag": "new_dashboard",
        "enabled": True,
        "value": "true"
    }

    user_2_response = {
        "success": True,
        "message": "No targeting rule matched",
        "environment": "Development",
        "flag": "new_dashboard",
        "enabled": False,
        "value": "false"
    }

    with patch("requests.post") as mock_post:

        mock_post.side_effect = [
            type(
                "Response",
                (),
                {
                    "json": lambda self: user_1_response,
                    "raise_for_status": lambda self: None
                }
            )(),
            type(
                "Response",
                (),
                {
                    "json": lambda self: user_2_response,
                    "raise_for_status": lambda self: None
                }
            )()
        ]

        first_result = middleware.get_flag(
            flag_key="new_dashboard",
            environment_name="Development",
            user_context={"user_id": "user_101"}
        )

        second_result = middleware.get_flag(
            flag_key="new_dashboard",
            environment_name="Development",
            user_context={"user_id": "user_102"}
        )

        assert first_result == user_1_response
        assert second_result == user_2_response

        assert mock_post.call_count == 2