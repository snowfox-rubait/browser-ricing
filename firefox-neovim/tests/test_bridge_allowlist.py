import importlib.util
import pathlib
import unittest
from unittest import mock

BRIDGE_PATH = (
    pathlib.Path(__file__).resolve().parent.parent / "native" / "host" / "bridge.py"
)
SPEC = importlib.util.spec_from_file_location("firefox_neovim_bridge", BRIDGE_PATH)
bridge = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(bridge)


class BridgeAllowlistTests(unittest.TestCase):
    def test_ping_returns_ok(self):
        res = bridge.handle_command({"command": "ping"})
        self.assertEqual(res["status"], "ok")
        self.assertEqual(res["service"], "firefox-neovim-bridge")

    def test_unknown_command_is_rejected(self):
        res = bridge.handle_command({"command": "run_shell"})
        self.assertEqual(res["status"], "error")
        self.assertIn("Unknown or disallowed command: run_shell", res["error"])

    def test_disallowed_hyprctl_dispatcher_never_spawns_subprocess(self):
        with mock.patch.object(bridge.subprocess, "check_output") as run_mock:
            for bad in ("exec", "exit", "killactive", "", "workspace; id"):
                res = bridge.handle_command(
                    {"command": "hyprctl_dispatch", "dispatcher": bad}
                )
                self.assertEqual(res["status"], "error")
                self.assertIn("not in security allowlist", res["error"])
            run_mock.assert_not_called()

    def test_allowed_hyprctl_dispatcher_calls_hyprctl(self):
        with mock.patch.object(
            bridge.subprocess, "check_output", return_value=b"ok\n"
        ) as run_mock:
            for dispatcher in sorted(bridge.ALLOWED_DISPATCHES):
                res = bridge.handle_command(
                    {"command": "hyprctl_dispatch", "dispatcher": dispatcher, "args": "2"}
                )
                self.assertEqual(res, {"status": "ok", "output": "ok"})
            self.assertEqual(run_mock.call_count, len(bridge.ALLOWED_DISPATCHES))
            run_mock.assert_any_call(
                ["hyprctl", "dispatch", "workspace", "2"], timeout=3
            )

    def test_set_theme_rejects_empty_and_shell_metacharacters(self):
        with mock.patch.object(bridge.subprocess, "check_output") as run_mock:
            for bad in ("", "   ", "tokyo;id", "a|b", "a&b", "$(id)", "`id`", 'a"b', "a'b", "a\nb", "a\rb"):
                res = bridge.handle_command({"command": "set_theme", "theme": bad})
                self.assertEqual(res, {"status": "error", "error": "Invalid theme name"})
            run_mock.assert_not_called()

    def test_set_theme_allows_valid_name(self):
        with mock.patch.object(
            bridge.subprocess, "check_output", return_value=b"applied\n"
        ) as run_mock:
            res = bridge.handle_command({"command": "set_theme", "theme": "tokyo-night"})
            self.assertEqual(
                res, {"status": "ok", "output": "applied", "theme": "tokyo-night"}
            )
            run_mock.assert_called_once_with(
                ["omarchy", "theme", "set", "tokyo-night"], timeout=15
            )


if __name__ == "__main__":
    unittest.main()
