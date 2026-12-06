import importlib.util
import unittest
from pathlib import Path

CHECKER_PATH = Path(__file__).resolve().parents[1] / "scripts" / "check-resume.py"
SPEC = importlib.util.spec_from_file_location("check_resume", CHECKER_PATH)
CHECKER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CHECKER)
is_structural_line = CHECKER.is_structural_line


class StructuralResumeLineTests(unittest.TestCase):
    def test_certifications_heading_is_not_treated_as_prose(self):
        self.assertTrue(is_structural_line("Certifications"))

    def test_software_engineer_title_is_not_treated_as_prose(self):
        self.assertTrue(is_structural_line("Software Engineer"))

    def test_short_prose_line_is_not_structural(self):
        self.assertFalse(is_structural_line("Built reliable data pipelines"))


if __name__ == "__main__":
    unittest.main()
