"""Exercise acceptance report recording without Firefox or a native bridge."""
import contextlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import struct
import tempfile
import unittest
from unittest.mock import Mock, patch

import test_acceptance as runner


class ResultRecordingTests(unittest.TestCase):
    def run_with_fake_environment(self, capture):
        source = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            for relative in ("docs/USER_GUIDE.md", "install/setup.sh",
                             "firefox/userChrome.css", "firefox/user.js",
                             "extension/config/settings.js", "extension/config/keymaps.js",
                             "extension/config/commands.js"):
                dest = directory / relative
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source / relative, dest)

            # Supply synthetic native response frames: no real browser,
            # compositor, host command, or personal profile is involved.
            uname = os.uname()
            responses = [
                {"status": "ok"},
                {"status": "ok", "os": uname.sysname, "kernel": uname.release,
                 "machine": uname.machine, "desktop": "Hyprland"},
                {"status": "ok", "data": []},
                {"status": "error", "error": "unknown command"},
                {"status": "error", "error": "security allowlist"},
                {"status": "error"},
                {"status": "ok", "theme": {"name": "fixture", "palette": {"base": "#000", "text": "#fff"}}},
                {"status": "ok", "themes": ["fixture"]},
            ]
            proc = Mock()
            proc.stdin = io.BytesIO()
            proc.stdout = io.BytesIO()
            for response in responses:
                data = json.dumps(response).encode()
                proc.stdout.write(struct.pack("@I", len(data)) + data)
            proc.stdout.seek(0)

            output = io.StringIO()
            with patch.object(runner, "REPO_DIR", str(directory)), \
                 patch.object(runner, "SCREENSHOT_DIR", str(directory / "tests" / "screenshots")), \
                 patch.object(runner, "start_http_server"), \
                 patch.object(runner, "focus_firefox"), \
                 patch.object(runner, "capture_screenshot", return_value=capture), \
                 patch.object(runner.subprocess, "Popen", return_value=proc), \
                 patch.object(runner.subprocess, "check_output", return_value=b"/bin/sh"), \
                 patch.object(runner.subprocess, "run"), \
                 patch.object(runner.time, "sleep"), \
                 patch.object(runner.time, "time", return_value=0), \
                 contextlib.redirect_stdout(output):
                self.assertFalse(runner.run_tests(), "partial evidence is not full acceptance")
            report = json.loads((directory / "tests" / "acceptance_results.json").read_text())
            return report, output.getvalue()

    def test_complete_audited_classification(self):
        report, output = self.run_with_fake_environment(True)
        audit = Path(__file__).with_name("ACCEPTANCE_AUDIT.md").read_text()
        classes = dict(re.findall(
            r"^\| (AT-\d+-[^ |]+) \| .*? \| (asserted(?: \(partial\))?|inferred|screenshot-only|untested) \|",
            audit, re.MULTILINE))
        self.assertEqual(len(classes), 50)
        expected = {
            key: {"untested": "NOT_RUN", "screenshot-only": "SCREENSHOT"}.get(kind, "PASS")
            for key, kind in classes.items()
        }
        self.assertEqual(report, expected)
        self.assertIn("13 PASS, 12 SCREENSHOT, 25 NOT_RUN", output)

    def test_missing_screenshots_are_not_recorded_as_evidence(self):
        report, output = self.run_with_fake_environment(False)
        self.assertEqual(runner.summarize_results(report),
                         {"PASS": 13, "SCREENSHOT": 0, "NOT_RUN": 37})
        self.assertIn("13 PASS, 0 SCREENSHOT, 37 NOT_RUN", output)


if __name__ == "__main__":
    unittest.main()
