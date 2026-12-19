"""Check reset guards without importing the monitor or opening a database."""
import ast
from pathlib import Path
import unittest

ROOT = Path(__file__).parent


class VaultGuardTest(unittest.TestCase):
    def test_production_reset_skips_vault_mutations(self):
        tree = ast.parse((ROOT / "prepare_demo_data_template.py").read_text(encoding="utf8"))
        functions = {node.name: node for node in tree.body if isinstance(node, ast.FunctionDef)}
        for name, expected in [("apply_postgres", 2), ("apply_mongo", 7)]:
            calls = []
            guarded = set()
            for node in ast.walk(functions[name]):
                if isinstance(node, ast.If) and ast.unparse(node.test) == "not production_safe":
                    for statement in node.body:
                        guarded.update(ast.walk(statement))
                if isinstance(node, ast.Call) and any(key in ast.unparse(node) for key in (
                    "client_vault_storage_usage", "db.materials.delete_many", "db.material_folders.delete_many",
                    "db.client_vault_shares.delete_many", "db.material_references.delete_many",
                    "upsert_many('materials'", "upsert_many('material_folders'", "upsert_many('client_vault_shares'",
                )):
                    calls.append(node)
            self.assertEqual(len(calls), expected)
            for call in calls:
                self.assertIn(call, guarded, f"Unguarded operation at line {call.lineno}")


if __name__ == "__main__":
    unittest.main()
