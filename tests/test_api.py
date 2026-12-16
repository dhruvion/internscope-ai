import unittest
from fastapi.testclient import TestClient
from api import app
client = TestClient(app)

class TestAPI(unittest.TestCase):
    def test_roles(self):
        self.assertEqual(len(client.get("/roles").json()),12)

    def test_lsa(self):
        role = client.post("/rank", json={"text":"Figma research interviews","limit":1}).json()
        self.assertIn(role[0]["id"], ["example4","example8"])

    def test_bounds(self):
        self.assertEqual(client.post("/rank",json={"text":"x"*40001}).status_code,422)
        self.assertEqual(client.post("/rank",json={"text":"zyxxyz"}).json(),[])

    def test_regression(self):
        output = client.get("/stipends").json()
        self.assertEqual(output["n"],11)
        self.assertGreater(output["estimates"]["example10"],0)

    def test_health(self):
        self.assertEqual(client.get("/health").json(),{"ok":True,"roles":12})

    def test_browser_export_matches_sklearn(self):
        import json, subprocess
        queries = ["SQL APIs React JS", "NLP using PyTorch", "ML sklearn Python", "zzxyy", "Figma Figma research"]
        script = """import {retrieve} from './web/semantic.js';
        console.log(JSON.stringify(JSON.parse(process.argv[1]).map(q=>retrieve(q).slice(0,3))))"""
        responses = json.loads(subprocess.check_output(["node","--input-type=module","-e",script,json.dumps(queries)]))
        for text, result in zip(queries,responses):
            server = client.post("/rank",json={"text":text}).json()
            self.assertEqual([r["id"] for r in server], [r["id"] for r in result])
            for x,y in zip(server,result):
                self.assertAlmostEqual(x["cosine"],y["cosine"],places=4)
